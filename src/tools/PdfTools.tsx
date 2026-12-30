import { useEffect, useMemo, useRef, useState } from 'react'
import { degrees as pdfDegrees, PDFDict, PDFDocument, PDFName, rgb } from 'pdf-lib'
import * as pdfjsLib from 'pdfjs-dist'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { ArrowDownToLine, ArrowUp, FilePlus2, Files, Trash2 } from 'lucide-react'
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker
import { ToolLayout } from './ToolPages'
import { downloadBlob, MAX_PDF_FILES, readPdfPageCount, safeFilename, validatePdf } from './pdfUtils'

type PdfItem = { id: string; file: File; pages: number; previewUrl: string }
const formatBytes = (bytes: number) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`

function usePdfFiles() {
  const [items, setItems] = useState<PdfItem[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const urls = useRef(new Set<string>())
  useEffect(() => () => { urls.current.forEach(url => URL.revokeObjectURL(url)) }, [])
  const addFiles = async (files: FileList | File[]) => {
    setError('')
    const selected = Array.from(files).filter(file => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))
    if (!selected.length) { setError('Choose one or more PDF files.'); return }
    if (items.length + selected.length > MAX_PDF_FILES) { setError(`You can work with up to ${MAX_PDF_FILES} files at a time.`); return }
    setBusy(true)
    try {
      const next: PdfItem[] = []
      for (const file of selected) {
        const validated = await validatePdf(file)
        const pages = await readPdfPageCount(validated.bytes)
        const previewUrl = URL.createObjectURL(file)
        urls.current.add(previewUrl)
        next.push({ id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`, file, pages, previewUrl })
      }
      setItems(current => [...current, ...next])
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to read this PDF.') }
    finally { setBusy(false) }
  }
  const remove = (id: string) => setItems(current => {
    const item = current.find(entry => entry.id === id)
    if (item) { URL.revokeObjectURL(item.previewUrl); urls.current.delete(item.previewUrl) }
    return current.filter(entry => entry.id !== id)
  })
  const clear = () => {
    items.forEach(item => { URL.revokeObjectURL(item.previewUrl); urls.current.delete(item.previewUrl) })
    setItems([])
    setError('')
  }
  return { items, error, setError, busy, addFiles, remove, clear, setItems }
}

function FilePicker({ onFiles, multiple = true, busy }: { onFiles: (files: FileList) => void; multiple?: boolean; busy: boolean }) {
  return <label className={`pdf-dropzone ${busy ? 'is-busy' : ''}`}>
    <FilePlus2 size={24} strokeWidth={1.5} />
    <strong>{busy ? 'Reading PDF files…' : 'Choose PDF files'}</strong>
    <span>PDF only · up to 50 MB per file</span>
    <input type="file" accept="application/pdf,.pdf" multiple={multiple} disabled={busy} onChange={event => { if (event.target.files?.length) onFiles(event.target.files); event.currentTarget.value = '' }} />
  </label>
}


function PdfThumbnail({ file, label }: { file: File; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let cancelled = false
    let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | undefined
    let renderTask: { promise: Promise<void>; cancel: () => void } | undefined
    const render = async () => {
      try {
        loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
        const pdf = await loadingTask.promise
        const page = await pdf.getPage(1)
        if (cancelled || !canvasRef.current) return
        const viewport = page.getViewport({ scale: 0.42 })
        const canvas = canvasRef.current
        const context = canvas.getContext('2d')
        if (!context) { setFailed(true); return }
        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)
        renderTask = page.render({ canvasContext: context, viewport })
        await renderTask.promise
      } catch {
        if (!cancelled) setFailed(true)
      }
    }
    void render()
    return () => {
      cancelled = true
      renderTask?.cancel()
      void loadingTask?.destroy()
    }
  }, [file])
  return <div className="pdf-thumbnail" aria-label={label}>
    {failed ? <Files size={20}/> : <canvas ref={canvasRef}/>}
  </div>
}

function FileList({ items, onRemove, onMove }: { items: PdfItem[]; onRemove: (id: string) => void; onMove?: (id: string, direction: -1 | 1) => void }) {
  return <div className="pdf-file-list">{items.map((item, index) => <div className="pdf-file-row" key={item.id}>
    <PdfThumbnail file={item.file} label={`Preview of ${item.file.name}`}/>
    <div className="pdf-file-info"><strong title={item.file.name}>{item.file.name}</strong><span>{item.pages} {item.pages === 1 ? 'page' : 'pages'} · {formatBytes(item.file.size)}</span></div>
    {onMove && <div className="pdf-order"><button type="button" aria-label={`Move ${item.file.name} up`} disabled={index === 0} onClick={() => onMove(item.id, -1)}><ArrowUp size={14}/></button><button type="button" aria-label={`Move ${item.file.name} down`} disabled={index === items.length - 1} onClick={() => onMove(item.id, 1)}><ArrowUp size={14} className="arrow-down"/></button></div>}
    <button className="pdf-remove" type="button" aria-label={`Remove ${item.file.name}`} onClick={() => onRemove(item.id)}><Trash2 size={15}/></button>
  </div>)}</div>
}

export function MergePdf() {
  const { items, error, setError, busy, addFiles, remove, clear, setItems } = usePdfFiles()
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState('')
  const move = (id: string, direction: -1 | 1) => setItems(current => {
    const index = current.findIndex(item => item.id === id)
    const target = index + direction
    if (index < 0 || target < 0 || target >= current.length) return current
    const copy = [...current]
    ;[copy[index], copy[target]] = [copy[target], copy[index]]
    return copy
  })
  const merge = async () => {
    if (items.length < 2) { setError('Add at least two PDF files to merge.'); return }
    setProcessing(true); setError(''); setSuccess('')
    try {
      const output = await PDFDocument.create()
      for (const item of items) {
        const source = await PDFDocument.load(await item.file.arrayBuffer())
        const pages = await output.copyPages(source, source.getPageIndices())
        pages.forEach(page => output.addPage(page))
      }
      const bytes = await output.save()
      downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), 'merged-document.pdf')
      setSuccess(`Merged ${items.length} files into one PDF.`)
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not merge these PDFs.') }
    finally { setProcessing(false) }
  }
  return <ToolLayout title="Merge PDF" description="Combine multiple PDF files into one document. Arrange their order before merging.">
    <section className="tool-panel pdf-panel">
      <FilePicker onFiles={files => { void addFiles(files); setSuccess('') }} busy={busy}/>
      {items.length > 0 && <><div className="pdf-list-heading"><strong>Files to merge</strong><button className="text-button" type="button" onClick={clear}>Remove all</button></div><FileList items={items} onRemove={remove} onMove={move}/></>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {success && <p className="tool-success" role="status">{success}</p>}
      <button className="primary-button pdf-submit" type="button" disabled={items.length < 2 || busy || processing} onClick={() => void merge()}>{processing ? 'Merging PDFs…' : 'Merge PDF'} <ArrowDownToLine size={15}/></button>
    </section>
    <p className="privacy-note">Files are processed locally in your browser. Nothing is uploaded. Encrypted or password-protected PDFs may not be supported.</p>
  </ToolLayout>
}

export function SplitPdf() {
  const { items, error, setError, busy, addFiles, remove, clear } = usePdfFiles()
  const [selection, setSelection] = useState('1')
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState('')
  const item = items[0]
  const parsed = useMemo(() => {
    if (!item) return { pages: [] as number[], error: '' }
    const result = new Set<number>()
    for (const part of selection.split(',')) {
      const token = part.trim()
      if (!token) continue
      const range = /^(\d+)(?:\s*-\s*(\d+))?$/u.exec(token)
      if (!range) return { pages: [], error: `Invalid page range: ${token}` }
      const start = Number(range[1]); const end = Number(range[2] ?? range[1])
      if (start < 1 || end < start || end > item.pages) return { pages: [], error: `Use page numbers between 1 and ${item.pages}.` }
      for (let page = start; page <= end; page++) result.add(page)
    }
    return { pages: [...result].sort((a, b) => a - b), error: '' }
  }, [selection, item])
  const split = async () => {
    if (!item) return
    if (parsed.error || parsed.pages.length === 0) { setError(parsed.error || 'Enter at least one page number.'); return }
    setProcessing(true); setError(''); setSuccess('')
    try {
      const source = await PDFDocument.load(await item.file.arrayBuffer())
      for (const pageNumber of parsed.pages) {
        const output = await PDFDocument.create()
        const [page] = await output.copyPages(source, [pageNumber - 1])
        output.addPage(page)
        const bytes = await output.save()
        downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${safeFilename(item.file.name)}-page-${pageNumber}.pdf`)
      }
      setSuccess(`Created ${parsed.pages.length} PDF ${parsed.pages.length === 1 ? 'file' : 'files'}.`)
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not split this PDF.') }
    finally { setProcessing(false) }
  }
  return <ToolLayout title="Split PDF" description="Extract the pages you need into separate PDF files.">
    <section className="tool-panel pdf-panel">
      <FilePicker multiple={false} onFiles={files => { clear(); void addFiles(files); setSuccess(''); setSelection('1') }} busy={busy}/>
      {item && <div className="pdf-selected-file"><PdfThumbnail file={item.file} label={`Preview of ${item.file.name}`}/><div><strong>{item.file.name}</strong><span>{item.pages} pages · {formatBytes(item.file.size)}</span></div><button className="pdf-remove" type="button" onClick={() => { remove(item.id); setSelection('1') }} aria-label="Remove PDF"><Trash2 size={15}/></button></div>}
      {item && <div className="page-range-field"><label htmlFor="page-range">Pages to extract</label><input id="page-range" value={selection} onChange={event => setSelection(event.target.value)} placeholder="e.g. 1, 3-5, 8"/><span>Use commas for separate pages and hyphens for ranges. Example: 1, 3-5.</span><span className="page-range-count">{parsed.pages.length} page(s) selected</span></div>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {success && <p className="tool-success" role="status">{success}</p>}
      <button className="primary-button pdf-submit" type="button" disabled={!item || busy || processing || !!parsed.error || parsed.pages.length === 0} onClick={() => void split()}>{processing ? 'Splitting PDF…' : 'Extract pages'} <ArrowDownToLine size={15}/></button>
    </section>
    <p className="privacy-note">Each selected page is downloaded as its own PDF. Processing happens locally in your browser.</p>
  </ToolLayout>
}

export function RotatePdf() {
  const { items, error, setError, busy, addFiles, remove, clear } = usePdfFiles()
  const [degrees, setDegrees] = useState('90')
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState('')
  const item = items[0]
  const rotate = async () => {
    if (!item) return
    setProcessing(true); setError(''); setSuccess('')
    try {
      const pdf = await PDFDocument.load(await item.file.arrayBuffer())
      const angle = Number(degrees)
      pdf.getPages().forEach(page => page.setRotation(pdfDegrees(angle)))
      const bytes = await pdf.save()
      downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${safeFilename(item.file.name)}-rotated.pdf`)
      setSuccess(`Rotated all ${item.pages} pages by ${angle} degrees.`)
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not rotate this PDF.') }
    finally { setProcessing(false) }
  }
  return <ToolLayout title="Rotate PDF" description="Rotate every page in a PDF and download the updated document.">
    <section className="tool-panel pdf-panel">
      <FilePicker multiple={false} onFiles={files => { clear(); void addFiles(files); setSuccess('') }} busy={busy}/>
      {item && <div className="pdf-selected-file"><PdfThumbnail file={item.file} label={`Preview of ${item.file.name}`}/><div><strong>{item.file.name}</strong><span>{item.pages} pages · {formatBytes(item.file.size)}</span></div><button className="pdf-remove" type="button" onClick={() => remove(item.id)} aria-label="Remove PDF"><Trash2 size={15}/></button></div>}
      {item && <label className="format-select">Rotation angle<select value={degrees} onChange={event => setDegrees(event.target.value)}><option value="90">90° clockwise</option><option value="180">180°</option><option value="270">270° clockwise</option></select></label>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {success && <p className="tool-success" role="status">{success}</p>}
      <button className="primary-button pdf-submit" type="button" disabled={!item || busy || processing} onClick={() => void rotate()}>{processing ? 'Rotating…' : 'Rotate PDF'} <ArrowDownToLine size={15}/></button>
    </section>
    <p className="privacy-note">All pages are rotated equally. Processing happens locally in your browser.</p>
  </ToolLayout>
}



export function ReorderPdf() {
  const { items, error, setError, busy, addFiles, remove, clear } = usePdfFiles()
  const [order, setOrder] = useState<number[]>([])
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState('')
  const item = items[0]
  useEffect(() => { if (item) setOrder(Array.from({ length: item.pages }, (_, index) => index)) }, [item?.id, item?.pages])
  const movePage = (index: number, direction: -1 | 1) => setOrder(current => {
    const target = index + direction
    if (target < 0 || target >= current.length) return current
    const next = [...current]
    ;[next[index], next[target]] = [next[target], next[index]]
    return next
  })
  const reorder = async () => {
    if (!item || order.length !== item.pages) return
    setProcessing(true); setError(''); setSuccess('')
    try {
      const source = await PDFDocument.load(await item.file.arrayBuffer())
      const output = await PDFDocument.create()
      const pages = await output.copyPages(source, order)
      pages.forEach(page => output.addPage(page))
      const bytes = await output.save()
      downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${safeFilename(item.file.name)}-reordered.pdf`)
      setSuccess(`Downloaded a PDF with all ${order.length} pages in the selected order.`)
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not reorder this PDF.') }
    finally { setProcessing(false) }
  }
  return <ToolLayout title="Reorder PDF Pages" description="Change the order of pages in a PDF, then download a new document.">
    <section className="tool-panel pdf-panel">
      <FilePicker multiple={false} onFiles={files => { clear(); void addFiles(files); setOrder([]); setSuccess('') }} busy={busy}/>
      {item && <><div className="pdf-list-heading"><strong>Page order</strong><span>{order.length} pages</span></div><div className="pdf-file-list">{order.map((pageNumber, index) => <div className="pdf-file-row" key={pageNumber}><div className="pdf-file-icon"><Files size={17}/></div><div className="pdf-file-info"><strong>Page {pageNumber + 1}</strong><span>Position {index + 1}</span></div><div className="pdf-order"><button type="button" aria-label={`Move page ${pageNumber + 1} up`} disabled={index === 0} onClick={() => movePage(index, -1)}><ArrowUp size={14}/></button><button type="button" aria-label={`Move page ${pageNumber + 1} down`} disabled={index === order.length - 1} onClick={() => movePage(index, 1)}><ArrowUp size={14} className="arrow-down"/></button></div></div>)}</div><button className="text-button" type="button" onClick={() => setOrder(Array.from({ length: item.pages }, (_, index) => index))}>Reset original order</button><button className="pdf-remove" type="button" onClick={() => { remove(item.id); setOrder([]) }} aria-label="Remove PDF"><Trash2 size={15}/></button></>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {success && <p className="tool-success" role="status">{success}</p>}
      <button className="primary-button pdf-submit" type="button" disabled={!item || busy || processing} onClick={() => void reorder()}>{processing ? 'Reordering…' : 'Download reordered PDF'} <ArrowDownToLine size={15}/></button>
    </section>
    <p className="privacy-note">Pages are copied in your chosen order. The original file is not changed and processing stays in your browser.</p>
  </ToolLayout>
}

export function PdfToJpg() {
  const { items, error, setError, busy, addFiles, remove, clear } = usePdfFiles()
  const [scale, setScale] = useState('1.5')
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState('')
  const item = items[0]
  const convert = async () => {
    if (!item) return
    setProcessing(true); setError(''); setSuccess('')
    let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | undefined
    try {
      const pdfBytes = new Uint8Array(await item.file.arrayBuffer())
      loadingTask = pdfjsLib.getDocument({ data: pdfBytes })
      const pdf = await loadingTask.promise
      const renderScale = Number(scale)
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber)
        const viewport = page.getViewport({ scale: renderScale })
        const canvas = document.createElement('canvas')
        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)
        const context = canvas.getContext('2d', { alpha: false })
        if (!context) throw new Error('Your browser could not create an image canvas.')
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, canvas.width, canvas.height)
        await page.render({ canvasContext: context, viewport }).promise
        const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(result => result ? resolve(result) : reject(new Error('Could not export page image.')), 'image/jpeg', 0.92))
        downloadBlob(blob, `${safeFilename(item.file.name)}-page-${pageNumber}.jpg`)
        canvas.width = 0; canvas.height = 0
        page.cleanup()
      }
      setSuccess(`Converted ${pdf.numPages} PDF pages into JPG images.`)
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not convert this PDF.') }
    finally { await loadingTask?.destroy(); setProcessing(false) }
  }
  return <ToolLayout title="PDF to JPG" description="Convert each page of a PDF into a downloadable JPG image.">
    <section className="tool-panel pdf-panel">
      <FilePicker multiple={false} onFiles={files => { clear(); void addFiles(files); setSuccess('') }} busy={busy}/>
      {item && <div className="pdf-selected-file"><PdfThumbnail file={item.file} label={`Preview of ${item.file.name}`}/><div><strong>{item.file.name}</strong><span>{item.pages} pages · {formatBytes(item.file.size)}</span></div><button className="pdf-remove" type="button" onClick={() => remove(item.id)} aria-label="Remove PDF"><Trash2 size={15}/></button></div>}
      {item && <label className="format-select">Image resolution<select value={scale} onChange={event => setScale(event.target.value)}><option value="1">Standard</option><option value="1.5">High</option><option value="2">Very high</option></select></label>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {success && <p className="tool-success" role="status">{success}</p>}
      <button className="primary-button pdf-submit" type="button" disabled={!item || busy || processing} onClick={() => void convert()}>{processing ? 'Converting pages…' : 'Convert PDF to JPG'} <ArrowDownToLine size={15}/></button>
    </section>
    <p className="privacy-note">Each page is exported as a separate JPG file. Conversion happens locally in your browser; large PDFs may take longer and use more memory.</p>
  </ToolLayout>
}


function parsePageSelection(selection: string, pageCount: number) {
  const result = new Set<number>()
  for (const part of selection.split(',')) {
    const token = part.trim()
    if (!token) continue
    const range = /^(\d+)(?:\s*-\s*(\d+))?$/u.exec(token)
    if (!range) throw new Error(`Invalid page range: ${token}`)
    const start = Number(range[1])
    const end = Number(range[2] ?? range[1])
    if (start < 1 || end < start || end > pageCount) throw new Error(`Use page numbers between 1 and ${pageCount}.`)
    for (let page = start; page <= end; page++) result.add(page - 1)
  }
  return [...result].sort((a, b) => a - b)
}

export function DeletePdfPages() {
  const { items, error, setError, busy, addFiles, remove, clear } = usePdfFiles()
  const [selection, setSelection] = useState('')
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState('')
  const item = items[0]
  const removePages = async () => {
    if (!item) return
    setProcessing(true); setError(''); setSuccess('')
    try {
      const selected = parsePageSelection(selection, item.pages)
      if (!selected.length) throw new Error('Enter the page numbers you want to delete.')
      if (selected.length >= item.pages) throw new Error('You cannot delete every page. Keep at least one page.')
      const source = await PDFDocument.load(await item.file.arrayBuffer())
      const output = await PDFDocument.create()
      const keep = source.getPageIndices().filter(index => !selected.includes(index))
      const pages = await output.copyPages(source, keep)
      pages.forEach(page => output.addPage(page))
      const bytes = await output.save()
      downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${safeFilename(item.file.name)}-pages-removed.pdf`)
      setSuccess(`Removed ${selected.length} pages. The new PDF has ${keep.length} pages.`)
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not remove these pages.') }
    finally { setProcessing(false) }
  }
  return <ToolLayout title="Delete PDF Pages" description="Remove selected pages from a PDF and download a new document.">
    <section className="tool-panel pdf-panel">
      <FilePicker multiple={false} onFiles={files => { clear(); void addFiles(files); setSelection(''); setSuccess('') }} busy={busy}/>
      {item && <div className="pdf-selected-file"><PdfThumbnail file={item.file} label={`Preview of ${item.file.name}`}/><div><strong>{item.file.name}</strong><span>{item.pages} pages · {formatBytes(item.file.size)}</span></div><button className="pdf-remove" type="button" onClick={() => { remove(item.id); setSelection('') }} aria-label="Remove PDF"><Trash2 size={15}/></button></div>}
      {item && <div className="page-range-field"><label htmlFor="delete-page-range">Pages to delete</label><input id="delete-page-range" value={selection} onChange={event => setSelection(event.target.value)} placeholder="e.g. 2, 4-6"/><span>Use commas and ranges. At least one page must remain.</span></div>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {success && <p className="tool-success" role="status">{success}</p>}
      <button className="primary-button pdf-submit" type="button" disabled={!item || busy || processing} onClick={() => void removePages()}>{processing ? 'Removing pages…' : 'Delete selected pages'} <ArrowDownToLine size={15}/></button>
    </section>
    <p className="privacy-note">A new PDF is created locally in your browser. Your original file remains unchanged.</p>
  </ToolLayout>
}

export function AddPdfPageNumbers() {
  const { items, error, setError, busy, addFiles, remove, clear } = usePdfFiles()
  const [start, setStart] = useState('1')
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState('')
  const item = items[0]
  const addNumbers = async () => {
    if (!item) return
    setProcessing(true); setError(''); setSuccess('')
    try {
      const firstNumber = Number(start)
      if (!Number.isInteger(firstNumber) || firstNumber < 0 || firstNumber > 999999) throw new Error('Enter a starting page number from 0 to 999999.')
      const document = await PDFDocument.load(await item.file.arrayBuffer())
      const font = await document.embedFont('Helvetica')
      document.getPages().forEach((page, index) => {
        const { width } = page.getSize()
        const label = String(firstNumber + index)
        const fontSize = 10
        const textWidth = font.widthOfTextAtSize(label, fontSize)
        page.drawText(label, { x: (width - textWidth) / 2, y: 18, size: fontSize, font, color: rgb(0.25, 0.25, 0.25) })
      })
      const bytes = await document.save()
      downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${safeFilename(item.file.name)}-numbered.pdf`)
      setSuccess(`Added page numbers to ${document.getPageCount()} pages.`)
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not add page numbers to this PDF.') }
    finally { setProcessing(false) }
  }
  return <ToolLayout title="Add PDF Page Numbers" description="Add centered page numbers at the bottom of each PDF page.">
    <section className="tool-panel pdf-panel">
      <FilePicker multiple={false} onFiles={files => { clear(); void addFiles(files); setSuccess('') }} busy={busy}/>
      {item && <div className="pdf-selected-file"><PdfThumbnail file={item.file} label={`Preview of ${item.file.name}`}/><div><strong>{item.file.name}</strong><span>{item.pages} pages · {formatBytes(item.file.size)}</span></div><button className="pdf-remove" type="button" onClick={() => remove(item.id)} aria-label="Remove PDF"><Trash2 size={15}/></button></div>}
      {item && <div className="page-range-field"><label htmlFor="starting-page-number">Starting number</label><input id="starting-page-number" type="number" min="0" max="999999" value={start} onChange={event => setStart(event.target.value)}/><span>Numbers are centered at the bottom of every page.</span></div>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {success && <p className="tool-success" role="status">{success}</p>}
      <button className="primary-button pdf-submit" type="button" disabled={!item || busy || processing} onClick={() => void addNumbers()}>{processing ? 'Adding page numbers…' : 'Add page numbers'} <ArrowDownToLine size={15}/></button>
    </section>
    <p className="privacy-note">Page numbers are added locally using a standard PDF font. The original document is not modified.</p>
  </ToolLayout>
}


type PdfMetadata = {
  title: string
  author: string
  subject: string
  keywords: string
  creator: string
  producer: string
  creationDate: string
  modificationDate: string
}
const readPdfMetadata = (document: PDFDocument): PdfMetadata => {
  const dateLabel = (date: Date | undefined) => date ? date.toISOString() : ''
  return {
    title: document.getTitle() ?? '',
    author: document.getAuthor() ?? '',
    subject: document.getSubject() ?? '',
    keywords: document.getKeywords() ?? '',
    creator: document.getCreator() ?? '',
    producer: document.getProducer() ?? '',
    creationDate: dateLabel(document.getCreationDate()),
    modificationDate: dateLabel(document.getModificationDate()),
  }
}
const metadataLabels: { key: keyof PdfMetadata; label: string }[] = [
  { key: 'title', label: 'Title' },
  { key: 'author', label: 'Author' },
  { key: 'subject', label: 'Subject' },
  { key: 'keywords', label: 'Keywords' },
  { key: 'creator', label: 'Creator' },
  { key: 'producer', label: 'Producer' },
  { key: 'creationDate', label: 'Creation date' },
  { key: 'modificationDate', label: 'Modification date' },
]
export function PdfMetadataTool() {
  const { items, error, setError, busy, addFiles, remove, clear } = usePdfFiles()
  const [metadata, setMetadata] = useState<PdfMetadata | null>(null)
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState('')
  const item = items[0]
  const inspect = async () => {
    if (!item) return
    setProcessing(true); setError(''); setSuccess(''); setMetadata(null)
    try {
      const document = await PDFDocument.load(await item.file.arrayBuffer())
      setMetadata(readPdfMetadata(document))
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not read PDF metadata.') }
    finally { setProcessing(false) }
  }
  const removeMetadata = async () => {
    if (!item) return
    setProcessing(true); setError(''); setSuccess('')
    try {
      const document = await PDFDocument.load(await item.file.arrayBuffer())
      const infoRef = document.context.trailerInfo.Info
      if (infoRef) {
        const info = document.context.lookup(infoRef)
        if (info instanceof PDFDict) {
          for (const key of ['Title', 'Author', 'Subject', 'Keywords', 'Creator', 'Producer', 'CreationDate', 'ModDate']) {
            info.delete(PDFName.of(key))
          }
        }
      }
      const bytes = await document.save({ updateFieldAppearances: false })
      downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${safeFilename(item.file.name)}-metadata-removed.pdf`)
      setMetadata(readPdfMetadata(document))
      setSuccess('Standard PDF document information fields were cleared. Review the new file before sharing.')
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not remove PDF metadata.') }
    finally { setProcessing(false) }
  }
  return <ToolLayout title="PDF Metadata Viewer & Remover" description="Inspect common PDF document information fields and create a copy with those fields cleared.">
    <section className="tool-panel pdf-panel">
      <FilePicker multiple={false} onFiles={files => { clear(); void addFiles(files); setMetadata(null); setSuccess(''); setError('') }} busy={busy}/>
      {item && <div className="pdf-selected-file"><PdfThumbnail file={item.file} label={`Preview of ${item.file.name}`}/><div><strong>{item.file.name}</strong><span>{item.pages} pages · {formatBytes(item.file.size)}</span></div><button className="pdf-remove" type="button" onClick={() => { remove(item.id); setMetadata(null); setSuccess('') }} aria-label="Remove PDF"><Trash2 size={15}/></button></div>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {success && <p className="tool-success" role="status">{success}</p>}
      <div className="tool-actions">
        <button className="secondary-button" type="button" disabled={!item || busy || processing} onClick={() => void inspect()}>{processing ? 'Reading…' : 'View metadata'}</button>
        <button className="primary-button" type="button" disabled={!item || busy || processing} onClick={() => void removeMetadata()}>{processing ? 'Processing…' : 'Remove standard metadata'} <ArrowDownToLine size={15}/></button>
      </div>
      {metadata && <div className="pdf-metadata-grid" aria-label="PDF metadata results">
        {metadataLabels.map(field => <div className="pdf-metadata-row" key={field.key}><span>{field.label}</span><strong>{metadata[field.key] || 'Not set'}</strong></div>)}
      </div>}
    </section>
    <p className="privacy-note">Processing stays in your browser. This clears common document information fields; it is not a forensic metadata scrubber and does not guarantee removal of every embedded object, attachment, annotation, revision or identifying trace.</p>
  </ToolLayout>
}
