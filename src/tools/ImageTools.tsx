import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, ImageDown, Maximize2 } from 'lucide-react'
import { ToolLayout } from './ToolPages'
import { downloadBlob, safeFilename } from './pdfUtils'

const MAX_INPUT_BYTES = 25 * 1024 * 1024
const MAX_DIMENSION = 12000
type OutputFormat = 'image/jpeg' | 'image/webp' | 'image/png'
type Processed = { blob: Blob; width: number; height: number; quality: number; reachedTarget: boolean }
const formatSize = (bytes: number) => bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`

function useImageFile() {
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const clear = () => { if (url) URL.revokeObjectURL(url); setFile(null); setUrl(''); setError('') }
  const choose = (next: File | undefined) => {
    setError('')
    if (!next) return
    if (!next.type.startsWith('image/')) { setError('Choose a supported image file.'); return }
    if (next.size > MAX_INPUT_BYTES) { setError('The input image must be 25 MB or smaller.'); return }
    if (url) URL.revokeObjectURL(url)
    setFile(next); setUrl(URL.createObjectURL(next))
  }
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  return { file, url, error, setError, busy, setBusy, choose, clear }
}

function ImageUpload({ onChoose, busy }: { onChoose: (file?: File) => void; busy: boolean }) {
  return <label className="pdf-dropzone image-upload">
    <ImageDown size={24} strokeWidth={1.5}/><strong>Choose an image</strong><span>JPG, PNG, WebP or another browser-supported image · up to 25 MB</span>
    <input type="file" accept="image/*" disabled={busy} onChange={event => { onChoose(event.target.files?.[0]); event.currentTarget.value = '' }}/>
  </label>
}
function ImagePreview({ url, name }: { url: string; name: string }) {
  return <div className="image-tool-preview"><img src={url} alt={name}/></div>
}
async function canvasBlob(canvas: HTMLCanvasElement, type: OutputFormat, quality: number) {
  return new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Your browser could not encode this image format.')), type, quality))
}
async function loadCanvas(file: File, maxSide: number) {
  const bitmap = await createImageBitmap(file)
  if (bitmap.width > MAX_DIMENSION || bitmap.height > MAX_DIMENSION) { bitmap.close(); throw new Error('Image dimensions exceed the supported 12,000 pixel limit.') }
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const context = canvas.getContext('2d')
  if (!context) { bitmap.close(); throw new Error('Canvas processing is unavailable in this browser.') }
  if (context && (canvas.width !== bitmap.width || canvas.height !== bitmap.height)) {
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  } else context.drawImage(bitmap, 0, 0)
  bitmap.close()
  return canvas
}
function outputName(file: File, type: OutputFormat) {
  const extension = type === 'image/jpeg' ? 'jpg' : type === 'image/webp' ? 'webp' : 'png'
  return `${safeFilename(file.name)}-optimized.${extension}`
}

export function ImageCompressor({ targetKb }: { targetKb?: number }) {
  const { file, url, error, setError, busy, setBusy, choose, clear } = useImageFile()
  const [format, setFormat] = useState<OutputFormat>('image/jpeg')
  const [quality, setQuality] = useState(82)
  const [result, setResult] = useState<Processed | null>(null)
  const resultUrl = useRef('')
  const [resultPreview, setResultPreview] = useState('')
  const resetResult = () => { if (resultUrl.current) URL.revokeObjectURL(resultUrl.current); resultUrl.current = ''; setResultPreview(''); setResult(null) }
  useEffect(() => () => { if (resultUrl.current) URL.revokeObjectURL(resultUrl.current) }, [])
  const process = async () => {
    if (!file) return
    setBusy(true); setError(''); resetResult()
    try {
      const bitmap = await createImageBitmap(file)
      if (bitmap.width > MAX_DIMENSION || bitmap.height > MAX_DIMENSION) { bitmap.close(); throw new Error('Image dimensions exceed the supported 12,000 pixel limit.') }
      let scale = Math.min(1, 5000 / Math.max(bitmap.width, bitmap.height))
      let currentQuality = quality / 100
      let canvas = document.createElement('canvas')
      let blob: Blob
      const draw = () => {
        canvas.width = Math.max(1, Math.round(bitmap.width * scale))
        canvas.height = Math.max(1, Math.round(bitmap.height * scale))
        const context = canvas.getContext('2d')
        if (!context) throw new Error('Canvas processing is unavailable in this browser.')
        if (format === 'image/jpeg') { context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height) }
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      }
      draw()
      blob = await canvasBlob(canvas, format, format === 'image/png' ? 1 : currentQuality)
      let reachedTarget = !targetKb || blob.size <= targetKb * 1024
      if (targetKb) {
        for (let attempt = 0; attempt < 24 && blob.size > targetKb * 1024; attempt++) {
          if (format === 'image/png' || (attempt + 1) % 4 === 0) scale *= 0.86
          else currentQuality = Math.max(0.25, currentQuality - 0.08)
          draw()
          blob = await canvasBlob(canvas, format, format === 'image/png' ? 1 : currentQuality)
        }
        reachedTarget = blob.size <= targetKb * 1024
      }
      bitmap.close()
      const output = { blob, width: canvas.width, height: canvas.height, quality: Math.round(currentQuality * 100), reachedTarget }
      setResult(output)
      const preview = URL.createObjectURL(blob); resultUrl.current = preview; setResultPreview(preview)
      if (!reachedTarget) setError(`The browser could not reach ${targetKb} KB without further reducing dimensions. The best result is shown; no size guarantee is made.`)
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not compress this image.') }
    finally { setBusy(false) }
  }
  const title = targetKb ? `Compress Image to ${targetKb}KB` : 'Image Compressor'
  return <ToolLayout title={title} description={targetKb ? `Try to reduce an image to ${targetKb} KB or less. Results depend on image content and dimensions.` : 'Reduce image file size and choose the output format and quality.'}>
    <section className="tool-panel image-tool-panel">
      <ImageUpload onChoose={next => { choose(next); resetResult() }} busy={busy}/>
      {file && <><div className="image-tool-file"><ImagePreview url={url} name={file.name}/><div><strong>{file.name}</strong><span>{formatSize(file.size)} · Original image</span></div><button className="text-button" type="button" onClick={() => { clear(); resetResult() }}>Remove</button></div>
        <div className="image-controls"><label>Output format<select value={format} onChange={event => { setFormat(event.target.value as OutputFormat); resetResult() }}><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option><option value="image/png">PNG</option></select></label>{!targetKb && <label>Quality <strong>{quality}%</strong><input type="range" min="30" max="100" value={quality} onChange={event => { setQuality(Number(event.target.value)); resetResult() }}/></label>}</div>
        <button className="primary-button pdf-submit" type="button" disabled={busy} onClick={() => void process()}>{busy ? 'Compressing…' : targetKb ? `Try ${targetKb} KB target` : 'Compress image'} <ImageDown size={15}/></button>
      </>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {result && resultPreview && <div className="image-result"><div className="image-result-heading"><strong>Processed image</strong><span>{result.width} × {result.height}</span></div><ImagePreview url={resultPreview} name="Processed image"/><p>{formatSize(file?.size ?? 0)} → {formatSize(result.blob.size)} · {result.reachedTarget ? 'Target reached' : 'Best available result'}</p><button className="secondary-button" type="button" onClick={() => downloadBlob(result.blob, file ? outputName(file, format) : 'optimized-image.jpg')}><ArrowDownToLine size={15}/> Download image</button></div>}
    </section>
    <p className="privacy-note">Processing happens locally in your browser. Original files are not modified or uploaded. Transparent areas may be flattened when exporting to JPG.</p>
  </ToolLayout>
}

export function ImageResizer() {
  const { file, url, error, setError, busy, setBusy, choose, clear } = useImageFile()
  const [width, setWidth] = useState('1200')
  const [height, setHeight] = useState('1200')
  const [lock, setLock] = useState(true)
  const [format, setFormat] = useState<OutputFormat>('image/jpeg')
  const [result, setResult] = useState<Blob | null>(null)
  const [resultUrl, setResultUrl] = useState('')
  const dimensions = useRef<{ width: number; height: number } | null>(null)
  const cleanup = () => { if (resultUrl) URL.revokeObjectURL(resultUrl); setResultUrl(''); setResult(null) }
  useEffect(() => () => { if (resultUrl) URL.revokeObjectURL(resultUrl) }, [resultUrl])
  const inspect = async (next: File) => {
    try {
      const bitmap = await createImageBitmap(next)
      dimensions.current = { width: bitmap.width, height: bitmap.height }
      setWidth(String(bitmap.width)); setHeight(String(bitmap.height)); bitmap.close()
    } catch { setError('Could not read image dimensions.') }
  }
  const select = (next?: File) => { choose(next); cleanup(); if (next) void inspect(next) }
  const updateWidth = (value: string) => {
    setWidth(value); cleanup()
    const original = dimensions.current
    const number = Number(value)
    if (lock && original && number > 0) setHeight(String(Math.max(1, Math.round(number * original.height / original.width))))
  }
  const updateHeight = (value: string) => {
    setHeight(value); cleanup()
    const original = dimensions.current
    const number = Number(value)
    if (lock && original && number > 0) setWidth(String(Math.max(1, Math.round(number * original.width / original.height))))
  }
  const resize = async () => {
    if (!file) return
    const w = Number(width); const h = Number(height)
    if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1 || w > MAX_DIMENSION || h > MAX_DIMENSION) { setError('Enter whole-number dimensions between 1 and 12,000 pixels.'); return }
    setBusy(true); setError(''); cleanup()
    try {
      const bitmap = await createImageBitmap(file)
      const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h
      const context = canvas.getContext('2d')
      if (!context) { bitmap.close(); throw new Error('Canvas processing is unavailable.') }
      if (format === 'image/jpeg') { context.fillStyle = '#fff'; context.fillRect(0, 0, w, h) }
      context.drawImage(bitmap, 0, 0, w, h); bitmap.close()
      const blob = await canvasBlob(canvas, format, 0.9)
      setResult(blob); setResultUrl(URL.createObjectURL(blob))
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not resize this image.') }
    finally { setBusy(false) }
  }
  return <ToolLayout title="Image Resizer" description="Resize an image to exact pixel dimensions, with an optional aspect-ratio lock.">
    <section className="tool-panel image-tool-panel">
      <ImageUpload onChoose={select} busy={busy}/>
      {file && <><div className="image-tool-file"><ImagePreview url={url} name={file.name}/><div><strong>{file.name}</strong><span>{dimensions.current?.width} × {dimensions.current?.height} px · {formatSize(file.size)}</span></div><button className="text-button" type="button" onClick={() => { clear(); cleanup(); dimensions.current = null }}>Remove</button></div>
        <div className="resize-dimensions"><label>Width (px)<input type="number" min="1" max={MAX_DIMENSION} value={width} onChange={event => updateWidth(event.target.value)}/></label><button type="button" className={`lock-ratio ${lock ? 'active' : ''}`} aria-pressed={lock} onClick={() => setLock(value => !value)}><Maximize2 size={15}/><span>{lock ? 'Ratio locked' : 'Ratio unlocked'}</span></button><label>Height (px)<input type="number" min="1" max={MAX_DIMENSION} value={height} onChange={event => updateHeight(event.target.value)}/></label></div>
        <label className="format-select">Output format<select value={format} onChange={event => { setFormat(event.target.value as OutputFormat); cleanup() }}><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></label>
        <button className="primary-button pdf-submit" type="button" disabled={busy} onClick={() => void resize()}>{busy ? 'Resizing…' : 'Resize image'} <Maximize2 size={15}/></button>
      </>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {result && resultUrl && <div className="image-result"><div className="image-result-heading"><strong>Resized image</strong><span>{width} × {height} px</span></div><ImagePreview url={resultUrl} name="Resized image"/><p>{formatSize(result.size)}</p><button className="secondary-button" type="button" onClick={() => downloadBlob(result, file ? `${safeFilename(file.name)}-${width}x${height}.${format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png'}` : 'resized-image.jpg')}><ArrowDownToLine size={15}/> Download image</button></div>}
    </section>
    <p className="privacy-note">Image resizing happens locally in your browser. Dimensions are limited to 12,000 × 12,000 pixels.</p>
  </ToolLayout>
}
