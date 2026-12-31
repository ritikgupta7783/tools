import { Analytics } from '@vercel/analytics/react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Route, Routes } from 'react-router'
import { Search, X, FileText, Image, Type, Code2, Calculator, Clock3, QrCode, Clapperboard, ShieldCheck, Command } from 'lucide-react'
import { catalogue, type Tool, type ToolCategory } from './catalogue'
import { ToolLayout } from './tools/ToolPages'
const JsonFormatter = lazy(() => import('./tools/ToolPages').then(module => ({ default: module.JsonFormatter })))
const PomodoroTimer = lazy(() => import('./tools/ToolPages').then(module => ({ default: module.PomodoroTimer })))
const TextCaseConverter = lazy(() => import('./tools/ToolPages').then(module => ({ default: module.TextCaseConverter })))
const WordCounter = lazy(() => import('./tools/ToolPages').then(module => ({ default: module.WordCounter })))
const QrCodeGenerator = lazy(() => import('./tools/UtilityTools').then(module => ({ default: module.QrCodeGenerator })))
const PasswordGenerator = lazy(() => import('./tools/UtilityTools').then(module => ({ default: module.PasswordGenerator })))
const Base64Tool = lazy(() => import('./tools/UtilityTools').then(module => ({ default: module.Base64Tool })))
const UrlEncoderDecoder = lazy(() => import('./tools/UtilityTools').then(module => ({ default: module.UrlEncoderDecoder })))
const UuidGenerator = lazy(() => import('./tools/UtilityTools').then(module => ({ default: module.UuidGenerator })))
const AgeCalculator = lazy(() => import('./tools/CalculatorTools').then(module => ({ default: module.AgeCalculator })))
const GstCalculator = lazy(() => import('./tools/CalculatorTools').then(module => ({ default: module.GstCalculator })))
const MeetingTimeCalculator = lazy(() => import('./tools/CalculatorTools').then(module => ({ default: module.MeetingTimeCalculator })))
const OfferComparison = lazy(() => import('./tools/CalculatorTools').then(module => ({ default: module.OfferComparison })))
const PercentageCalculator = lazy(() => import('./tools/CalculatorTools').then(module => ({ default: module.PercentageCalculator })))
const SalaryCalculator = lazy(() => import('./tools/CalculatorTools').then(module => ({ default: module.SalaryCalculator })))
const UnitConverter = lazy(() => import('./tools/CalculatorTools').then(module => ({ default: module.UnitConverter })))
const MergePdf = lazy(() => import('./tools/PdfTools').then(module => ({ default: module.MergePdf })))
const PdfToJpg = lazy(() => import('./tools/PdfTools').then(module => ({ default: module.PdfToJpg })))
const ReorderPdf = lazy(() => import('./tools/PdfTools').then(module => ({ default: module.ReorderPdf })))
const DeletePdfPages = lazy(() => import('./tools/PdfTools').then(module => ({ default: module.DeletePdfPages })))
const AddPdfPageNumbers = lazy(() => import('./tools/PdfTools').then(module => ({ default: module.AddPdfPageNumbers })))
const PdfMetadataTool = lazy(() => import('./tools/PdfTools').then(module => ({ default: module.PdfMetadataTool })))
const CompressPdf = lazy(() => import('./tools/PdfTools').then(module => ({ default: module.CompressPdf })))
const RotatePdf = lazy(() => import('./tools/PdfTools').then(module => ({ default: module.RotatePdf })))
const SplitPdf = lazy(() => import('./tools/PdfTools').then(module => ({ default: module.SplitPdf })))
const ImageToPdf = lazy(() => import('./tools/ImageToPdf').then(module => ({ default: module.ImageToPdf })))
const ImageCompressor = lazy(() => import('./tools/ImageTools').then(module => ({ default: module.ImageCompressor })))
const ImageResizer = lazy(() => import('./tools/ImageTools').then(module => ({ default: module.ImageResizer })))
const DocumentPreparation = lazy(() => import('./tools/DocumentPreparation').then(module => ({ default: module.DocumentPreparation })))
const SignatureThumbStudio = lazy(() => import('./tools/DocumentPreparation').then(module => ({ default: module.SignatureThumbStudio })))
const ImageCropper = lazy(() => import('./tools/ImageWorkspace').then(module => ({ default: module.ImageCropper })))
const PassportPhotoSheet = lazy(() => import('./tools/ImageWorkspace').then(module => ({ default: module.PassportPhotoSheet })))
const PassportPhotoStudio = lazy(() => import('./tools/ImageWorkspace').then(module => ({ default: module.PassportPhotoStudio })))
const BulkImageTools = lazy(() => import('./tools/ImageBatchTools').then(module => ({ default: module.BulkImageTools })))
const ImageFormatConverter = lazy(() => import('./tools/ImageBatchTools').then(module => ({ default: module.ImageFormatConverter })))
const ImageMetadataRemover = lazy(() => import('./tools/ImageMetadataRemover').then(module => ({ default: module.ImageMetadataRemover })))
const ImageOcr = lazy(() => import('./tools/ImageOcr').then(module => ({ default: module.ImageOcr })))
const MoreTools = {
  CharacterCounter: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.CharacterCounter }))),
  DuplicateLineRemover: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.DuplicateLineRemover }))),
  TextSorter: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.TextSorter }))),
  SrtToTxt: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.SrtToTxt }))),
  VttToSrt: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.VttToSrt }))),
  JwtDecoder: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.JwtDecoder }))),
  RegexTester: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.RegexTester }))),
  CountdownTimer: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.CountdownTimer }))),
  Stopwatch: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.Stopwatch }))),
  DailyPlanner: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.DailyPlanner }))),
  HabitTracker: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.HabitTracker }))),
  RandomNumberGenerator: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.RandomNumberGenerator }))),
  ColorPicker: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.ColorPicker }))),
  TextToSpeech: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.TextToSpeech }))),
  VideoMetadataViewer: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.VideoMetadataViewer }))),
  VideoCompressor: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.VideoCompressor }))),
  VideoToMp3: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.VideoToMp3 }))),
  CurrencyConverter: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.CurrencyConverter }))),
  ImageFormatShortcut: lazy(() => import('./tools/MoreTools').then(m => ({ default: m.ImageFormatShortcut }))),
}

const WordToPdf = lazy(() => import('./tools/WordPdfTools').then(module => ({ default: module.WordToPdf })))
const PdfToWord = lazy(() => import('./tools/WordPdfTools').then(module => ({ default: module.PdfToWord })))
const PdfOcr = lazy(() => import('./tools/PdfOcr').then(module => ({ default: module.PdfOcr })))
const PdfRedaction = lazy(() => import('./tools/PdfRedaction').then(module => ({ default: module.PdfRedaction })))
const PdfCompare = lazy(() => import('./tools/PdfCompare').then(module => ({ default: module.PdfCompare })))
const QrBatchGenerator = lazy(() => import('./tools/QrBatchGenerator').then(module => ({ default: module.QrBatchGenerator })))
const PdfVisualCompare = lazy(() => import('./tools/PdfVisualCompare').then(module => ({ default: module.PdfVisualCompare })))
const HtmlFormatter = lazy(() => import('./tools/DeveloperTools').then(module => ({ default: module.HtmlFormatter })))
const CssMinifier = lazy(() => import('./tools/DeveloperTools').then(module => ({ default: module.CssMinifier })))
const JavaScriptMinifier = lazy(() => import('./tools/DeveloperTools').then(module => ({ default: module.JavaScriptMinifier })))

const icons = { FileText, Image, Type, Code2, Calculator, Clock3, QrCode, Clapperboard }
const categoryPriority = ['Image Tools', 'PDF & Documents', 'Calculators & Converters', 'Developer Tools', 'Text & Writing', 'Productivity', 'QR & Generators', 'Video & Captions']
const toolPriority = ['document-preparation', 'image-compressor', 'merge-pdf', 'compress-image-20kb', 'image-resizer', 'image-cropper', 'image-to-pdf', 'pdf-to-jpg', 'passport-photo-print-sheet', 'bulk-image-tools']
const searchableCatalogue = catalogue.map(category => ({ ...category, searchableTools: category.tools.map(tool => ({ tool, searchText: [tool.name, tool.description, category.name, ...tool.aliases].join(' ').toLocaleLowerCase() })) }))

const featuredSlugs = new Set(['document-preparation', 'image-compressor', 'merge-pdf', 'compress-image-20kb', 'image-resizer', 'image-cropper'])
const preloadTool = (slug: string) => {
  if (['merge-pdf', 'split-pdf', 'rotate-pdf', 'reorder-pdf', 'pdf-to-jpg'].includes(slug)) void import('./tools/PdfTools')
  else if (slug === 'image-to-pdf') void import('./tools/ImageToPdf')
  else if (['image-compressor', 'compress-image-20kb', 'compress-image-50kb', 'compress-image-100kb', 'image-resizer'].includes(slug)) void import('./tools/ImageTools')
  else if (slug === 'document-preparation') void import('./tools/DocumentPreparation')
  else if (['image-cropper', 'passport-photo-print-sheet'].includes(slug)) void import('./tools/ImageWorkspace')
  else if (['bulk-image-tools', 'image-format-converter'].includes(slug)) void import('./tools/ImageBatchTools')
  else if (slug === 'image-metadata-remover') void import('./tools/ImageMetadataRemover')
  else if (slug === 'image-ocr') void import('./tools/ImageOcr')
  else if (slug === 'pdf-ocr') void import('./tools/PdfOcr')
}
function ToolCard({ tool }: { tool: Tool }) {
  const featured = featuredSlugs.has(tool.slug)
  const content = <><div className="tool-card-copy"><h3 className="tool-name">{tool.name}{featured && <span className="featured-label">Popular</span>}</h3><p className="tool-description">{tool.description}</p></div><span className={`status status-${tool.status}`}>{tool.status === 'restricted' ? 'Restricted' : tool.status === 'available' ? 'Open tool' : 'Coming soon'}</span></>
  return tool.status === 'available' ? <Link className={`tool-card tool-card-link${featured ? ' tool-card-featured' : ''}`} to={`/tools/${tool.slug}`} onMouseEnter={() => preloadTool(tool.slug)} onTouchStart={() => preloadTool(tool.slug)} onFocus={() => preloadTool(tool.slug)}>{content}</Link> : <article className="tool-card">{content}</article>
}
function CategorySection({ category, tools }: { category: ToolCategory; tools: Tool[] }) {
  const Icon = icons[category.icon as keyof typeof icons]
  if (!tools.length) return null
  return <section id={`category-${category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} className="category-section" aria-labelledby={`category-${category.name}`}><div className="category-heading"><div className="category-icon" aria-hidden="true"><Icon size={18} strokeWidth={1.8} /></div><div className="category-title"><h2 id={`category-${category.name}`}>{category.name}</h2><p>{category.description}</p></div><span className="category-count">{tools.length}</span></div><div className="tool-grid">{tools.map(tool => <ToolCard key={tool.slug} tool={tool} />)}</div></section>
}
function CategoryRail({ side, categories }: { side: 'left' | 'right'; categories: ToolCategory[] }) {
  return <nav className={`category-rail category-rail-${side}`} aria-label={side === 'left' ? 'Tool categories, left' : 'Tool categories, right'}>
    <span className="category-rail-label">CATEGORIES</span>
    {categories.map(category => <a key={category.name} href={`#category-${category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} title={category.name}>{category.name}</a>)}
  </nav>
}
function HomePage() {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const visibleCategories = useMemo(() => searchableCatalogue.map(category => ({ category, tools: category.searchableTools.filter(item => !normalizedQuery || item.searchText.includes(normalizedQuery)).map(item => item.tool).sort((a, b) => { const ai = toolPriority.indexOf(a.slug); const bi = toolPriority.indexOf(b.slug); return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi) }) })).filter(item => item.tools.length).sort((a, b) => categoryPriority.indexOf(a.category.name) - categoryPriority.indexOf(b.category.name)), [normalizedQuery])
  const visibleCount = visibleCategories.reduce((total, item) => total + item.tools.length, 0)
  const availableCount = catalogue.reduce((total, category) => total + category.tools.filter(tool => tool.status === 'available').length, 0)
  useEffect(() => {
    const title = 'Free Online Tools for PDF, Images, Text & More | KeepToolkit'
    const description = 'Use free online PDF, image, text and developer tools. Merge PDFs, resize and compress images, format JSON and more. Private browser-based processing with no sign-up.'
    document.title = title
    const setMeta = (selector: string, attribute: 'name' | 'property', key: string, value: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector)
      if (!element) { element = document.createElement('meta'); element.setAttribute(attribute, key); document.head.appendChild(element) }
      element.content = value
    }
    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[property="og:title"]', 'property', 'og:title', title)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary')
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical) }
    const canonicalOrigin = canonical.href ? new URL(canonical.href).origin : window.location.origin
    canonical.href = canonicalOrigin + '/'
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonical.href)
  }, [])
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); inputRef.current?.focus() }
      if (event.key === 'Escape' && query) setQuery('')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [query])
  return <div className="app-shell">
    <header className="topbar"><Link className="brand" to="/" aria-label="KeepToolkit home"><span className="brand-mark" aria-hidden="true">k</span><span>keep<span>toolkit</span></span></Link><div className="topbar-note"><ShieldCheck size={15} aria-hidden="true" /> Private by design</div></header>
    <main><section className="intro" aria-labelledby="page-title"><p className="eyebrow"><span className="eyebrow-dot" /> YOUR EVERYDAY DIGITAL TOOLKIT</p><h1 id="page-title">Useful tools.<br /><span>Simply done.</span></h1><p className="intro-copy">Small tools for everyday tasks. No fuss.</p><div className="search-wrap" role="search"><Search size={19} className="search-icon" aria-hidden="true" /><input ref={inputRef} value={query} onChange={event => setQuery(event.target.value)} placeholder="Search for a tool..." aria-label="Search tools" aria-describedby="search-meta" aria-keyshortcuts="Control+K Meta+K" type="search" autoComplete="off" spellCheck={false} />{query ? <button className="clear-search" type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={17} /></button> : <kbd aria-label="Keyboard shortcut Control K"><Command size={12} aria-hidden="true" /> K</kbd>}</div><p id="search-meta" className="search-meta" aria-live="polite">{query ? <>{visibleCount} {visibleCount === 1 ? 'tool' : 'tools'} found <button type="button" onClick={() => setQuery('')}>Clear</button></> : <>{availableCount} available tools <span>·</span> {catalogue.length} categories</>}</p></section>
    <div className="catalogue-layout">
      {!query && <CategoryRail side="left" categories={catalogue.slice(0, 4)} />}
      <div className="catalogue">{visibleCategories.map(({ category, tools }) => <CategorySection key={category.name} category={category} tools={tools} />)}{visibleCount === 0 && <div className="empty-state"><Search size={22} aria-hidden="true" /><h2>No tools found</h2><p>Try a different search.</p><button type="button" onClick={() => setQuery('')}>Show all tools</button></div>}</div>
      {!query && <CategoryRail side="right" categories={catalogue.slice(4)} />}
    </div></main>
    <footer className="footer"><div className="footer-brand"><span className="brand-mark" aria-hidden="true">k</span><strong>keeptoolkit</strong><span>Useful tools. Less effort.</span></div><nav className="footer-links" aria-label="Popular tools"><Link to="/tools/document-preparation">Document preparation</Link><Link to="/tools/image-compressor">Image compressor</Link><Link to="/tools/merge-pdf">Merge PDF</Link><Link to="/tools/image-to-pdf">Image to PDF</Link><Link to="/tools/word-to-pdf">Word to PDF</Link><Link to="/tools/pdf-to-word">PDF to Word</Link><Link to="/tools/pdf-ocr">PDF OCR</Link><Link to="/tools/qr-code-generator">QR generator</Link><Link to="/tools/qr-batch-generator">Bulk QR generator</Link><Link to="/tools/json-formatter">JSON formatter</Link></nav><div className="footer-bottom"><span>© {new Date().getFullYear()} KeepToolkit</span><span>Made for everyday tasks.</span></div></footer>
  </div>
}
function NotFound() { return <ToolLayout title="Page not found" description="This page does not exist."><p>We couldn't find that page.</p><Link className="primary-button inline-button" to="/">Back to all tools</Link></ToolLayout> }
export default function App() {
  return <><Suspense fallback={<div className="route-loading" role="status">Loading tool…</div>}><Routes><Route path="/" element={<HomePage />} /><Route path="/tools/word-counter" element={<WordCounter />} /><Route path="/tools/document-preparation" element={<DocumentPreparation />} /><Route path="/tools/signature-thumb-studio" element={<SignatureThumbStudio />} /><Route path="/tools/image-to-pdf" element={<ImageToPdf />} /><Route path="/tools/image-compressor" element={<ImageCompressor />} /><Route path="/tools/compress-image-20kb" element={<ImageCompressor targetKb={20} />} /><Route path="/tools/compress-image-50kb" element={<ImageCompressor targetKb={50} />} /><Route path="/tools/compress-image-100kb" element={<ImageCompressor targetKb={100} />} /><Route path="/tools/image-resizer" element={<ImageResizer />} /><Route path="/tools/image-cropper" element={<ImageCropper />} /><Route path="/tools/passport-photo-print-sheet" element={<PassportPhotoSheet />} /><Route path="/tools/passport-photo-studio" element={<PassportPhotoStudio />} /><Route path="/tools/bulk-image-tools" element={<BulkImageTools />} /><Route path="/tools/image-format-converter" element={<ImageFormatConverter />} /><Route path="/tools/image-metadata-remover" element={<ImageMetadataRemover />} /><Route path="/tools/image-ocr" element={<ImageOcr />} />
      <Route path="/tools/character-counter" element={<MoreTools.CharacterCounter />} />
      <Route path="/tools/duplicate-line-remover" element={<MoreTools.DuplicateLineRemover />} />
      <Route path="/tools/text-sorter" element={<MoreTools.TextSorter />} />
      <Route path="/tools/srt-to-txt" element={<MoreTools.SrtToTxt />} />
      <Route path="/tools/vtt-to-srt" element={<MoreTools.VttToSrt />} />
      <Route path="/tools/jwt-decoder" element={<MoreTools.JwtDecoder />} />
      <Route path="/tools/regex-tester" element={<MoreTools.RegexTester />} />
      <Route path="/tools/countdown-timer" element={<MoreTools.CountdownTimer />} />
      <Route path="/tools/stopwatch" element={<MoreTools.Stopwatch />} />
      <Route path="/tools/daily-planner" element={<MoreTools.DailyPlanner />} />
      <Route path="/tools/habit-tracker" element={<MoreTools.HabitTracker />} />
      <Route path="/tools/random-number-generator" element={<MoreTools.RandomNumberGenerator />} />
      <Route path="/tools/color-picker" element={<MoreTools.ColorPicker />} />
      <Route path="/tools/text-to-speech" element={<MoreTools.TextToSpeech />} />
      <Route path="/tools/video-metadata-viewer" element={<MoreTools.VideoMetadataViewer />} />
      <Route path="/tools/video-compressor" element={<MoreTools.VideoCompressor />} />
      <Route path="/tools/video-to-mp3" element={<MoreTools.VideoToMp3 />} />
      <Route path="/tools/currency-converter" element={<MoreTools.CurrencyConverter />} />
      <Route path="/tools/jpg-to-png" element={<MoreTools.ImageFormatShortcut target="png" />} />
      <Route path="/tools/png-to-jpg" element={<MoreTools.ImageFormatShortcut target="jpeg" />} />
      <Route path="/tools/jpg-to-webp" element={<MoreTools.ImageFormatShortcut target="webp" />} /><Route path="/tools/word-to-pdf" element={<WordToPdf />} /><Route path="/tools/pdf-to-word" element={<PdfToWord />} /><Route path="/tools/pdf-ocr" element={<PdfOcr />} /><Route path="/tools/pdf-redaction" element={<PdfRedaction />} /><Route path="/tools/pdf-compare" element={<PdfCompare />} /><Route path="/tools/pdf-visual-compare" element={<PdfVisualCompare />} /><Route path="/tools/merge-pdf" element={<MergePdf />} /><Route path="/tools/split-pdf" element={<SplitPdf />} /><Route path="/tools/rotate-pdf" element={<RotatePdf />} /><Route path="/tools/reorder-pdf" element={<ReorderPdf />} /><Route path="/tools/delete-pdf-pages" element={<DeletePdfPages />} /><Route path="/tools/add-pdf-page-numbers" element={<AddPdfPageNumbers />} /><Route path="/tools/pdf-metadata" element={<PdfMetadataTool />} /><Route path="/tools/compress-pdf" element={<CompressPdf />} /><Route path="/tools/pdf-to-jpg" element={<PdfToJpg />} /><Route path="/tools/json-formatter" element={<JsonFormatter />} /><Route path="/tools/html-formatter" element={<HtmlFormatter />} /><Route path="/tools/css-minifier" element={<CssMinifier />} /><Route path="/tools/javascript-minifier" element={<JavaScriptMinifier />} /><Route path="/tools/text-case-converter" element={<TextCaseConverter />} /><Route path="/tools/pomodoro-timer" element={<PomodoroTimer />} /><Route path="/tools/gst-calculator" element={<GstCalculator />} /><Route path="/tools/percentage-calculator" element={<PercentageCalculator />} /><Route path="/tools/age-calculator" element={<AgeCalculator />} /><Route path="/tools/unit-converter" element={<UnitConverter />} /><Route path="/tools/salary-calculator" element={<SalaryCalculator />} /><Route path="/tools/offer-comparison" element={<OfferComparison />} /><Route path="/tools/meeting-time-calculator" element={<MeetingTimeCalculator />} /><Route path="/tools/qr-code-generator" element={<QrCodeGenerator />} /><Route path="/tools/qr-batch-generator" element={<QrBatchGenerator />} /><Route path="/tools/password-generator" element={<PasswordGenerator />} /><Route path="/tools/base64" element={<Base64Tool />} /><Route path="/tools/url-encoder-decoder" element={<UrlEncoderDecoder />} /><Route path="/tools/uuid-generator" element={<UuidGenerator />} /><Route path="*" element={<NotFound />} /></Routes></Suspense><Analytics /></>
}
