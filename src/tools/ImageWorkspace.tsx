import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, Crop, Printer, ImagePlus } from 'lucide-react'
import { ToolLayout } from './ToolPages'
import { downloadBlob, safeFilename } from './pdfUtils'

type Ratio = 'free' | '1:1' | '3:4' | '4:3' | '16:9' | '3.5:4.5'
type Point = { x: number; y: number }
type Selection = { x: number; y: number; width: number; height: number }
const MAX_BYTES = 25 * 1024 * 1024
const MAX_PIXELS = 25_000_000
const ratios: Record<Exclude<Ratio, 'free'>, number> = { '1:1': 1, '3:4': 3 / 4, '4:3': 4 / 3, '16:9': 16 / 9, '3.5:4.5': 3.5 / 4.5 }
const fmt = (bytes: number) => bytes < 1024 ? bytes + ' B' : (bytes / 1024).toFixed(1) + ' KB'

function useLocalImage() {
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  const choose = (next?: File) => {
    setError('')
    if (!next) return
    if (!next.type.startsWith('image/')) { setError('Choose a supported image file.'); return }
    if (next.size > MAX_BYTES) { setError('Choose an image of 25 MB or less.'); return }
    if (url) URL.revokeObjectURL(url)
    setFile(next); setUrl(URL.createObjectURL(next))
  }
  const clear = () => { if (url) URL.revokeObjectURL(url); setFile(null); setUrl(''); setError('') }
  return { file, url, error, setError, choose, clear }
}

async function encode(canvas: HTMLCanvasElement, type: 'image/jpeg' | 'image/png' | 'image/webp') {
  return new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image export failed in this browser.')), type, 0.92))
}
function uploadLabel(onChange: (file?: File) => void) {
  return <label className="pdf-dropzone image-upload"><ImagePlus size={24}/><strong>Choose an image</strong><span>JPG, PNG or WebP · up to 25 MB</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => { onChange(event.target.files?.[0]); event.currentTarget.value = '' }}/></label>
}

export function ImageCropper() {
  const { file, url, error, setError, choose, clear } = useLocalImage()
  const [ratio, setRatio] = useState<Ratio>('free')
  const [selection, setSelection] = useState<Selection>({ x: 12, y: 12, width: 76, height: 76 })
  const [dragStart, setDragStart] = useState<Point | null>(null)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<Blob | null>(null)
  const [resultUrl, setResultUrl] = useState('')
  const [format, setFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg')
  const imageRef = useRef<HTMLImageElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<Point | null>(null)
  useEffect(() => () => { if (resultUrl) URL.revokeObjectURL(resultUrl) }, [resultUrl])
  const resetOutput = () => { if (resultUrl) URL.revokeObjectURL(resultUrl); setResultUrl(''); setResult(null) }
  const pointFromEvent = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }
    return { x: Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100)), y: Math.max(0, Math.min(100, (event.clientY - rect.top) / rect.height * 100)) }
  }
  const start = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!file) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = pointFromEvent(event)
    dragRef.current = point
    setDragStart(point)
    setSelection({ x: point.x, y: point.y, width: 0, height: 0 })
    resetOutput()
  }
  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const anchor = dragRef.current
    if (!anchor) return
    const point = pointFromEvent(event)
    const dx = point.x - anchor.x
    const dy = point.y - anchor.y
    let width = Math.abs(dx)
    let height = Math.abs(dy)
    if (ratio !== 'free') {
      const rect = stageRef.current?.getBoundingClientRect()
      const target = ratios[ratio] * ((rect?.height ?? 1) / (rect?.width ?? 1))
      if (width > height * target) height = width / target
      else width = height * target
      const maxWidth = dx >= 0 ? 100 - anchor.x : anchor.x
      const maxHeight = dy >= 0 ? 100 - anchor.y : anchor.y
      const scale = Math.min(1, maxWidth / Math.max(width, 0.001), maxHeight / Math.max(height, 0.001))
      width *= scale
      height *= scale
    }
    setSelection({ x: dx < 0 ? anchor.x - width : anchor.x, y: dy < 0 ? anchor.y - height : anchor.y, width, height })
  }
  const stop = () => { dragRef.current = null; setDragStart(null) }
  const crop = async () => {
    const image = imageRef.current
    if (!file || !image || selection.width < 1 || selection.height < 1) { setError('Drag over the image to select a crop area first.'); return }
    setBusy(true); setError(''); resetOutput()
    let bitmap: ImageBitmap | undefined
    try {
      bitmap = await createImageBitmap(file)
      if (bitmap.width * bitmap.height > MAX_PIXELS) throw new Error('The source image exceeds the supported 25-million-pixel limit.')
      const sx = Math.round(selection.x / 100 * bitmap.width)
      const sy = Math.round(selection.y / 100 * bitmap.height)
      const sw = Math.max(1, Math.min(bitmap.width - sx, Math.round(selection.width / 100 * bitmap.width)))
      const sh = Math.max(1, Math.min(bitmap.height - sy, Math.round(selection.height / 100 * bitmap.height)))
      if (sw * sh > MAX_PIXELS) throw new Error('The selected crop exceeds the supported pixel limit.')
      const canvas = document.createElement('canvas'); canvas.width = sw; canvas.height = sh
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas processing is unavailable.')
      if (format === 'image/jpeg') { context.fillStyle = '#fff'; context.fillRect(0, 0, sw, sh) }
      context.drawImage(bitmap, sx, sy, Math.min(sw, bitmap.width - sx), Math.min(sh, bitmap.height - sy), 0, 0, sw, sh)
      const blob = await encode(canvas, format)
      setResult(blob); setResultUrl(URL.createObjectURL(blob))
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not crop this image.') }
    finally { bitmap?.close(); setBusy(false) }
  }
  return <ToolLayout title="Image Cropper" description="Crop JPG, PNG and WebP images online. Select a freeform area or use common aspect ratios, then download the cropped image privately in your browser.">
    <section className="tool-panel image-tool-panel">
      {uploadLabel(next => { choose(next); resetOutput(); setSelection({ x: 8, y: 8, width: 84, height: 84 }) })}
      {file && <>
        <div className="image-tool-file"><div><strong>{file.name}</strong><span>{fmt(file.size)} · Drag over the image to select the crop area</span></div><button className="text-button" type="button" onClick={() => { clear(); resetOutput() }}>Remove</button></div>
        <label className="format-select">Crop aspect ratio<select value={ratio} onChange={event => { setRatio(event.target.value as Ratio); resetOutput() }}><option value="free">Freeform</option><option value="1:1">Square · 1:1</option><option value="3:4">Portrait · 3:4</option><option value="4:3">Landscape · 4:3</option><option value="16:9">Wide · 16:9</option><option value="3.5:4.5">ID photo · 3.5:4.5</option></select></label>
        <div className="crop-stage" ref={stageRef} onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}>
          <img ref={imageRef} src={url} alt="Image to crop"/>
          <div className="crop-selection" style={{ left: selection.x + '%', top: selection.y + '%', width: selection.width + '%', height: selection.height + '%' }}><span>Crop area</span></div>
          {dragStart && <span className="crop-hint">Release to set crop</span>}
        </div>
        <p className="crop-help">Click and drag across the image to draw a new crop selection. The selected area is exported at its original pixel resolution.</p>
        <label className="format-select">Output format<select value={format} onChange={event => { setFormat(event.target.value as typeof format); resetOutput() }}><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></label>
        <button className="primary-button pdf-submit" type="button" disabled={busy || selection.width < 1 || selection.height < 1} onClick={() => void crop()}>{busy ? 'Cropping…' : 'Crop image'} <Crop size={15}/></button>
      </>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {result && resultUrl && <div className="image-result"><div className="image-result-heading"><strong>Cropped image</strong><span>{fmt(result.size)}</span></div><img className="crop-result-preview" src={resultUrl} alt="Cropped image preview"/><button className="secondary-button" type="button" onClick={() => downloadBlob(result, file ? safeFilename(file.name) + '-cropped.' + (format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png') : 'cropped-image.jpg')}><ArrowDownToLine size={15}/> Download cropped image</button></div>}
    </section>
    <p className="privacy-note">Cropping runs locally in your browser. The source image is not uploaded or modified. The selection is a rectangular crop; inspect the result before using it in an application.</p>
  </ToolLayout>
}

export function PassportPhotoSheet() {
  const { file, error, setError, choose, clear } = useLocalImage()
  const [paper, setPaper] = useState<'4x6' | 'a4'>('4x6')
  const [photo, setPhoto] = useState<'35x45' | '2x2'>('35x45')
  const [copies, setCopies] = useState(6)
  const [gapMm, setGapMm] = useState(3)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<Blob | null>(null)
  const [resultUrl, setResultUrl] = useState('')
  useEffect(() => () => { if (resultUrl) URL.revokeObjectURL(resultUrl) }, [resultUrl])
  const resetSheet = () => { if (resultUrl) URL.revokeObjectURL(resultUrl); setResult(null); setResultUrl('') }
  const makeSheet = async () => {
    if (!file) return
    setBusy(true); setError('')
    resetSheet()
    let bitmap: ImageBitmap | undefined
    try {
      bitmap = await createImageBitmap(file)
      if (bitmap.width * bitmap.height > MAX_PIXELS) throw new Error('This image is too large to prepare safely.')
      const dpi = 300
      const pageW = paper === '4x6' ? 1200 : 2480
      const pageH = paper === '4x6' ? 1800 : 3508
      const mmToPx = (mm: number) => Math.round(mm / 25.4 * dpi)
      const cellW = mmToPx(photo === '35x45' ? 35 : 50.8)
      const cellH = mmToPx(photo === '35x45' ? 45 : 50.8)
      const gap = mmToPx(gapMm)
      const margin = mmToPx(paper === '4x6' ? 4 : 8)
      const cols = Math.max(1, Math.floor((pageW - margin * 2 + gap) / (cellW + gap)))
      const rows = Math.max(1, Math.floor((pageH - margin * 2 + gap) / (cellH + gap)))
      const capacity = cols * rows
      const count = Math.min(copies, capacity)
      if (count < 1) throw new Error('The selected photo size does not fit on this sheet.')
      const canvas = document.createElement('canvas'); canvas.width = pageW; canvas.height = pageH
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Canvas processing is unavailable.')
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, pageW, pageH)
      const targetRatio = cellW / cellH
      const sourceRatio = bitmap.width / bitmap.height
      let sx = 0, sy = 0, sw = bitmap.width, sh = bitmap.height
      if (sourceRatio > targetRatio) { sw = bitmap.height * targetRatio; sx = (bitmap.width - sw) / 2 }
      else { sh = bitmap.width / targetRatio; sy = (bitmap.height - sh) / 2 }
      for (let index = 0; index < count; index++) {
        const col = index % cols, row = Math.floor(index / cols)
        const x = margin + col * (cellW + gap), y = margin + row * (cellH + gap)
        ctx.drawImage(bitmap, sx, sy, sw, sh, x, y, cellW, cellH)
        ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = 1; ctx.strokeRect(x, y, cellW, cellH)
      }
      const blob = await encode(canvas, 'image/jpeg')
      setResult(blob); setResultUrl(URL.createObjectURL(blob))
      if (count < copies) setError(`This layout fits ${count} copies on the selected sheet; the requested ${copies} will not all fit.`)
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not create the photo sheet.') }
    finally { bitmap?.close(); setBusy(false) }
  }
  return <ToolLayout title="Passport Photo Print Sheet" description="Arrange multiple passport or ID photos on a 4×6 inch or A4 print sheet. Choose photo dimensions and download a JPEG with pixel dimensions calculated for 300-DPI-sized output.">
    <section className="tool-panel image-tool-panel">
      {uploadLabel(next => { choose(next); if (resultUrl) URL.revokeObjectURL(resultUrl); setResult(null); setResultUrl('') })}
      {file && <>
        <div className="image-tool-file"><div><strong>{file.name}</strong><span>{fmt(file.size)} · Original photo</span></div><button className="text-button" type="button" onClick={() => { clear(); setResult(null); if (resultUrl) URL.revokeObjectURL(resultUrl); setResultUrl('') }}>Remove</button></div>
        <div className="sheet-controls">
          <label>Paper size<select value={paper} onChange={event => { setPaper(event.target.value as typeof paper); resetSheet() }}><option value="4x6">4 × 6 inch photo paper</option><option value="a4">A4 paper</option></select></label>
          <label>Photo size<select value={photo} onChange={event => { setPhoto(event.target.value as typeof photo); resetSheet() }}><option value="35x45">35 × 45 mm</option><option value="2x2">2 × 2 inch</option></select></label>
          <label>Number of copies<input type="number" min="1" max="40" value={copies} onChange={event => { setCopies(Math.max(1, Math.min(40, Number(event.target.value) || 1))); resetSheet() }}/></label>
          <label>Gap (mm)<input type="number" min="0" max="10" value={gapMm} onChange={event => { setGapMm(Math.max(0, Math.min(10, Number(event.target.value) || 0))); resetSheet() }}/></label>
        </div>
        <button className="primary-button pdf-submit" type="button" disabled={busy} onClick={() => void makeSheet()}>{busy ? 'Creating sheet…' : 'Create print sheet'} <Printer size={15}/></button>
      </>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {result && resultUrl && <div className="image-result"><div className="image-result-heading"><strong>Print sheet</strong><span>{fmt(result.size)} · JPEG · 300-DPI-sized pixels (DPI metadata not embedded)</span></div><img className="sheet-result-preview" src={resultUrl} alt="Passport photo print sheet preview"/><p>When printing, select the matching paper size and choose 100% / Actual size. Disable “Fit to page” to preserve dimensions.</p><button className="secondary-button" type="button" onClick={() => downloadBlob(result, 'keeptoolkit-passport-photo-sheet-' + paper + '.jpg')}><ArrowDownToLine size={15}/> Download print sheet</button></div>}
    </section>
    <p className="privacy-note">The sheet is generated locally in your browser. Its pixel dimensions are calculated for 300 DPI, but the JPEG does not embed DPI metadata. The selected photo is centre-cropped to the chosen print ratio; check the framing and your application’s exact photo requirements before printing or submitting. Printer scaling and physical output can vary by device.</p>
  </ToolLayout>
}


type PhotoPreset = '35x45' | '2x2' | '30x40'
const photoPresetDetails: Record<PhotoPreset, { label: string; width: number; height: number }> = {
  '35x45': { label: '35 × 45 mm (ID / passport style)', width: 413, height: 531 },
  '2x2': { label: '2 × 2 inch (US-style)', width: 600, height: 600 },
  '30x40': { label: '30 × 40 mm', width: 354, height: 472 },
}
export function PassportPhotoStudio() {
  const { file, url, error, setError, choose, clear } = useLocalImage()
  const [preset, setPreset] = useState<PhotoPreset>('35x45')
  const [copies, setCopies] = useState(1)
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<Blob | null>(null)
  const [resultUrl, setResultUrl] = useState('')
  const [outputDimensions, setOutputDimensions] = useState('')
  useEffect(() => () => { if (resultUrl) URL.revokeObjectURL(resultUrl) }, [resultUrl])
  const reset = () => { if (resultUrl) URL.revokeObjectURL(resultUrl); setResultUrl(''); setResult(null); setOutputDimensions('') }
  const generate = async () => {
    if (!file) return
    setBusy(true); setError(''); reset()
    let bitmap: ImageBitmap | undefined
    try {
      bitmap = await createImageBitmap(file)
      if (bitmap.width * bitmap.height > MAX_PIXELS) throw new Error('The source image exceeds the 25-million-pixel limit.')
      const details = photoPresetDetails[preset]
      const width = details.width, height = details.height
      const sheetColumns = Math.min(copies, 5)
      const sheetRows = Math.ceil(copies / sheetColumns)
      const gap = 24
      const margin = 24
      const canvas = document.createElement('canvas')
      canvas.width = margin * 2 + sheetColumns * width + (sheetColumns - 1) * gap
      canvas.height = margin * 2 + sheetRows * height + (sheetRows - 1) * gap
      if (canvas.width * canvas.height > MAX_PIXELS) throw new Error('The requested print sheet is too large. Reduce the number of copies.')
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas processing is unavailable.')
      context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height)
      const targetRatio = width / height
      const sourceRatio = bitmap.width / bitmap.height
      let sx = 0, sy = 0, sw = bitmap.width, sh = bitmap.height
      if (sourceRatio > targetRatio) { sw = bitmap.height * targetRatio; sx = (bitmap.width - sw) / 2 }
      else { sh = bitmap.width / targetRatio; sy = (bitmap.height - sh) / 2 }
      for (let index = 0; index < copies; index++) {
        const col = index % sheetColumns, row = Math.floor(index / sheetColumns)
        const x = margin + col * (width + gap), y = margin + row * (height + gap)
        context.drawImage(bitmap, sx, sy, sw, sh, x, y, width, height)
        context.strokeStyle = '#d0d0d0'; context.lineWidth = 1; context.strokeRect(x, y, width, height)
      }
      const blob = await encode(canvas, format)
      setResult(blob); setResultUrl(URL.createObjectURL(blob))
      setOutputDimensions(`${canvas.width} × ${canvas.height} px · individual photo ${width} × ${height} px · 300-DPI-sized pixels`)
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not prepare this photo sheet.') }
    finally { bitmap?.close(); setBusy(false) }
  }
  return <ToolLayout title="Passport Photo Studio" description="Prepare standard ID photo crops and multi-copy print sheets with fixed 300-DPI-sized pixel dimensions.">
    <section className="tool-panel image-tool-panel">
      {uploadLabel(next => { choose(next); reset() })}
      {file && <>
        <div className="image-tool-file"><div><strong>{file.name}</strong><span>{fmt(file.size)} · Source image remains unchanged</span></div><button className="text-button" type="button" onClick={() => { clear(); reset() }}>Remove</button></div>
        <label className="format-select">Photo dimensions<select value={preset} onChange={event => { setPreset(event.target.value as PhotoPreset); reset() }}>{Object.entries(photoPresetDetails).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select></label>
        <label className="format-select">Number of copies<select value={copies} onChange={event => { setCopies(Number(event.target.value)); reset() }}>{Array.from({ length: 20 }, (_, index) => index + 1).map(value => <option key={value} value={value}>{value} {value === 1 ? 'copy' : 'copies'}</option>)}</select></label>
        <label className="format-select">Output format<select value={format} onChange={event => { setFormat(event.target.value as typeof format); reset() }}><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label>
        <button className="primary-button pdf-submit" type="button" disabled={busy} onClick={() => void generate()}>{busy ? 'Preparing photos…' : 'Prepare photo sheet'} <Printer size={15}/></button>
      </>}
      {error && <p className="tool-error" role="alert">{error}</p>}
      {result && resultUrl && <div className="image-result"><div className="image-result-heading"><strong>Print sheet ready</strong><span>{fmt(result.size)}</span></div><img className="crop-result-preview" src={resultUrl} alt="Passport photo print sheet preview"/><p className="privacy-note">{outputDimensions}</p><button className="secondary-button" type="button" onClick={() => downloadBlob(result, `passport-photo-sheet-${preset}-${copies}-copies.${format === 'image/jpeg' ? 'jpg' : 'png'}`)}><ArrowDownToLine size={15}/> Download print sheet</button></div>}
    </section>
    <p className="privacy-note">Photos are cropped centrally to the selected aspect ratio. This tool does not verify face position, background colour, biometric requirements or any specific authority's current rules. Pixel dimensions are calculated for 300-DPI-sized output; JPEG/PNG files do not necessarily embed print-DPI metadata. Confirm the current application instructions before submission or printing.</p>
  </ToolLayout>
}
