import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, ArrowUp, FileImage, Trash2 } from 'lucide-react'
import { PDFDocument } from 'pdf-lib'
import { ToolLayout } from './ToolPages'
import { downloadBlob, safeFilename } from './pdfUtils'

type ImageItem = { id: string; file: File; url: string }
const MAX_IMAGE_SIZE = 20 * 1024 * 1024
const MAX_IMAGES = 30
const supported = new Set(['image/jpeg', 'image/png', 'image/webp'])

function canvasToJpeg(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not process this image.')), 'image/jpeg', 0.88))
}

export function ImageToPdf() {
  const [items, setItems] = useState<ImageItem[]>([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [processing, setProcessing] = useState(false)
  const urls = useRef(new Set<string>())
  useEffect(() => () => urls.current.forEach(url => URL.revokeObjectURL(url)), [])
  const addFiles = (files: FileList) => {
    setError(''); setSuccess('')
    const selected = Array.from(files)
    if (!selected.length) return
    if (items.length + selected.length > MAX_IMAGES) { setError(`Choose no more than ${MAX_IMAGES} images.`); return }
    const next: ImageItem[] = []
    for (const file of selected) {
      if (!supported.has(file.type)) { setError(`${file.name}: use JPG, PNG or WebP images.`); continue }
      if (file.size > MAX_IMAGE_SIZE) { setError(`${file.name}: image exceeds the 20 MB per-file limit.`); continue }
      const url = URL.createObjectURL(file)
      urls.current.add(url)
      next.push({ id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`, file, url })
    }
    setItems(current => [...current, ...next])
  }
  const remove = (id: string) => setItems(current => {
    const item = current.find(entry => entry.id === id)
    if (item) { URL.revokeObjectURL(item.url); urls.current.delete(item.url) }
    return current.filter(entry => entry.id !== id)
  })
  const move = (id: string, direction: -1 | 1) => setItems(current => {
    const index = current.findIndex(item => item.id === id); const target = index + direction
    if (index < 0 || target < 0 || target >= current.length) return current
    const copy = [...current]; [copy[index], copy[target]] = [copy[target], copy[index]]
    return copy
  })
  const clear = () => { items.forEach(item => { URL.revokeObjectURL(item.url); urls.current.delete(item.url) }); setItems([]); setError(''); setSuccess('') }
  const convert = async () => {
    if (!items.length) return
    setProcessing(true); setError(''); setSuccess('')
    try {
      const pdf = await PDFDocument.create()
      for (const item of items) {
        const bitmap = await createImageBitmap(item.file)
        const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(bitmap.width * scale))
        canvas.height = Math.max(1, Math.round(bitmap.height * scale))
        const context = canvas.getContext('2d')
        if (!context) { bitmap.close(); throw new Error('Your browser could not process an image.') }
        context.fillStyle = '#ffffff'; context.fillRect(0, 0, canvas.width, canvas.height)
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
        bitmap.close()
        const blob = await canvasToJpeg(canvas)
        const bytes = new Uint8Array(await blob.arrayBuffer())
        const embedded = await pdf.embedJpg(bytes)
        const page = pdf.addPage([embedded.width * 0.75, embedded.height * 0.75])
        page.drawImage(embedded, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() })
      }
      const bytes = await pdf.save()
      downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${safeFilename(items[0].file.name)}-images.pdf`)
      setSuccess(`Created a PDF with ${items.length} ${items.length === 1 ? 'image' : 'images'}.`)
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not create the PDF.') }
    finally { setProcessing(false) }
  }
  return <ToolLayout title="Image to PDF" description="Turn JPG, PNG or WebP images into one PDF. Arrange images to choose page order.">
    <section className="tool-panel pdf-panel">
      <label className="pdf-dropzone"><FileImage size={24} strokeWidth={1.5}/><strong>Choose images</strong><span>JPG, PNG or WebP · up to 20 MB each</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={processing} onChange={event => { if (event.target.files) addFiles(event.target.files); event.currentTarget.value = '' }}/></label>
      {items.length > 0 && <><div className="pdf-list-heading"><strong>{items.length} {items.length === 1 ? 'image' : 'images'} selected</strong><button className="text-button" type="button" onClick={clear}>Remove all</button></div><div className="image-pdf-grid">{items.map((item, index) => <div className="image-pdf-card" key={item.id}><img src={item.url} alt={item.file.name}/><span title={item.file.name}>{item.file.name}</span><div className="image-pdf-actions"><button type="button" aria-label={`Move ${item.file.name} up`} disabled={index === 0} onClick={() => move(item.id, -1)}><ArrowUp size={13}/></button><button type="button" aria-label={`Move ${item.file.name} down`} disabled={index === items.length - 1} onClick={() => move(item.id, 1)}><ArrowUp size={13} className="arrow-down"/></button><button type="button" aria-label={`Remove ${item.file.name}`} onClick={() => remove(item.id)}><Trash2 size={13}/></button></div></div>)}</div></>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {success && <p className="tool-success" role="status">{success}</p>}
      <button className="primary-button pdf-submit" type="button" disabled={!items.length || processing} onClick={() => void convert()}>{processing ? 'Creating PDF…' : 'Convert to PDF'} <ArrowDownToLine size={15}/></button>
    </section>
    <p className="privacy-note">Images are converted locally in your browser. Transparent areas are placed on a white background. Images are downscaled only when a side exceeds 2,400 pixels.</p>
  </ToolLayout>
}
