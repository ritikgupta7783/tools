import { useState } from 'react'
import { format } from 'prettier/standalone'
import * as htmlPlugin from 'prettier/plugins/html'
import * as esbuild from 'esbuild-wasm'
import wasmUrl from 'esbuild-wasm/esbuild.wasm?url'
import { ToolLayout } from './ToolPages'

let esbuildReady: Promise<void> | undefined
function ensureEsbuild() {
  esbuildReady ??= esbuild.initialize({ wasmURL: wasmUrl, worker: false })
  return esbuildReady
}

function CodeTool({ kind }: { kind: 'html' | 'css' | 'javascript' }) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const title = kind === 'html' ? 'HTML Formatter' : kind === 'css' ? 'CSS Minifier' : 'JavaScript Minifier'
  const description = kind === 'html'
    ? 'Format HTML markup with consistent indentation and readable structure.'
    : kind === 'css'
      ? 'Minify CSS safely with a standards-aware compiler running in your browser.'
      : 'Minify JavaScript with a standards-aware compiler running in your browser.'
  const process = async () => {
    setBusy(true)
    setError('')
    setOutput('')
    try {
      if (!input.trim()) throw new Error('Paste some code before processing.')
      if (kind === 'html') {
        const result = await format(input, { parser: 'html', plugins: [htmlPlugin], printWidth: 100, tabWidth: 2, htmlWhitespaceSensitivity: 'css' })
        setOutput(result)
      } else {
        await ensureEsbuild()
        const result = await esbuild.transform(input, { loader: kind === 'javascript' ? 'js' : 'css', minify: true, target: kind === 'css' ? 'es2018' : 'es2020' })
        setOutput(result.code)
        if (result.warnings.length) setError(result.warnings.map(warning => warning.text).join('\n'))
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not process this code. Check the input and try again.')
    } finally {
      setBusy(false)
    }
  }
  const clear = () => { setInput(''); setOutput(''); setError('') }
  const copy = async () => {
    try { await navigator.clipboard.writeText(output) } catch { setError('Clipboard access was blocked. Select and copy the output manually.') }
  }
  return <ToolLayout title={title} description={description}>
    <section className="tool-panel">
      <div className="panel-toolbar"><label htmlFor={kind + '-source'}>INPUT {kind.toUpperCase()}</label><button className="text-button" type="button" onClick={clear}>Clear</button></div>
      <textarea id={kind + '-source'} className="tool-textarea code-textarea" value={input} onChange={event => { setInput(event.target.value); setOutput(''); setError('') }} placeholder={kind === 'html' ? '<!doctype html>\n<html>\n  <body>Hello</body>\n</html>' : kind === 'css' ? 'body { color: #222; margin: 0; }' : 'const greet = (name) => { return "Hello " + name; };'} spellCheck={false} />
      <div className="tool-actions"><button className="primary-button" type="button" onClick={() => void process()} disabled={busy || !input.trim()}>{busy ? 'Processing…' : kind === 'html' ? 'Format HTML' : kind === 'css' ? 'Minify CSS' : 'Minify JavaScript'}</button></div>
      {error && <p className={output ? 'tool-warning' : 'tool-error'} role="alert">{error}</p>}
      {output && <div className="output-section"><div className="panel-toolbar"><span>OUTPUT</span><div className="tool-actions"><button className="secondary-button" type="button" onClick={copy}>Copy output</button><button className="secondary-button" type="button" onClick={() => { const blob = new Blob([output], { type: kind === 'html' ? 'text/html' : kind === 'css' ? 'text/css' : 'text/javascript' }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = kind === 'html' ? 'formatted.html' : kind === 'css' ? 'minified.css' : 'minified.js'; anchor.click(); URL.revokeObjectURL(url) }}>Download</button></div></div><pre className="json-output code-tool-output">{output}</pre><p className="privacy-note">Processed locally in your browser. Your code is not uploaded.</p></div>}
    </section>
  </ToolLayout>
}

export function HtmlFormatter() { return <CodeTool kind="html" /> }
export function CssMinifier() { return <CodeTool kind="css" /> }
export function JavaScriptMinifier() { return <CodeTool kind="javascript" /> }
