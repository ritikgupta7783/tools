import { useEffect, useRef, useState } from 'react'
import { Copy, Download, FileText, ScanText } from 'lucide-react'
import { createWorker } from 'tesseract.js'
import * as pdfjsLib from 'pdfjs-dist'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { ToolLayout } from './ToolPages'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker

const MAX_FILE_BYTES = 50 * 1024 * 1024
const MAX_PAGES = 30
const MAX_PAGE_PIXELS = 16_000_000
const OCR_SCALE = 1.5

export function PdfOcr() {
  const [file, setFile] = useState<File | null>(null)
  const [language, setLanguage] = useState<'eng' | 'hin' | 'eng+hin'>('eng')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const workerRef = useRef<Awaited<ReturnType<typeof createWorker>> | null>(null)

  useEffect(() => () => { if (workerRef.current) void workerRef.current.terminate() }, [])

  const chooseFile = async (next?: File) => {
    if (!next) return
    setError(''); setText(''); setProgress(0); setStatus('')
    if (next.type !== 'application/pdf' && !next.name.toLowerCase().endsWith('.pdf')) {
      setError('Choose a PDF file.')
      return
    }
    if (next.size > MAX_FILE_BYTES) { setError('Choose a PDF of 50 MB or less.'); return }
    try {
      const bytes = new Uint8Array(await next.slice(0, 5).arrayBuffer())
      if (new TextDecoder().decode(bytes) !== '%PDF-') throw new Error('This file does not contain a valid PDF header.')
      setFile(next)
    } catch (err) { setFile(null); setError(err instanceof Error ? err.message : 'Could not validate this PDF.') }
  }

  const recognize = async () => {
    if (!file) return
    setBusy(true); setError(''); setText(''); setProgress(0); setStatus('Opening PDF…')
    let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | undefined
    let worker: Awaited<ReturnType<typeof createWorker>> | null = null
    try {
      loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
      const pdf = await loadingTask.promise
      if (pdf.numPages > MAX_PAGES) throw new Error(`This PDF has ${pdf.numPages} pages. The current limit is ${MAX_PAGES} pages per run.`)
      setStatus(`Preparing OCR for ${pdf.numPages} pages…`)
      worker = await createWorker(language, 1, {
        langPath: 'https://tessdata.projectnaptha.com/4.0.0',
        logger: message => {
          if (message.status) setStatus(message.status)
        },
      })
      workerRef.current = worker
      const pages: string[] = []
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        setStatus(`Recognizing page ${pageNumber} of ${pdf.numPages}…`)
        const page = await pdf.getPage(pageNumber)
        const viewport = page.getViewport({ scale: OCR_SCALE })
        const pixels = Math.ceil(viewport.width) * Math.ceil(viewport.height)
        if (pixels > MAX_PAGE_PIXELS) {
          page.cleanup()
          throw new Error(`Page ${pageNumber} is too large to process safely. Use a lower-resolution scan or split the PDF.`)
        }
        const canvas = document.createElement('canvas')
        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)
        const context = canvas.getContext('2d', { alpha: false })
        if (!context) throw new Error('Your browser could not create a page canvas.')
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, canvas.width, canvas.height)
        await page.render({ canvasContext: context, viewport, background: '#ffffff' }).promise
        const result = await worker.recognize(canvas)
        pages.push(`--- Page ${pageNumber} ---\n${result.data.text.trim()}`)
        setProgress(Math.round((pageNumber / pdf.numPages) * 100))
        canvas.width = 0; canvas.height = 0
        page.cleanup()
      }
      setText(pages.join('\n\n').trim())
      setStatus(`Recognition complete · ${pdf.numPages} pages`)
      setProgress(100)
      await pdf.cleanup()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OCR could not read this PDF. Please try another file.')
      setStatus('')
    } finally {
      if (worker) { await worker.terminate(); if (workerRef.current === worker) workerRef.current = null }
      await loadingTask?.destroy()
      setBusy(false)
    }
  }

  const downloadText = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = (file?.name.replace(/\.pdf$/iu, '') || 'recognized-pdf-text') + '-ocr.txt'
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const copyText = async () => {
    try { await navigator.clipboard.writeText(text); setStatus('Text copied to clipboard') }
    catch { setError('Clipboard access is unavailable. Select the recognized text and copy it manually.') }
  }

  return <ToolLayout title="PDF OCR — Extract Text from Scanned PDF" description="Recognize text in scanned PDF pages and export editable text. Supports English, Hindi and combined recognition in your browser.">
    <section className="tool-panel pdf-panel">
      <label className="pdf-dropzone image-upload"><FileText size={24}/><strong>Choose a PDF</strong><span>PDF only · up to 50 MB · maximum 30 pages</span><input type="file" accept="application/pdf,.pdf" disabled={busy} onChange={event => { void chooseFile(event.target.files?.[0]); event.currentTarget.value = '' }}/></label>
      {file && <div className="image-tool-file"><div><strong>{file.name}</strong><span>${(file.size / 1024 / 1024).toFixed(2)} MB</span></div><button className="text-button" type="button" disabled={busy} onClick={() => { setFile(null); setText(''); setError(''); setStatus(''); setProgress(0) }}>Remove</button></div>}
      <label className="format-select">Recognition language<select value={language} disabled={busy} onChange={event => setLanguage(event.target.value as typeof language)}><option value="eng">English</option><option value="hin">Hindi</option><option value="eng+hin">English + Hindi</option></select></label>
      <button className="primary-button pdf-submit" type="button" disabled={!file || busy} onClick={() => void recognize()}>{busy ? 'Recognizing pages…' : 'Extract text from PDF'} <ScanText size={15}/></button>
      {busy && <div className="ocr-progress" role="status"><div><span>{status || 'Processing PDF…'}</span><strong>{progress}%</strong></div><progress max="100" value={progress}/><small>Pages are rendered and recognized one at a time. First use downloads OCR language data.</small></div>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {text && <div className="ocr-output"><div className="image-result-heading"><strong>Recognized text</strong><span>{text.trim().split(/\s+/u).filter(Boolean).length} words</span></div><textarea aria-label="Recognized PDF text" value={text} onChange={event => setText(event.target.value)} rows={14}/><div className="ocr-actions"><button className="secondary-button" type="button" onClick={() => void copyText()}><Copy size={15}/> Copy text</button><button className="secondary-button" type="button" onClick={downloadText}><Download size={15}/> Download TXT</button></div></div>}
    </section>
    <p className="privacy-note">The PDF is processed locally in your browser and is not uploaded. Tesseract.js downloads its OCR engine and selected language data from a public CDN on first use. This tool extracts editable text to TXT; it does not create a searchable PDF or preserve the original page layout. OCR may misread handwriting, tables and low-resolution scans, so proofread the result.</p>
  </ToolLayout>
}
