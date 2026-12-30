import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Search, X, FileText, Image, Type, Code2, Calculator, Clock3, QrCode, Clapperboard, ShieldCheck, Command } from 'lucide-react'
import { catalogue, type Tool, type ToolCategory } from './catalogue'

const icons = { FileText, Image, Type, Code2, Calculator, Clock3, QrCode, Clapperboard }

function matches(tool: Tool, category: string, query: string) {
  const haystack = [tool.name, tool.description, category, ...tool.aliases].join(' ').toLowerCase()
  return haystack.includes(query.toLowerCase().trim())
}

function ToolCard({ tool }: { tool: Tool }) {
  return (
    <a className="tool-card" href={tool.status === 'restricted' ? undefined : `/tools/${tool.slug}`} aria-disabled="true" onClick={event => event.preventDefault()}>
      <span className="tool-card-copy">
        <span className="tool-name">{tool.name}</span>
        <span className="tool-description">{tool.description}</span>
      </span>
      <span className="tool-arrow" aria-hidden="true"><ArrowRight size={16} /></span>
      {tool.status === 'restricted' && <span className="status">Restricted</span>}
      {tool.status === 'planned' && <span className="status">Coming soon</span>}
    </a>
  )
}

function CategorySection({ category, query }: { category: ToolCategory; query: string }) {
  const Icon = icons[category.icon as keyof typeof icons]
  const tools = category.tools.filter(tool => !query || matches(tool, category.name, query))
  if (!tools.length) return null
  return (
    <section className="category-section">
      <div className="category-heading">
        <div className="category-icon"><Icon size={19} strokeWidth={1.8} /></div>
        <div><h2>{category.name}</h2><p>{category.description}</p></div>
        <span className="category-count">{tools.length} tools</span>
      </div>
      <div className="tool-grid">{tools.map(tool => <ToolCard key={tool.slug} tool={tool} />)}</div>
    </section>
  )
}

export default function App() {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const visibleCount = useMemo(() => catalogue.reduce((total, category) => total + category.tools.filter(tool => !query || matches(tool, category.name, query)).length, 0), [query])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        inputRef.current?.focus()
      }
      if (event.key === 'Escape') setQuery('')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="KeepToolkit home"><span className="brand-mark">k</span><span>keep<span>toolkit</span></span></a>
        <div className="topbar-note"><ShieldCheck size={15} /> Simple tools. Private by design.</div>
      </header>

      <main>
        <section className="intro">
          <div className="eyebrow"><span className="eyebrow-dot" /> YOUR EVERYDAY DIGITAL TOOLKIT</div>
          <h1>Get things done.<br /><span>Keep it simple.</span></h1>
          <p className="intro-copy">Useful online tools for the little tasks that make up your day.</p>
          <div className="search-wrap">
            <Search size={20} className="search-icon" />
            <input ref={inputRef} value={query} onChange={event => setQuery(event.target.value)} placeholder="What do you need to do?" aria-label="Search tools" />
            {query ? <button className="clear-search" onClick={() => setQuery('')} aria-label="Clear search"><X size={17} /></button> : <kbd><Command size={12} /> K</kbd>}
          </div>
          <div className="search-meta">{query ? <>{visibleCount} matching {visibleCount === 1 ? 'tool' : 'tools'} <button onClick={() => setQuery('')}>Clear search</button></> : <><span>Browse all tools</span><span className="meta-separator">·</span><span>{visibleCount} tools across {catalogue.length} categories</span></>}</div>
        </section>

        <div className="catalogue">
          {catalogue.map(category => <CategorySection key={category.name} category={category} query={query} />)}
          {visibleCount === 0 && <div className="empty-state"><Search size={24} /><h2>No tools found</h2><p>Try another word, or search for what you want to accomplish.</p><button onClick={() => setQuery('')}>Show all tools</button></div>}
        </div>
      </main>

      <footer className="footer">
        <div className="footer-brand"><span className="brand-mark">k</span><strong>keeptoolkit</strong><span>Useful tools. Less effort.</span></div>
        <p>Built to make everyday digital tasks a little easier.</p>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} KeepToolkit</span><span>More useful tools, coming soon.</span></div>
      </footer>
    </div>
  )
}