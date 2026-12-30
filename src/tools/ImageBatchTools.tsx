import { useEffect, useRef, useState } from 'react'
import JSZip from 'jszip'
import { ArrowDownToLine, Archive, Images, RefreshCw, X } from 'lucide-react'
import { ToolLayout } from './ToolPages'
import { downloadBlob, safeFilename } from './pdfUtils'

type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp'
type Item = { id: string; file: File; url: string }
type Output = { id: string; name: string; blob: Blob; width: number; height: number }
const MAX_FILES = 20
const MAX_BYTES = 25 * 1024 * 1024
const MAX_SIDE = 12000
const sizeText = (bytes: number) => bytes < 1024 ? bytes + ' B' : bytes < 1024 * 1024 ? (bytes / 1024).toFixed(1) + ' KB' : (bytes / 1048576).toFixed(2) + ' MB'
const extension = (format: OutputFormat) => format === 'image/jpeg' ? 'jpg' : format === 'image/png' ? 'png' : 'webp'

function useBatchFiles() {
  const [items, setItems] = useState<Item[]>([])
  const [error, setError] = useState('')
  const add = (files: FileList | File[]) => {
    setError('')
    const incoming = Array.from(files)
    const accepted: Item[] = []
    for (const file of incoming) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setError('Only JPG, PNG and WebP files are supported.'); continue }
      if (file.size > MAX_BYTES) { setError(file.name + ' is larger than 25 MB.'); continue }
      if (items.length + accepted.length >= MAX_FILES) { setError('A maximum of 20 images can be processed at once.'); break }
      accepted.push({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file) })
    }
    setItems(current => [...current, ...accepted])
  }
  const remove = (id: string) => setItems(current => { const item = current.find(entry => entry.id === id); if (item) URL.revokeObjectURL(item.url); return current.filter(entry => entry.id !== id) })
  const clear = () => { items.forEach(item => URL.revokeObjectURL(item.url)); setItems([]); setError('') }
  const itemsRef = useRef(items)
  useEffect(() => { itemsRef.current = items }, [items])
  useEffect(() => () => itemsRef.current.forEach(item => URL.revokeObjectURL(item.url)), [])
  return { items, setItems, error, setError, add, remove, clear }
}

async function renderImage(file: File, format: OutputFormat, quality: number, maxEdge: number): Promise<Output> {
  const bitmap = await createImageBitmap(file)
  try {
    if (bitmap.width > MAX_SIDE || bitmap.height > MAX_SIDE) throw new Error(file.name + ': image dimensions exceed 12,000 pixels.')
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width; canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas processing is unavailable.')
    if (format === 'image/jpeg') { context.fillStyle = '#fff'; context.fillRect(0, 0, width, height) }
    context.drawImage(bitmap, 0, 0, width, height)
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('Could not encode ' + file.name + '.')), format, format === 'image/png' ? 1 : quality / 100))
    return { id: crypto.randomUUID(), name: safeFilename(file.name) + '.' + extension(format), blob, width, height }
  } finally { bitmap.close() }
}

function BatchUpload({ onFiles, disabled }: { onFiles: (files: FileList) => void; disabled: boolean }) {
  return <label className="pdf-dropzone image-upload"><Images size={24} strokeWidth={1.5}/><strong>Add images</strong><span>JPG, PNG or WebP · up to 20 files · 25 MB each</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={disabled} onChange={event => { if (event.target.files) onFiles(event.target.files); event.currentTarget.value = '' }}/></label>
}

export function BulkImageTools() {
  const { items, error, setError, add, remove, clear } = useBatchFiles()
  const [format, setFormat] = useState<OutputFormat>('image/webp')
  const [quality, setQuality] = useState(82)
  const [maxEdge, setMaxEdge] = useState('2400')
  const [busy, setBusy] = useState(false)
  const [outputs, setOutputs] = useState<Output[]>([])
  const [progress, setProgress] = useState('')
  const outputUrls = useRef<string[]>([])
  const reset = () => { outputUrls.current.forEach(URL.revokeObjectURL); outputUrls.current = []; setOutputs([]) }
  useEffect(() => () => outputUrls.current.forEach(URL.revokeObjectURL), [])
  const process = async () => {
    const edge = Number(maxEdge)
    if (!Number.isInteger(edge) || edge < 1 || edge > MAX_SIDE) { setError('Maximum edge must be a whole number from 1 to 12,000.'); return }
    setBusy(true); setError(''); reset()
    const done: Output[] = []
    try {
      for (let index = 0; index < items.length; index++) {
        setProgress('Processing ' + (index + 1) + ' of ' + items.length + '…')
        done.push(await renderImage(items[index].file, format, quality, edge))
      }
      setOutputs(done)
      outputUrls.current = done.map(output => URL.createObjectURL(output.blob))
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Batch processing failed.'); setOutputs(done) }
    finally { setBusy(false); setProgress('') }
  }
  const downloadZip = async () => {
    const zip = new JSZip()
    outputs.forEach((output, index) => zip.file(String(index + 1).padStart(2, '0') + '-' + output.name, output.blob))
    const blob = await zip.generateAsync({ type: 'blob' })
    downloadBlob(blob, 'keeptoolkit-images.zip')
  }
  return <ToolLayout title="Bulk Image Compressor" description="Compress or convert up to 20 JPG, PNG and WebP images together, then save them individually or as a ZIP file.">
    <section className="tool-panel image-tool-panel">
      <BatchUpload onFiles={add} disabled={busy}/>
      {items.length > 0 && <><div className="batch-toolbar"><strong>{items.length} of {MAX_FILES} images selected</strong><button className="text-button" type="button" disabled={busy} onClick={() => { clear(); reset() }}>Clear all</button></div><div className="batch-file-grid">{items.map(item => <div className="batch-file" key={item.id}><img src={item.url} alt=""/><span title={item.file.name}>{item.file.name}</span><small>{sizeText(item.file.size)}</small><button type="button" aria-label={'Remove ' + item.file.name} disabled={busy} onClick={() => { remove(item.id); reset() }}><X size={14}/></button></div>)}</div>
        <div className="image-controls"><label>Output format<select value={format} onChange={event => { setFormat(event.target.value as OutputFormat); reset() }}><option value="image/webp">WebP</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label><label>Quality <strong>{format === 'image/png' ? 'Lossless' : quality + '%'}</strong><input type="range" min="35" max="100" value={quality} disabled={format === 'image/png'} onChange={event => { setQuality(Number(event.target.value)); reset() }}/></label></div>
        <label className="format-select">Maximum longest edge (px)<input type="number" min="1" max={MAX_SIDE} value={maxEdge} onChange={event => { setMaxEdge(event.target.value); reset() }}/></label>
        <button className="primary-button pdf-submit" type="button" disabled={busy || !items.length} onClick={() => void process()}>{busy ? progress : 'Process ' + items.length + ' images'} <RefreshCw size={15}/></button>
      </>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {outputs.length > 0 && <div className="output-section"><div className="batch-toolbar"><strong>{outputs.length} images processed</strong><button className="secondary-button" type="button" onClick={() => void downloadZip()}><Archive size={14}/> Download ZIP</button></div><div className="batch-results">{outputs.map(output => <article className="batch-result" key={output.id}><div><strong>{output.name}</strong><span>{output.width} × {output.height} · {sizeText(output.blob.size)}</span></div><button className="secondary-button" type="button" onClick={() => downloadBlob(output.blob, output.name)}><ArrowDownToLine size={14}/> Save</button></article>)}</div></div>}
    </section>
    <p className="privacy-note">All images are processed locally in this browser. PNG output is lossless and does not use the quality slider. JPG export fills transparent areas with white. No exact file-size target is promised.</p>
  </ToolLayout>
}

export function ImageFormatConverter() {
  const { items, error, setError, add, remove, clear } = useBatchFiles()
  const [format, setFormat] = useState<OutputFormat>('image/png')
  const [busy, setBusy] = useState(false)
  const [outputs, setOutputs] = useState<Output[]>([])
  const [progress, setProgress] = useState('')
  const process = async () => {
    if (!items.length) return
    setBusy(true); setError('')
    const done: Output[] = []
    try {
      for (let index = 0; index < items.length; index++) {
        setProgress('Converting ' + (index + 1) + ' of ' + items.length + '…')
        done.push(await renderImage(items[index].file, format, 92, MAX_SIDE))
      }
      setOutputs(done)
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Conversion failed.'); setOutputs(done) }
    finally { setBusy(false); setProgress('') }
  }
  const downloadZip = async () => { const zip = new JSZip(); outputs.forEach((output, index) => zip.file(String(index + 1).padStart(2, '0') + '-' + output.name, output.blob)); downloadBlob(await zip.generateAsync({ type: 'blob' }), 'keeptoolkit-converted-images.zip') }
  return <ToolLayout title="JPG, PNG & WebP Converter" description="Convert one or multiple JPG, PNG and WebP images to a chosen format in your browser.">
    <section className="tool-panel image-tool-panel">
      <BatchUpload onFiles={files => { add(files); setOutputs([]) }} disabled={busy}/>
      {items.length > 0 && <><div className="batch-toolbar"><strong>{items.length} images selected</strong><button className="text-button" type="button" onClick={() => { clear(); setOutputs([]) }}>Clear all</button></div><div className="batch-file-grid">{items.map(item => <div className="batch-file" key={item.id}><img src={item.url} alt=""/><span title={item.file.name}>{item.file.name}</span><small>{sizeText(item.file.size)}</small><button type="button" aria-label={'Remove ' + item.file.name} onClick={() => { remove(item.id); setOutputs([]) }}><X size={14}/></button></div>)}</div>
        <label className="format-select">Convert to<select value={format} onChange={event => { setFormat(event.target.value as OutputFormat); setOutputs([]) }}><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></label>
        <button className="primary-button pdf-submit" type="button" disabled={busy} onClick={() => void process()}>{busy ? progress : 'Convert ' + items.length + ' images'} <RefreshCw size={15}/></button>
      </>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {outputs.length > 0 && <div className="output-section"><div className="batch-toolbar"><strong>{outputs.length} converted images</strong><button className="secondary-button" type="button" onClick={() => void downloadZip()}><Archive size={14}/> Download ZIP</button></div><div className="batch-results">{outputs.map(output => <article className="batch-result" key={output.id}><div><strong>{output.name}</strong><span>{output.width} × {output.height} · {sizeText(output.blob.size)}</span></div><button className="secondary-button" type="button" onClick={() => downloadBlob(output.blob, output.name)}><ArrowDownToLine size={14}/> Save</button></article>)}</div></div>}
    </section>
    <p className="privacy-note">Conversion runs locally. JPG cannot preserve transparency, so transparent pixels are filled white. The browser must support the selected output encoder.</p>
  </ToolLayout>
}
