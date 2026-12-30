import { useEffect, useRef, useState } from 'react'
import { Copy, Download, FileImage, ScanText } from 'lucide-react'
import { createWorker } from 'tesseract.js'
import { ToolLayout } from './ToolPages'

const MAX_FILE_BYTES = 20 * 1024 * 1024
const MAX_PIXELS = 25_000_000

export function ImageOcr() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [language, setLanguage] = useState<'eng' | 'hin' | 'eng+hin'>('eng')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const workerRef = useRef<Awaited<ReturnType<typeof createWorker>> | null>(null)

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
    if (workerRef.current) void workerRef.current.terminate()
  }, [preview])

  const chooseFile = (next?: File) => {
    if (!next) return
    setError(''); setText('')
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/bmp'].includes(next.type)) {
      setError('Choose a JPG, PNG, WebP or BMP image.')
      return
    }
    if (next.size > MAX_FILE_BYTES) { setError('Choose an image of 20 MB or less.'); return }
    const objectUrl = URL.createObjectURL(next)
    setPreview(current => { if (current) URL.revokeObjectURL(current); return objectUrl })
    setFile(next); setProgress(0); setStatus('')
  }

  const recognize = async () => {
    if (!file) return
    setBusy(true); setError(''); setText(''); setProgress(0); setStatus('Loading OCR engine and language data…')
    let worker: Awaited<ReturnType<typeof createWorker>> | null = null
    try {
      const bitmap = await createImageBitmap(file)
      const tooLarge = bitmap.width * bitmap.height > MAX_PIXELS
      bitmap.close()
      if (tooLarge) throw new Error('This image exceeds the 25-million-pixel limit. Resize it and try again.')
      worker = await createWorker(language, 1, {
        langPath: 'https://tessdata.projectnaptha.com/4.0.0',
        logger: message => {
          if (message.status) setStatus(message.status)
          if (typeof message.progress === 'number') setProgress(Math.round(message.progress * 100))
        },
      })
      workerRef.current = worker
      const result = await worker.recognize(file)
      setText(result.data.text.trim())
      setStatus('Recognition complete')
      setProgress(100)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OCR could not read this image. Please try another image.')
      setStatus('')
    } finally {
      if (worker) { await worker.terminate(); if (workerRef.current === worker) workerRef.current = null }
      setBusy(false)
    }
  }

  const downloadText = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = (file?.name.replace(/\.[^.]+$/u, '') || 'recognized-text') + '.txt'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const copyText = async () => {
    try { await navigator.clipboard.writeText(text); setStatus('Text copied to clipboard') }
    catch { setError('Clipboard access is unavailable. Select the recognized text and copy it manually.') }
  }

  return <ToolLayout title="Image to Text (OCR)" description="Extract editable text from JPG, PNG, WebP and BMP images. Choose English, Hindi or both; recognition runs in your browser.">
    <section className="tool-panel image-tool-panel">
      <label className="pdf-dropzone image-upload"><FileImage size={24}/><strong>Choose an image</strong><span>JPG, PNG, WebP or BMP · up to 20 MB</span><input type="file" accept="image/jpeg,image/png,image/webp,image/bmp" disabled={busy} onChange={event => { chooseFile(event.target.files?.[0]); event.currentTarget.value = '' }}/></label>
      {file && <div className="image-tool-file"><div><strong>{file.name}</strong><span>{(file.size / 1024).toFixed(1)} KB</span></div><button className="text-button" type="button" disabled={busy} onClick={() => { setFile(null); setPreview(''); setText(''); setError(''); setStatus('') }}>Remove</button></div>}
      {preview && <img className="crop-result-preview" src={preview} alt="Selected image for text recognition"/>}
      <label className="format-select">Recognition language<select value={language} disabled={busy} onChange={event => setLanguage(event.target.value as typeof language)}><option value="eng">English</option><option value="hin">Hindi</option><option value="eng+hin">English + Hindi</option></select></label>
      <button className="primary-button pdf-submit" type="button" disabled={!file || busy} onClick={() => void recognize()}>{busy ? 'Recognizing…' : 'Extract text'} <ScanText size={15}/></button>
      {busy && <div className="ocr-progress" role="status"><div><span>{status || 'Processing image…'}</span><strong>{progress}%</strong></div><progress max="100" value={progress}/><small>First use downloads the selected language data. This may take a little while.</small></div>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {text && <div className="ocr-output"><div className="image-result-heading"><strong>Recognized text</strong><span>{text.trim().split(/\s+/u).filter(Boolean).length} words</span></div><textarea aria-label="Recognized text" value={text} onChange={event => setText(event.target.value)} rows={12}/><div className="ocr-actions"><button className="secondary-button" type="button" onClick={() => void copyText()}><Copy size={15}/> Copy text</button><button className="secondary-button" type="button" onClick={downloadText}><Download size={15}/> Download TXT</button></div></div>}
    </section>
    <p className="privacy-note">The image is processed in your browser and is not sent to an OCR service. Tesseract.js downloads its OCR engine and selected language data from a public CDN on first use; the language files are cached by the browser. OCR can misread handwriting, low-resolution text, tables and complex layouts. Review the result before relying on it.</p>
  </ToolLayout>
}
