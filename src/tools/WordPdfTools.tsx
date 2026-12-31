import { useState } from 'react'
import { FileText, FileUp, Download, LoaderCircle, ShieldCheck } from 'lucide-react'
import { ToolLayout } from './ToolPages'
import * as pdfjsLib from 'pdfjs-dist'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker

const MAX_FILE_SIZE = 20 * 1024 * 1024
const MAX_PDF_PAGES = 30

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function UploadPanel({ accept, label, hint, onFile, file, busy }: {
  accept: string
  label: string
  hint: string
  onFile: (file: File | undefined) => void
  file?: File
  busy: boolean
}) {
  return <label className={`pdf-dropzone ${busy ? 'is-busy' : ''}`}>
    <FileUp size={25} strokeWidth={1.5} />
    <strong>{busy ? 'Processing document…' : file ? file.name : label}</strong>
    <span>{file ? formatSize(file.size) : hint}</span>
    <input type="file" accept={accept} disabled={busy} onChange={event => { onFile(event.target.files?.[0]); event.currentTarget.value = '' }} />
  </label>
}

export function WordToPdf() {
  const [file, setFile] = useState<File>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const convert = async () => {
    if (!file) { setError('Choose a DOCX document first.'); return }
    if (file.size > MAX_FILE_SIZE) { setError('Choose a DOCX file smaller than 20 MB.'); return }
    setBusy(true); setError(''); setSuccess('')
    let container: HTMLDivElement | undefined
    try {
      const mammoth = await import('mammoth')
      const html2pdfModule = await import('html2pdf.js')
      const result = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() })
      if (!result.value.trim()) throw new Error('No readable document content was found.')
      container = document.createElement('div')
      container.className = 'word-pdf-render'
      container.innerHTML = result.value
      Object.assign(container.style, {
        position: 'fixed', left: '0', top: '0', width: '794px', padding: '48px', zIndex: '2147483647',
        background: '#fff', color: '#172033', fontFamily: 'Arial, sans-serif', fontSize: '14px',
        lineHeight: '1.5', boxSizing: 'border-box',
      })
      document.body.appendChild(container)
      // html2canvas can capture a blank canvas when its source element is positioned
      // far outside the viewport. Keep the temporary render surface in the viewport.
      await document.fonts.ready
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
      const html2pdf = html2pdfModule.default
      const outputName = file.name.replace(/\.docx$/iu, '') || 'converted-document'
      await html2pdf().set({
        margin: [12, 12, 12, 12],
        filename: `${outputName}.pdf`,
        image: { type: 'jpeg', quality: 0.96 },
        html2canvas: { scale: 1.5, useCORS: true, backgroundColor: '#ffffff', logging: false },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['css', 'legacy'] },
      }).from(container).save()
      setSuccess('Your PDF is ready. Check the downloaded file before sharing it.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to convert this Word document.')
    } finally {
      container?.remove()
      setBusy(false)
    }
  }

  return <ToolLayout title="Word to PDF" description="Convert a Microsoft Word DOCX document into a downloadable PDF in your browser.">
    <section className="tool-panel">
      <div className="panel-toolbar"><span>WORD DOCUMENT</span><span>DOCX · MAX 20 MB</span></div>
      <UploadPanel accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" label="Choose a Word document" hint="Select a .docx file from your device" onFile={value => { setFile(value); setError(''); setSuccess('') }} file={file} busy={busy} />
      <div className="tool-actions"><button className="primary-button" type="button" onClick={() => void convert()} disabled={!file || busy}>{busy ? <LoaderCircle size={16} className="spin" /> : <FileText size={16} />} Convert to PDF</button><button className="secondary-button" type="button" disabled={!file || busy} onClick={() => { setFile(undefined); setError(''); setSuccess('') }}>Clear</button></div>
      {error && <p className="tool-error" role="alert">{error}</p>}
      {success && <p className="tool-success" role="status"><Download size={15} /> {success}</p>}
      <p className="privacy-note"><ShieldCheck size={14} /> Your document is processed locally in this browser and is not uploaded.</p>
      <p className="privacy-note">Note: Word layout, fonts and page breaks may differ slightly because the document is converted in the browser. Complex layouts, floating objects and some embedded elements may not be reproduced exactly.</p>
    </section>
  </ToolLayout>
}

type PdfLineItem = { str: string; transform: number[] }

function groupPageLines(items: unknown[]) {
  const textItems = items.filter((item): item is PdfLineItem => {
    if (!item || typeof item !== 'object') return false
    const candidate = item as Record<string, unknown>
    return typeof candidate.str === 'string' && Array.isArray(candidate.transform) && candidate.transform.length > 5
  })
  const sorted = textItems.filter(item => item.str.trim()).sort((a, b) => b.transform[5] - a.transform[5] || a.transform[4] - b.transform[4])
  const lines: { y: number; text: string }[] = []
  for (const item of sorted) {
    const y = item.transform[5]
    const last = lines[lines.length - 1]
    if (last && Math.abs(last.y - y) < 2.5) last.text += ` ${item.str}`
    else lines.push({ y, text: item.str })
  }
  return lines.map(line => line.text.replace(/\s+/gu, ' ').trim()).filter(Boolean)
}

export function PdfToWord() {
  const [file, setFile] = useState<File>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const convert = async () => {
    if (!file) { setError('Choose a PDF document first.'); return }
    if (file.size > 50 * 1024 * 1024) { setError('Choose a PDF smaller than 50 MB.'); return }
    setBusy(true); setError(''); setSuccess('')
    let pdf: Awaited<ReturnType<typeof pdfjsLib.getDocument>['promise']> | undefined
    try {
      const loaded = pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
      pdf = await loaded.promise
      if (pdf.numPages > MAX_PDF_PAGES) throw new Error('This tool supports PDFs with up to 30 pages. Split a larger PDF first.')
      const { Document, Packer, Paragraph, TextRun, HeadingLevel, PageBreak } = await import('docx')
      const children = []
      let extractedLines = 0
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber)
        const content = await page.getTextContent()
        const lines = groupPageLines(content.items)
        if (lines.length) {
          extractedLines += lines.length
          children.push(new Paragraph({ text: `Page ${pageNumber}`, heading: HeadingLevel.HEADING_2 }))
          for (const line of lines) children.push(new Paragraph({ children: [new TextRun(line)] }))
        }
        if (pageNumber < pdf.numPages) children.push(new Paragraph({ children: [new PageBreak()] }))
      }
      if (!extractedLines) throw new Error('No selectable text was found. This may be a scanned PDF; run PDF OCR first, then convert the extracted text.')
      const document = new Document({ sections: [{ children }] })
      const blob = await Packer.toBlob(document)
      const url = URL.createObjectURL(blob)
      const anchor = window.document.createElement('a')
      anchor.href = url
      anchor.download = `${file.name.replace(/\.pdf$/iu, '') || 'converted-document'}.docx`
      anchor.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setSuccess(`Extracted ${extractedLines.toLocaleString()} text lines into a Word document.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to convert this PDF.')
    } finally {
      await pdf?.destroy()
      setBusy(false)
    }
  }

  return <ToolLayout title="PDF to Word" description="Extract selectable text from a PDF and create an editable Microsoft Word DOCX document.">
    <section className="tool-panel">
      <div className="panel-toolbar"><span>PDF DOCUMENT</span><span>PDF · MAX 50 MB · 30 PAGES</span></div>
      <UploadPanel accept="application/pdf,.pdf" label="Choose a PDF document" hint="Select a PDF file from your device" onFile={value => { setFile(value); setError(''); setSuccess('') }} file={file} busy={busy} />
      <div className="tool-actions"><button className="primary-button" type="button" onClick={() => void convert()} disabled={!file || busy}>{busy ? <LoaderCircle size={16} className="spin" /> : <FileText size={16} />} Convert to Word</button><button className="secondary-button" type="button" disabled={!file || busy} onClick={() => { setFile(undefined); setError(''); setSuccess('') }}>Clear</button></div>
      {error && <p className="tool-error" role="alert">{error}</p>}
      {success && <p className="tool-success" role="status"><Download size={15} /> {success}</p>}
      <p className="privacy-note"><ShieldCheck size={14} /> Your PDF is processed locally in this browser and is not uploaded.</p>
      <p className="privacy-note">Text and approximate line order are recovered. Original columns, tables, images, fonts and exact page layout are not recreated. Scanned PDFs require OCR first.</p>
    </section>
  </ToolLayout>
}
