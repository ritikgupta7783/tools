import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { toolGuides } from '../toolGuides'
import { catalogue } from '../catalogue'
import { ArrowLeft, Copy, RotateCcw, Play, Pause, SkipForward } from 'lucide-react'

type ToolLayoutProps = { title: string; description: string; children: ReactNode }
const buildMetaDescription = (value: string) => {
  const normalized = value.replace(/\\s+/gu, ' ').trim()
  if (normalized.length <= 155) return normalized
  const shortened = normalized.slice(0, 152)
  return `${shortened.slice(0, shortened.lastIndexOf(' '))}…`
}
export function ToolLayout({ title, description, children }: ToolLayoutProps) {
  const location = useLocation()
  const slug = location.pathname.split('/').filter(Boolean).at(-1) ?? ''
  const guide = toolGuides[slug]
  const category = catalogue.find(item => item.tools.some(tool => tool.slug === slug))
  const relatedPriority: Record<string, string[]> = {
    'merge-pdf': ['split-pdf', 'compress-pdf', 'pdf-to-jpg', 'pdf-ocr'],
    'split-pdf': ['merge-pdf', 'delete-pdf-pages', 'reorder-pdf', 'compress-pdf'],
    'compress-pdf': ['merge-pdf', 'pdf-to-jpg', 'pdf-ocr', 'pdf-metadata'],
    'pdf-ocr': ['image-ocr', 'pdf-to-jpg', 'merge-pdf', 'compress-pdf'],
    'pdf-redaction': ['pdf-metadata', 'pdf-compare', 'pdf-visual-compare', 'pdf-ocr'],
    'image-compressor': ['image-resizer', 'compress-image-20kb', 'bulk-image-tools', 'image-format-converter'],
    'image-resizer': ['image-compressor', 'image-cropper', 'passport-photo-studio', 'compress-image-20kb'],
    'image-cropper': ['image-resizer', 'passport-photo-studio', 'image-compressor', 'image-to-pdf'],
    'image-ocr': ['pdf-ocr', 'image-metadata-remover', 'image-format-converter', 'image-compressor'],
    'passport-photo-studio': ['passport-photo-print-sheet', 'image-resizer', 'image-compressor', 'document-preparation'],
    'document-preparation': ['signature-thumb-studio', 'passport-photo-studio', 'image-resizer', 'image-compressor'],
    'json-formatter': ['html-formatter', 'css-minifier', 'javascript-minifier', 'base64'],
    'gst-calculator': ['percentage-calculator', 'salary-calculator', 'offer-comparison', 'age-calculator'],
    'salary-calculator': ['offer-comparison', 'gst-calculator', 'percentage-calculator', 'meeting-time-calculator'],
    'qr-code-generator': ['qr-batch-generator', 'password-generator', 'uuid-generator', 'url-encoder-decoder'],
  }
  const allTools = catalogue.flatMap(item => item.tools)
  const availableBySlug = new Map(allTools.filter(tool => tool.status === 'available').map(tool => [tool.slug, tool]))
  const curatedRelated = (relatedPriority[slug] ?? []).map(item => availableBySlug.get(item)).filter((tool): tool is NonNullable<typeof tool> => Boolean(tool))
  const related = (curatedRelated.length ? curatedRelated : [...(category?.tools ?? []), ...allTools].filter(tool => tool.status === 'available' && tool.slug !== slug).slice(0, 4)).filter(tool => tool.slug !== slug).slice(0, 4)
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [location.pathname])
  useEffect(() => {
    const path = window.location.pathname
    const pageTitle = `${title} | KeepToolkit`
    const pageDescription = buildMetaDescription(`${description} Free browser tool. No sign-up required.`)
    document.title = pageTitle
    const setMeta = (selector: string, attribute: 'name' | 'property', key: string, value: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector)
      if (!element) { element = document.createElement('meta'); element.setAttribute(attribute, key); document.head.appendChild(element) }
      element.content = value
    }
    setMeta('meta[name="description"]', 'name', 'description', pageDescription)
    setMeta('meta[property="og:title"]', 'property', 'og:title', pageTitle)
    setMeta('meta[property="og:description"]', 'property', 'og:description', `${description} Use this free KeepToolkit tool in your browser. No sign-up required.`)
    setMeta('meta[property="og:type"]', 'property', 'og:type', 'website')
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary')
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', `${title} Online — Free, Private Tool | KeepToolkit`)
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', `${description} Use this free KeepToolkit tool in your browser. No sign-up required.`)
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical) }
    const canonicalOrigin = canonical.href ? new URL(canonical.href).origin : window.location.origin
    const canonicalUrl = canonicalOrigin + path
    canonical.href = canonicalUrl
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl)
    const structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: canonicalOrigin + '/' },
          { '@type': 'ListItem', position: 2, name: title, item: canonicalUrl },
        ] },
        {
          '@type': 'SoftwareApplication',
          name: title,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Web',
          description,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
          url: canonicalUrl,
        },
        ...(guide ? [{
          '@type': 'FAQPage',
          mainEntity: guide.faqs.map(faq => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        }] : []),
      ],
    }
    let schema = document.getElementById('tool-structured-data')
    if (!schema) { schema = document.createElement('script'); schema.id = 'tool-structured-data'; schema.setAttribute('type', 'application/ld+json'); document.head.appendChild(schema) }
    schema.textContent = JSON.stringify(structuredData)
  }, [title, description, location.pathname])
  return <div className="tool-page-shell">
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <header className="topbar"><Link className="brand" to="/"><span className="brand-mark">k</span><span>keep<span>toolkit</span></span></Link><Link className="back-link" to="/"><ArrowLeft size={15} /> All tools</Link></header>
    <nav className="breadcrumbs" aria-label="Breadcrumb"><ol><li><Link to="/">Home</Link></li><li aria-current="page">{title}</li></ol></nav>
    <main id="main-content" className="tool-main"><div className="tool-page-heading"><p className="eyebrow">KEEPTOOLKIT TOOL</p><h1>{title}</h1><p>{description}</p></div>{children}{guide && <article className="tool-guide"><h2>About {title}</h2><p>{guide.intro}</p><h2>How to use {title.toLowerCase()}</h2><ol>{guide.steps.map(step => <li key={step}>{step}</li>)}</ol><h2>Tips for better results</h2><ul>{guide.tips.map(tip => <li key={tip}>{tip}</li>)}</ul><h2>Frequently asked questions</h2><div className="tool-faqs">{guide.faqs.map(faq => <section key={faq.question}><h3>{faq.question}</h3><p>{faq.answer}</p></section>)}</div></article>}</main>
    {related.length > 0 && <nav className="related-tools" aria-label="Related tools"><h2>Related tools</h2><div>{related.map(tool => <Link key={tool.slug} to={`/tools/${tool.slug}`}><strong>{tool.name}</strong><span>{tool.description}</span></Link>)}</div><Link className="all-tools-link" to="/">Explore all KeepToolkit tools</Link></nav>}<footer className="tool-page-footer"><Link to="/">KeepToolkit</Link><span>Check each tool's privacy note for its processing details.</span></footer>
  </div>
}
function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  const timeout = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timeout.current), [])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.clearTimeout(timeout.current)
      timeout.current = window.setTimeout(() => setCopied(false), 1600)
    } catch { setCopied(false) }
  }
  return <button className="secondary-button" type="button" onClick={copy} disabled={!value}><Copy size={14} />{copied ? 'Copied' : 'Copy'}</button>
}

export function WordCounter() {
  const [text, setText] = useState('')
  const words = text.trim() ? text.trim().split(/\s+/u).length : 0
  const characters = [...text].length
  const noSpaces = [...text.replace(/\s/gu, '')].length
  const sentences = text.trim() ? (text.match(/[^.!?]+[.!?]+|[^.!?]+$/gu) ?? []).filter(part => part.trim()).length : 0
  const paragraphs = text.trim() ? text.trim().split(/\n\s*\n/u).filter(Boolean).length : 0
  return <ToolLayout title="Word Counter" description="Count words, characters and paragraphs as you type.">
    <section className="tool-panel">
      <div className="panel-toolbar"><span>YOUR TEXT</span><button className="text-button" type="button" onClick={() => setText('')}>Clear text</button></div>
      <textarea className="tool-textarea" value={text} onChange={event => setText(event.target.value)} placeholder="Start typing or paste your text here..." spellCheck />
      <div className="stats-grid">{[['Words',words],['Characters',characters],['Without spaces',noSpaces],['Sentences',sentences],['Paragraphs',paragraphs]].map(([label,value])=><div className="stat" key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
    </section>
    <p className="privacy-note">Your text is counted locally and is not uploaded.</p>
  </ToolLayout>
}

export function JsonFormatter() {
  const [input, setInput] = useState('') 
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [indent, setIndent] = useState('2')
  const format = () => {
    try {
      const parsed: unknown = JSON.parse(input)
      setOutput(JSON.stringify(parsed, null, Number(indent)))
      setError('')
    } catch (err) {
      setOutput('')
      setError(err instanceof Error ? err.message : 'Invalid JSON')
    }
  }
  const minify = () => {
    try { setOutput(JSON.stringify(JSON.parse(input))); setError('') }
    catch (err) { setOutput(''); setError(err instanceof Error ? err.message : 'Invalid JSON') }
  }
  return <ToolLayout title="JSON Formatter" description="Format, minify and validate JSON directly in your browser.">
    <section className="tool-panel">
      <div className="panel-toolbar"><label htmlFor="json-input">INPUT JSON</label><button className="text-button" type="button" onClick={() => {setInput('');setOutput('');setError('')}}>Clear</button></div>
      <textarea id="json-input" className="tool-textarea code-textarea" value={input} onChange={event => {setInput(event.target.value);setError('')}} placeholder={'Paste JSON here...\n\n{"hello":"world"}'} spellCheck={false} />
      <div className="tool-actions"><label className="indent-control">Indent <select value={indent} onChange={event => setIndent(event.target.value)}><option value="2">2 spaces</option><option value="4">4 spaces</option><option value="1">1 space</option></select></label><button className="primary-button" type="button" onClick={format}>Format JSON</button><button className="secondary-button" type="button" onClick={minify}>Minify</button></div>
      {error && <p className="tool-error" role="alert">Invalid JSON: {error}</p>}
      {output && <div className="output-section"><div className="panel-toolbar"><span>OUTPUT</span><CopyButton value={output} /></div><pre className="json-output">{output}</pre></div>}
    </section>
    <p className="privacy-note">Validation and formatting happen locally. Your JSON is not sent to a server.</p>
  </ToolLayout>
}

export function TextCaseConverter() {
  const [input, setInput] = useState('')
  const [mode, setMode] = useState<'upper'|'lower'|'title'|'sentence'>('upper')
  const output = mode === 'upper' ? input.toLocaleUpperCase() : mode === 'lower' ? input.toLocaleLowerCase() : mode === 'title' ? input.toLocaleLowerCase().replace(/(^|\s)\p{L}/gu, match => match.toLocaleUpperCase()) : input.toLocaleLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, match => match.toLocaleUpperCase())
  return <ToolLayout title="Text Case Converter" description="Change text to uppercase, lowercase, title case or sentence case.">
    <section className="tool-panel">
      <div className="panel-toolbar"><span>YOUR TEXT</span><button className="text-button" type="button" onClick={() => setInput('')}>Clear</button></div>
      <textarea className="tool-textarea" value={input} onChange={event => setInput(event.target.value)} placeholder="Type or paste text here..." />
      <div className="case-options">{(['upper','lower','title','sentence'] as const).map(item=><button type="button" key={item} className={mode===item?'case-option active':'case-option'} onClick={()=>setMode(item)}>{({upper:'UPPERCASE',lower:'lowercase',title:'Title Case',sentence:'Sentence case'})[item]}</button>)}</div>
      <div className="output-section"><div className="panel-toolbar"><span>RESULT</span><CopyButton value={output} /></div><div className="case-output">{output || 'Your converted text will appear here.'}</div></div>
    </section>
    <p className="privacy-note">Text conversion runs locally in your browser.</p>
  </ToolLayout>
}

const WORK_MS = 25 * 60 * 1000
const BREAK_MS = 5 * 60 * 1000
function timeLabel(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  return `${String(Math.floor(total/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`
}
export function PomodoroTimer() {
  const [phase, setPhase] = useState<'focus'|'break'>('focus')
  const [remaining, setRemaining] = useState(WORK_MS)
  const [running, setRunning] = useState(false)
  const [completed, setCompleted] = useState(0)
  const deadline = useRef(0)
  const duration = phase === 'focus' ? WORK_MS : BREAK_MS
  useEffect(() => {
    if (!running) return
    deadline.current = performance.now() + remaining
    const interval = window.setInterval(() => {
      const next = Math.max(0, deadline.current - performance.now())
      setRemaining(next)
      if (next <= 0) {
        window.clearInterval(interval)
        setRunning(false)
        if (phase === 'focus') setCompleted(value => value + 1)
      }
    }, 200)
    return () => window.clearInterval(interval)
  }, [running, phase])
  const reset = () => { setRunning(false); setRemaining(duration) }
  const switchPhase = () => { setRunning(false); const next = phase === 'focus' ? 'break' : 'focus'; setPhase(next); setRemaining(next === 'focus' ? WORK_MS : BREAK_MS) }
  const progress = 1 - remaining / duration
  return <ToolLayout title="Pomodoro Timer" description="Focus for 25 minutes, then take a short break.">
    <section className="timer-panel">
      <div className="timer-tabs"><button type="button" className={phase==='focus'?'active':''} onClick={()=>{setPhase('focus');setRemaining(WORK_MS);setRunning(false)}}>Focus</button><button type="button" className={phase==='break'?'active':''} onClick={()=>{setPhase('break');setRemaining(BREAK_MS);setRunning(false)}}>Short break</button></div>
      <div className="timer-face"><svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="96" className="timer-track"/><circle cx="110" cy="110" r="96" className="timer-progress" style={{strokeDashoffset: 603*(1-progress)}}/></svg><div className="timer-value"><strong>{timeLabel(remaining)}</strong><span>{running ? 'STAY FOCUSED' : phase === 'focus' ? 'READY TO FOCUS?' : 'TAKE A BREATH'}</span></div></div>
      <div className="timer-controls"><button type="button" className="primary-button timer-start" onClick={()=>setRunning(value=>!value)}>{running?<Pause size={17}/>:<Play size={17}/>} {running?'Pause':'Start'}</button><button type="button" className="secondary-button" onClick={reset}><RotateCcw size={15}/> Reset</button><button type="button" className="secondary-button" onClick={switchPhase}><SkipForward size={15}/> Skip</button></div>
      <p className="timer-completed">{completed} focus {completed===1?'session':'sessions'} completed</p>
    </section>
    <p className="privacy-note">The timer stays in this tab. Your browser may pause timers in background tabs.</p>
  </ToolLayout>
}
