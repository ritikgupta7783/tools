import { useEffect, useRef, useState } from 'react'
import JSZip from 'jszip'
import { Archive, ArrowDownToLine, ImagePlus, Trash2 } from 'lucide-react'
import { ToolLayout } from './ToolPages'
import { downloadBlob, safeFilename } from './pdfUtils'

type AssetKind = 'photo' | 'signature' | 'thumb' | 'document'
type OutputFormat = 'image/jpeg' | 'image/png'
type ApplicationPreset = {
  id: string
  name: string
  cycle: string
  kind: AssetKind
  minKb: number
  maxKb: number
  width?: number
  height?: number
  format: OutputFormat
  sourceName: string
  sourceUrl: string
  note: string
  checkedOn: string
}
const applicationPresets: ApplicationPreset[] = [
  { id: 'ssc-je-2026-signature', name: 'SSC Junior Engineer 2026 — Signature', cycle: '2026', kind: 'signature', minKb: 10, maxKb: 20, width: 709, height: 236, format: 'image/jpeg', sourceName: 'SSC JE 2026 official notice, Annexure IV-A', sourceUrl: 'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/JE_HINDI_15092026.pdf', note: 'The notice specifies about 6 × 2 cm at 300 DPI. Pixel dimensions shown here are an approximate conversion, not a separately stated portal pixel rule.', checkedOn: '30 Dec 2026' },
  { id: 'ugc-net-june-2025-photo', name: 'UGC-NET June 2025 — Photograph', cycle: 'June 2025', kind: 'photo', minKb: 10, maxKb: 200, format: 'image/jpeg', sourceName: 'UGC-NET June 2025 Information Bulletin', sourceUrl: 'https://ugcnet.nta.ac.in/images/information-bulletin-for-ugc-net-june-2025-16042025.pdf', note: 'JPG, colour or black-and-white; bulletin specifies visible face and white background. No pixel dimensions are specified in this preset.', checkedOn: '30 Dec 2026' },
  { id: 'ugc-net-june-2025-signature', name: 'UGC-NET June 2025 — Signature', cycle: 'June 2025', kind: 'signature', minKb: 4, maxKb: 30, format: 'image/jpeg', sourceName: 'UGC-NET June 2025 Information Bulletin', sourceUrl: 'https://ugcnet.nta.ac.in/images/information-bulletin-for-ugc-net-june-2025-16042025.pdf', note: 'JPG, clearly legible. No pixel dimensions are specified in this preset.', checkedOn: '30 Dec 2026' },
  { id: 'nssnet-2025-photo', name: 'NSSNET 2025 — Photograph', cycle: '2025', kind: 'photo', minKb: 10, maxKb: 100, format: 'image/jpeg', sourceName: 'NSSNET 2025 Information Bulletin', sourceUrl: 'https://exams.nta.ac.in/NSSNET/images/information-bulletin-2025.pdf', note: 'JPG. No pixel dimensions are specified in this preset.', checkedOn: '30 Dec 2026' },
  { id: 'nssnet-2025-signature', name: 'NSSNET 2025 — Signature', cycle: '2025', kind: 'signature', minKb: 4, maxKb: 100, format: 'image/jpeg', sourceName: 'NSSNET 2025 Information Bulletin', sourceUrl: 'https://exams.nta.ac.in/NSSNET/images/information-bulletin-2025.pdf', note: 'JPG. No pixel dimensions are specified in this preset.', checkedOn: '30 Dec 2026' },
  { id: 'nssnet-2025-thumb', name: 'NSSNET 2025 — Thumb impression', cycle: '2025', kind: 'thumb', minKb: 3, maxKb: 30, format: 'image/jpeg', sourceName: 'NSSNET 2025 Information Bulletin', sourceUrl: 'https://exams.nta.ac.in/NSSNET/images/information-bulletin-2025.pdf', note: 'JPG. No pixel dimensions are specified in this preset.', checkedOn: '30 Dec 2026' },
]
type Asset = {
  id: string
  file: File
  previewUrl: string
  kind: AssetKind
  width: number
  height: number
  minKb: number
  maxKb: number
  format: OutputFormat
  presetId?: string
  cleanBackground: boolean
  backgroundThreshold: number
  result?: Blob
  resultUrl?: string
  reachedTarget?: boolean
  error?: string
}
const MAX_FILES = 10
const MAX_FILE_BYTES = 25 * 1024 * 1024
const MAX_DIMENSION = 12000
const MAX_PIXELS = 25_000_000
const kindLabels: Record<AssetKind, string> = {
  photo: 'Photograph',
  signature: 'Signature',
  thumb: 'Thumb impression',
  document: 'Document image',
}
const formatBytes = (bytes: number) => bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`
const extensionFor = (format: OutputFormat) => format === 'image/jpeg' ? 'jpg' : 'png'

async function encodeCanvas(canvas: HTMLCanvasElement, format: OutputFormat, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('The browser could not export this image.')), format, quality)
  })
}

export function DocumentPreparation({ initialKind = 'photo', standalone = false }: { initialKind?: AssetKind; standalone?: boolean } = {}) {
  const [assets, setAssets] = useState<Asset[]>([])
  const [kind, setKind] = useState<AssetKind>(initialKind)
  const [selectedPresetId, setSelectedPresetId] = useState('')
  const selectedPreset = applicationPresets.find(preset => preset.id === selectedPresetId)
  const [busy, setBusy] = useState(false)
  const [zipBusy, setZipBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const urls = useRef(new Set<string>())
  useEffect(() => () => { urls.current.forEach(url => URL.revokeObjectURL(url)) }, [])

  const addFiles = async (files: FileList | File[]) => {
    setError(''); setMessage('')
    const selected = Array.from(files)
    if (assets.length + selected.length > MAX_FILES) { setError(`Add up to ${MAX_FILES} images per workspace.`); return }
    setBusy(true)
    const added: Asset[] = []
    try {
      for (const file of selected) {
        if (!(file.type.startsWith('image/') || /\.(jpe?g|png|webp)$/iu.test(file.name))) throw new Error(`${file.name}: choose a JPG, PNG or WebP image.`)
        if (file.size > MAX_FILE_BYTES) throw new Error(`${file.name}: files must be 25 MB or smaller.`)
        const bitmap = await createImageBitmap(file)
        if (bitmap.width > MAX_DIMENSION || bitmap.height > MAX_DIMENSION || bitmap.width * bitmap.height > MAX_PIXELS) { bitmap.close(); throw new Error(`${file.name}: image dimensions exceed the supported pixel limit.`) }
        const previewUrl = URL.createObjectURL(file)
        urls.current.add(previewUrl)
        const preset = selectedPreset?.kind === kind ? selectedPreset : undefined
        added.push({
          id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
          file, previewUrl, kind, width: bitmap.width, height: bitmap.height,
          minKb: preset?.minKb ?? 0, maxKb: preset?.maxKb ?? 100, format: preset?.format ?? 'image/jpeg',
          presetId: preset?.id, cleanBackground: false, backgroundThreshold: 18,
        })
        bitmap.close()
      }
      setAssets(current => [...current, ...added])
    } catch (err) {
      added.forEach(asset => { URL.revokeObjectURL(asset.previewUrl); urls.current.delete(asset.previewUrl) })
      setError(err instanceof Error ? err.message : 'Could not read the selected image files.')
    } finally { setBusy(false) }
  }


  const updateAsset = (id: string, patch: Partial<Asset>) => {
    const existing = assets.find(asset => asset.id === id)
    if (existing?.resultUrl) { URL.revokeObjectURL(existing.resultUrl); urls.current.delete(existing.resultUrl) }
    setAssets(current => current.map(asset => asset.id === id
      ? { ...asset, presetId: undefined, result: undefined, resultUrl: undefined, reachedTarget: undefined, error: undefined, ...patch }
      : asset))
  }
  const applyPreset = () => {
    if (!selectedPreset) return
    setKind(selectedPreset.kind)
    assets.filter(asset => asset.kind === selectedPreset.kind && asset.resultUrl).forEach(asset => {
      URL.revokeObjectURL(asset.resultUrl as string)
      urls.current.delete(asset.resultUrl as string)
    })
    setAssets(current => current.map(asset => asset.kind === selectedPreset.kind
      ? { ...asset, minKb: selectedPreset.minKb, maxKb: selectedPreset.maxKb, width: selectedPreset.width ?? asset.width, height: selectedPreset.height ?? asset.height, format: selectedPreset.format, cleanBackground: false, presetId: selectedPreset.id, result: undefined, resultUrl: undefined, reachedTarget: undefined, error: undefined }
      : asset))
    setMessage(`Applied ${selectedPreset.name} to all ${kindLabels[selectedPreset.kind].toLowerCase()} images in the workspace.`)
    setError('')
  }
  const removeAsset = (asset: Asset) => {
    URL.revokeObjectURL(asset.previewUrl); urls.current.delete(asset.previewUrl)
    if (asset.resultUrl) { URL.revokeObjectURL(asset.resultUrl); urls.current.delete(asset.resultUrl) }
    setAssets(current => current.filter(item => item.id !== asset.id))
  }

  const prepareAsset = async (asset: Asset) => {
    const width = Number(asset.width)
    const height = Number(asset.height)
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width > MAX_DIMENSION || height > MAX_DIMENSION) {
      updateAsset(asset.id, { error: 'Enter whole-number dimensions from 1 to 12,000 pixels.' })
      return false
    }
    if (width * height > MAX_PIXELS) {
      updateAsset(asset.id, { error: 'The output image is too large. Keep the total pixel count at or below 25 million.' })
      return false
    }
    if (!Number.isInteger(asset.minKb) || asset.minKb < 0 || asset.minKb > 25000 || !Number.isInteger(asset.maxKb) || asset.maxKb < 0 || asset.maxKb > 25000 || (asset.maxKb > 0 && asset.minKb > asset.maxKb)) {
      updateAsset(asset.id, { error: 'Enter valid whole-number size limits (0 maximum means no upper limit), with minimum no greater than maximum.' })
      return false
    }
    let bitmap: ImageBitmap | undefined
    try {
      bitmap = await createImageBitmap(asset.file)
      const canvas = document.createElement('canvas')
      canvas.width = width; canvas.height = height
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas processing is unavailable in this browser.')
      const cleanSignature = asset.kind === 'signature' && asset.cleanBackground
      const outputFormat: OutputFormat = cleanSignature ? 'image/png' : asset.format
      if (outputFormat === 'image/jpeg') { context.fillStyle = '#fff'; context.fillRect(0, 0, width, height) }
      context.drawImage(bitmap, 0, 0, width, height)
      if (cleanSignature) {
        const image = context.getImageData(0, 0, width, height)
        const pixels = image.data
        const threshold = asset.backgroundThreshold
        for (let index = 0; index < pixels.length; index += 4) {
          const red = pixels[index], green = pixels[index + 1], blue = pixels[index + 2]
          const darkness = 255 - Math.min(red, green, blue)
          const alpha = Math.max(0, Math.min(255, Math.round(((darkness - threshold) / (255 - threshold)) * 255)))
          const opacity = alpha / 255
          pixels[index] = opacity ? Math.max(0, Math.min(255, Math.round((red - (255 - alpha)) / opacity))) : 0
          pixels[index + 1] = opacity ? Math.max(0, Math.min(255, Math.round((green - (255 - alpha)) / opacity))) : 0
          pixels[index + 2] = opacity ? Math.max(0, Math.min(255, Math.round((blue - (255 - alpha)) / opacity))) : 0
          pixels[index + 3] = alpha
        }
        context.putImageData(image, 0, 0)
      }
      let quality = 0.92
      let blob = await encodeCanvas(canvas, outputFormat, quality)
      const limit = asset.maxKb * 1024
      if (asset.maxKb > 0 && outputFormat === 'image/jpeg') {
        for (let attempt = 0; attempt < 10 && blob.size > limit && quality > 0.25; attempt++) {
          quality = Math.max(0.25, quality - 0.08)
          blob = await encodeCanvas(canvas, outputFormat, quality)
        }
      }
      // If quality reduction is insufficient (or the output is PNG), reduce pixel dimensions proportionally.
      // Never upscale during this pass, and stop before dimensions become impractically small.
      let outputWidth = width
      let outputHeight = height
      for (let attempt = 0; asset.maxKb > 0 && blob.size > limit && attempt < 14; attempt++) {
        const scale = Math.max(0.55, Math.min(0.9, Math.sqrt(limit / blob.size) * 0.92))
        outputWidth = Math.max(1, Math.floor(outputWidth * scale))
        outputHeight = Math.max(1, Math.floor(outputHeight * scale))
        canvas.width = outputWidth
        canvas.height = outputHeight
        const resizedContext = canvas.getContext('2d')
        if (!resizedContext) throw new Error('Canvas processing is unavailable while reducing file size.')
        if (outputFormat === 'image/jpeg') { resizedContext.fillStyle = '#fff'; resizedContext.fillRect(0, 0, outputWidth, outputHeight) }
        resizedContext.drawImage(bitmap, 0, 0, outputWidth, outputHeight)
        if (cleanSignature) {
          const resizedPixels = resizedContext.getImageData(0, 0, outputWidth, outputHeight)
          for (let index = 0; index < resizedPixels.data.length; index += 4) {
            const red = resizedPixels.data[index], green = resizedPixels.data[index + 1], blue = resizedPixels.data[index + 2]
            const darkness = 255 - Math.min(red, green, blue)
            const alpha = Math.max(0, Math.min(255, Math.round(((darkness - asset.backgroundThreshold) / (255 - asset.backgroundThreshold)) * 255)))
            const opacity = alpha / 255
            resizedPixels.data[index] = opacity ? Math.max(0, Math.min(255, Math.round((red - (255 - alpha)) / opacity))) : 0
            resizedPixels.data[index + 1] = opacity ? Math.max(0, Math.min(255, Math.round((green - (255 - alpha)) / opacity))) : 0
            resizedPixels.data[index + 2] = opacity ? Math.max(0, Math.min(255, Math.round((blue - (255 - alpha)) / opacity))) : 0
            resizedPixels.data[index + 3] = alpha
          }
          resizedContext.putImageData(resizedPixels, 0, 0)
        }
        blob = await encodeCanvas(canvas, outputFormat, quality)
      }
      const reachedTarget = (asset.maxKb === 0 || blob.size <= limit) && (asset.minKb === 0 || blob.size >= asset.minKb * 1024)
      const resultUrl = URL.createObjectURL(blob)
      urls.current.add(resultUrl)
      setAssets(current => current.map(item => {
        if (item.id !== asset.id) return item
        if (item.resultUrl) { URL.revokeObjectURL(item.resultUrl); urls.current.delete(item.resultUrl) }
        return { ...item, width: outputWidth, height: outputHeight, format: outputFormat, result: blob, resultUrl, reachedTarget, error: undefined }
      }))
      return reachedTarget
    } catch (err) {
      updateAsset(asset.id, { error: err instanceof Error ? err.message : 'Could not prepare this image.' })
      return false
    } finally { bitmap?.close() }
  }

  const prepareAll = async () => {
    setBusy(true); setError(''); setMessage('')
    let succeeded = 0
    for (const asset of assets) {
      const reached = await prepareAsset(asset)
      if (reached) succeeded++
    }
    setMessage(`Prepared ${assets.length} image(s). ${succeeded} met the requested file-size limits.`)
    setBusy(false)
  }

  const downloadZip = async () => {
    const ready = assets.filter(asset => asset.result)
    if (!ready.length) return
    setZipBusy(true); setError('')
    try {
      const zip = new JSZip()
      ready.forEach((asset, index) => {
        const filename = `${index + 1}-${safeFilename(asset.file.name)}-${asset.kind}-${asset.width}x${asset.height}.${extensionFor(asset.format)}`
        zip.file(filename, asset.result as Blob)
      })
      const archive = await zip.generateAsync({ type: 'blob' })
      downloadBlob(archive, 'keeptoolkit-prepared-documents.zip')
      setMessage(`Downloaded ${ready.length} prepared file(s) in one ZIP archive.`)
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not create the ZIP archive.') }
    finally { setZipBusy(false) }
  }

  return <ToolLayout title={standalone ? "Signature & Thumb Impression Studio" : "Document Preparation Workspace"} description={standalone ? "Resize signatures and thumb impressions, meet custom file-size limits and clean light paper backgrounds into transparent PNGs." : "Prepare application photos, signatures and thumb impressions with exam-specific file-size presets, custom dimensions and transparent signature background cleaning."}>
    <section className="tool-panel prep-panel">
      <div className="prep-intro"><strong>Application presets and custom requirements</strong><span>Presets are tied to a named exam cycle and official notice. Always reopen the linked notice and portal before submitting; requirements can change between cycles.</span></div>
      <label className="format-select">Verified application preset<select value={selectedPresetId} onChange={event => { setSelectedPresetId(event.target.value); const preset = applicationPresets.find(item => item.id === event.target.value); if (preset) setKind(preset.kind) }}><option value="">Custom requirements</option>{applicationPresets.map(preset => <option key={preset.id} value={preset.id}>{preset.name}</option>)}</select></label>
      {!selectedPreset && <div className="preset-source"><strong>UPSC applications: check the live portal</strong><span>UPSC directs candidates to the current upload instructions on its application homepage. Its FAQ warns that deviations from those instructions can prevent uploads, so KeepToolkit does not guess a fixed photo/signature size preset.</span><span>Official portal: <a href="https://upsconline.nic.in/" target="_blank" rel="noreferrer">UPSC Online Applications</a> · <a href="https://upsconline.nic.in/caf/assets/PDF/Faq.pdf" target="_blank" rel="noreferrer">UPSC Examination FAQ</a> · Checked 30 Dec 2026</span></div>}
      {selectedPreset && <div className="preset-source"><strong>{selectedPreset.minKb}–{selectedPreset.maxKb} KB · {selectedPreset.format === 'image/jpeg' ? 'JPG' : 'PNG'}{selectedPreset.width && selectedPreset.height ? ` · approx. ${selectedPreset.width} × ${selectedPreset.height} px` : ''}</strong><span>{selectedPreset.note}</span><span>Source: <a href={selectedPreset.sourceUrl} target="_blank" rel="noreferrer">{selectedPreset.sourceName}</a> · Checked {selectedPreset.checkedOn}</span><button type="button" className="secondary-button" onClick={applyPreset}>Apply to matching images</button></div>}
      <label className="format-select prep-kind">Asset type<select value={kind} onChange={event => { setKind(event.target.value as AssetKind); setSelectedPresetId('') }}><option value="photo">Photograph</option><option value="signature">Signature</option><option value="thumb">Thumb impression</option><option value="document">Document image</option></select></label>
      <label className={`pdf-dropzone image-upload ${busy ? 'is-busy' : ''}`}>
        <ImagePlus size={24} strokeWidth={1.5}/><strong>{busy ? 'Preparing workspace…' : 'Add document images'}</strong><span>JPG, PNG or WebP · up to 25 MB each · maximum {MAX_FILES} files</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={event => { if (event.target.files?.length) void addFiles(event.target.files); event.currentTarget.value = '' }}/>
      </label>
      {assets.length > 0 && <div className="prep-toolbar"><strong>{assets.length} image(s) in workspace</strong><div><button className="text-button" type="button" disabled={busy} onClick={() => { assets.forEach(removeAsset); setMessage(''); setError('') }}>Clear all</button><button className="primary-button" type="button" disabled={busy} onClick={() => void prepareAll()}>{busy ? 'Preparing…' : 'Prepare all images'}</button></div></div>}
      <div className="prep-grid">{assets.map(asset => <article className="prep-card" key={asset.id}>
        <div className="prep-card-heading"><span>{kindLabels[asset.kind]}{asset.presetId ? ' · preset applied' : ' · custom settings'}</span><button type="button" className="pdf-remove" aria-label={`Remove ${asset.file.name}`} onClick={() => removeAsset(asset)}><Trash2 size={15}/></button></div>
        <div className="prep-original"><img src={asset.previewUrl} alt={`Original ${kindLabels[asset.kind]}: ${asset.file.name}`}/><div><strong title={asset.file.name}>{asset.file.name}</strong><span>{formatBytes(asset.file.size)} · {asset.width} × {asset.height} px</span></div></div>
        <label className="format-select">Asset type<select value={asset.kind} onChange={event => updateAsset(asset.id, { kind: event.target.value as AssetKind })}><option value="photo">Photograph</option><option value="signature">Signature</option><option value="thumb">Thumb impression</option><option value="document">Document image</option></select></label>
        <div className="prep-dimensions"><label>Width (px)<input type="number" min="1" max={MAX_DIMENSION} value={asset.width} onChange={event => updateAsset(asset.id, { width: Number(event.target.value) })}/></label><label>Height (px)<input type="number" min="1" max={MAX_DIMENSION} value={asset.height} onChange={event => updateAsset(asset.id, { height: Number(event.target.value) })}/></label></div>
        <div className="prep-dimensions"><label>Minimum size (KB)<input type="number" min="0" max="25000" value={asset.minKb} onChange={event => updateAsset(asset.id, { minKb: Number(event.target.value), presetId: undefined })}/></label><label>Maximum size (KB, 0 = no limit)<input type="number" min="0" max="25000" value={asset.maxKb} onChange={event => updateAsset(asset.id, { maxKb: Number(event.target.value), presetId: undefined })}/></label></div>
        <div className="prep-dimensions"><label>Format<select value={asset.format} onChange={event => updateAsset(asset.id, { format: event.target.value as OutputFormat })}><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label></div>
        {asset.kind === 'signature' && <div className="signature-cleaner"><label className="signature-toggle"><input type="checkbox" checked={asset.cleanBackground} onChange={event => updateAsset(asset.id, { cleanBackground: event.target.checked, format: event.target.checked ? 'image/png' : asset.format })}/> Remove light paper background and export transparent PNG</label>{asset.cleanBackground && <label className="signature-threshold">Background cleanup strength <input type="range" min="0" max="80" value={asset.backgroundThreshold} onChange={event => updateAsset(asset.id, { backgroundThreshold: Number(event.target.value) })}/><span>{asset.backgroundThreshold} / 80 · Higher values remove more light/grey background. Transparent PNG is required for this option.</span></label>}</div>}
        <button className="secondary-button prep-single" type="button" disabled={busy} onClick={() => void prepareAsset(asset)}>Prepare this image</button>
        {asset.error && <p className="tool-error" role="alert">{asset.error}</p>}
        {asset.result && asset.resultUrl && <div className="prep-result"><img src={asset.resultUrl} alt={`Prepared ${kindLabels[asset.kind]} preview`}/><div><strong>{formatBytes(asset.result.size)} · {asset.width} × {asset.height}px</strong><span>{asset.reachedTarget ? 'File-size range met' : asset.minKb > 0 && asset.result.size < asset.minKb * 1024 ? `Below minimum ${asset.minKb} KB` : 'File-size range not met'}</span><button className="secondary-button" type="button" onClick={() => downloadBlob(asset.result as Blob, `${safeFilename(asset.file.name)}-${asset.kind}-${asset.width}x${asset.height}.${extensionFor(asset.format)}`)}><ArrowDownToLine size={14}/> Download</button></div></div>}
      </article>)}</div>
      {error && <p className="tool-error" role="alert">{error}</p>}
      {message && <p className="tool-success" role="status">{message}</p>}
      {assets.some(asset => asset.result) && <button className="primary-button prep-zip" type="button" disabled={zipBusy} onClick={() => void downloadZip()}>{zipBusy ? 'Creating ZIP…' : 'Download prepared files as ZIP'} <Archive size={15}/></button>}
    </section>
    <p className="privacy-note">Images are processed locally in your browser. Original files are not changed or uploaded. JPG export flattens transparent areas onto white. Signature cleanup removes light backgrounds and creates a transparent PNG; inspect the result carefully because paper texture, faint ink or shadows can affect the output. Dimensions are kept exactly as entered; resizing may stretch an image if its aspect ratio changes. Presets are guidance based on the linked notice, not a guarantee of portal acceptance.</p>
  </ToolLayout>
}


export function SignatureThumbStudio() {
  return <DocumentPreparation initialKind="signature" standalone />
}
