import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, ShieldCheck } from 'lucide-react'
import { ToolLayout } from './ToolPages'
import { downloadBlob } from './pdfUtils'
import { metadataOutputFilename, validateMetadataImage } from './imageMetadataUtils.mjs'

const formatSize = (bytes: number) => bytes < 1024 ? bytes + ' B' : bytes < 1024 * 1024 ? (bytes / 1024).toFixed(1) + ' KB' : (bytes / 1048576).toFixed(2) + ' MB'

export function ImageMetadataRemover() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [result, setResult] = useState<Blob | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const resultUrl = useRef('')
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); if (resultUrl.current) URL.revokeObjectURL(resultUrl.current) }, [preview])
  const choose = (next?: File) => {
    if (!next) return
    try { validateMetadataImage(next) } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unsupported image.'); return }
    setFile(next); setError(''); setResult(null)
    setPreview(URL.createObjectURL(next))
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current)
    resultUrl.current = ''
  }
  const process = async () => {
    if (!file) return
    setBusy(true); setError(''); setResult(null)
    let bitmap: ImageBitmap | undefined
    try {
      const plan = validateMetadataImage(file)
      bitmap = await createImageBitmap(file)
      if (bitmap.width > 12000 || bitmap.height > 12000 || bitmap.width * bitmap.height > 40000000) throw new Error('Image dimensions exceed the supported 12,000-pixel side or 40-megapixel limit.')
      const canvas = document.createElement('canvas')
      canvas.width = bitmap.width; canvas.height = bitmap.height
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas processing is unavailable in this browser.')
      if (plan.mimeType === 'image/jpeg') { context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height) }
      context.drawImage(bitmap, 0, 0)
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('The browser could not re-encode this image.')), plan.mimeType, plan.mimeType === 'image/png' ? undefined : 0.94))
      if (blob.type !== plan.mimeType) throw new Error('The browser did not support the requested output format. No file was downloaded.')
      setResult(blob)
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current)
      resultUrl.current = URL.createObjectURL(blob)
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not remove image metadata.') }
    finally { bitmap?.close(); setBusy(false) }
  }
  const plan = file ? (() => { try { return validateMetadataImage(file) } catch { return null } })() : null
  return <ToolLayout title="Image Metadata Remover" description="Re-encode JPG, PNG or WebP images in your browser to remove common embedded metadata before sharing.">
    <section className="tool-panel image-tool-panel">
      <label className="pdf-dropzone image-upload"><ShieldCheck size={24} strokeWidth={1.5}/><strong>Choose an image</strong><span>JPG, PNG or WebP · up to 25 MB</span><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={event => { choose(event.target.files?.[0]); event.currentTarget.value = '' }}/></label>
      {file && <div className="image-tool-file"><div className="image-tool-preview"><img src={preview} alt="Original image preview"/></div><div><strong>{file.name}</strong><span>{formatSize(file.size)} · {file.type}</span></div><button className="text-button" type="button" disabled={busy} onClick={() => { setFile(null); setResult(null); setPreview(''); if (resultUrl.current) URL.revokeObjectURL(resultUrl.current); resultUrl.current = '' }}>Remove</button></div>}
      {file && <button className="primary-button pdf-submit" type="button" disabled={busy} onClick={() => void process()}>{busy ? 'Removing metadata…' : 'Remove metadata'} <ShieldCheck size={15}/></button>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {result && plan && <div className="image-result"><div className="image-result-heading"><strong>Cleaned image</strong><span>{formatSize(result.size)}</span></div><div className="image-tool-preview"><img src={resultUrl.current} alt="Re-encoded image preview"/></div><p>{formatSize(file?.size ?? 0)} → {formatSize(result.size)} · {plan.extension.toUpperCase()} output</p><button className="secondary-button" type="button" onClick={() => downloadBlob(result, metadataOutputFilename(file?.name ?? 'image', plan.extension))}><ArrowDownToLine size={15}/> Download cleaned image</button></div>}
    </section>
    <p className="privacy-note">Files are processed locally and are not uploaded. Re-encoding removes common EXIF (including GPS and camera details), XMP/IPTC and comment metadata from the output. Pixel content is retained, but JPEG may be recompressed. Animated images are not supported. This is a practical metadata reduction step, not a forensic guarantee; verify sensitive files before sharing.</p>
  </ToolLayout>
}
