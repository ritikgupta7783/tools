import { useMemo, useState } from 'react'
import QRCode from 'qrcode'
import { ToolLayout } from './ToolPages'

export function QrCodeGenerator() {
  const [value, setValue] = useState('https://keeptoolkit.com')
  const [size, setSize] = useState('320')
  const [errorCorrection, setErrorCorrection] = useState<'L' | 'M' | 'Q' | 'H'>('M')
  const [dataUrl, setDataUrl] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const generate = async () => {
    if (!value.trim()) { setError('Enter a URL or text to create a QR code.'); setDataUrl(''); return }
    setBusy(true)
    setError('')
    try {
      const result = await QRCode.toDataURL(value.trim(), { width: Number(size), margin: 2, errorCorrectionLevel: errorCorrection, color: { dark: '#171717', light: '#ffffff' } })
      setDataUrl(result)
    } catch (cause) {
      setDataUrl('')
      setError(cause instanceof Error ? cause.message : 'Could not create this QR code. Try shorter text.')
    } finally { setBusy(false) }
  }

  const download = () => {
    if (!dataUrl) return
    const anchor = document.createElement('a')
    anchor.href = dataUrl
    anchor.download = 'keeptoolkit-qr-code.png'
    anchor.click()
  }

  return <ToolLayout title="QR Code Generator" description="Create and download a QR code for a website link or plain text.">
    <section className="tool-panel calc-panel">
      <label className="calc-field">Website URL or text<textarea className="tool-textarea" rows={4} value={value} onChange={event => { setValue(event.target.value); setDataUrl('') }} placeholder="Paste a link or type text" /></label>
      <div className="calc-grid">
        <label className="calc-field">Image size<select value={size} onChange={event => setSize(event.target.value)}><option value="192">192 × 192 px</option><option value="320">320 × 320 px</option><option value="512">512 × 512 px</option><option value="1024">1024 × 1024 px</option></select></label>
        <label className="calc-field">Error correction<select value={errorCorrection} onChange={event => setErrorCorrection(event.target.value as typeof errorCorrection)}><option value="L">Low — smaller code</option><option value="M">Medium</option><option value="Q">Quartile</option><option value="H">High — more recovery</option></select></label>
      </div>
      <button className="primary-button" type="button" onClick={generate} disabled={busy || !value.trim()}>{busy ? 'Creating QR code…' : 'Generate QR code'}</button>
      {error && <p className="tool-error" role="alert">{error}</p>}
      {dataUrl && <div className="image-result"><img className="qr-preview" src={dataUrl} alt="Generated QR code" /><button className="secondary-button" type="button" onClick={download}>Download PNG</button></div>}
    </section>
    <p className="privacy-note">QR codes are generated locally in your browser. Anyone who scans the code may be able to read its contents.</p>
  </ToolLayout>
}

const LOWER = 'abcdefghjkmnpqrstuvwxyz'
const UPPER = 'ABCDEFGHJKMNPQRSTUVWXYZ'
const DIGITS = '23456789'
const SYMBOLS = '!@#$%&*_-+='

function secureRandomIndex(max: number): number {
  if (!Number.isSafeInteger(max) || max < 1 || max > 256) throw new Error('Invalid character set.')
  const limit = Math.floor(256 / max) * max
  const bytes = new Uint8Array(64)
  while (true) {
    crypto.getRandomValues(bytes)
    for (const byte of bytes) if (byte < limit) return byte % max
  }
}

function createPassword(length: number, alphabet: string, required: string[]): string {
  const characters = required.map(set => set[secureRandomIndex(set.length)])
  while (characters.length < length) characters.push(alphabet[secureRandomIndex(alphabet.length)])
  for (let i = characters.length - 1; i > 0; i--) {
    const j = secureRandomIndex(i + 1)
    ;[characters[i], characters[j]] = [characters[j], characters[i]]
  }
  return characters.join('')
}

export function PasswordGenerator() {
  const [length, setLength] = useState(16)
  const [lower, setLower] = useState(true)
  const [upper, setUpper] = useState(true)
  const [digits, setDigits] = useState(true)
  const [symbols, setSymbols] = useState(true)
  const [password, setPassword] = useState('')
  const [copied, setCopied] = useState(false)
  const selected = useMemo(() => [lower ? LOWER : '', upper ? UPPER : '', digits ? DIGITS : '', symbols ? SYMBOLS : ''].filter(Boolean), [lower, upper, digits, symbols])
  const generate = () => {
    if (!selected.length) { setPassword(''); return }
    setPassword(createPassword(length, selected.join(''), selected))
    setCopied(false)
  }
  const copy = async () => {
    if (!password) return
    try { await navigator.clipboard.writeText(password); setCopied(true) } catch { setCopied(false) }
  }
  return <ToolLayout title="Password Generator" description="Generate a random password using your browser's cryptographically secure random number generator.">
    <section className="tool-panel calc-panel">
      <label className="calc-field">Password length: {length}<input type="range" min="8" max="64" value={length} onChange={event => setLength(Number(event.target.value))} /></label>
      <div className="password-options">
        <label><input type="checkbox" checked={lower} onChange={event => setLower(event.target.checked)} /> Lowercase letters</label>
        <label><input type="checkbox" checked={upper} onChange={event => setUpper(event.target.checked)} /> Uppercase letters</label>
        <label><input type="checkbox" checked={digits} onChange={event => setDigits(event.target.checked)} /> Numbers</label>
        <label><input type="checkbox" checked={symbols} onChange={event => setSymbols(event.target.checked)} /> Symbols</label>
      </div>
      {!selected.length && <p className="tool-error" role="alert">Select at least one character type.</p>}
      <button className="primary-button" type="button" onClick={generate} disabled={!selected.length}>Generate password</button>
      {password && <div className="password-output"><output aria-label="Generated password">{password}</output><button className="secondary-button" type="button" onClick={copy}>{copied ? 'Copied' : 'Copy password'}</button></div>}
    </section>
    <p className="privacy-note">Passwords are generated locally with the Web Crypto API. Keep them in a trusted password manager; do not reuse passwords.</p>
  </ToolLayout>
}


function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  const chunkSize = 0x8000
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize))
  }
  return btoa(binary)
}

function base64ToBytes(value: string): Uint8Array {
  const normalized = value.replace(/\\s/gu, '')
  if (!normalized || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/u.test(normalized)) {
    throw new Error('Enter valid standard Base64 text.')
  }
  const binary = atob(normalized)
  return Uint8Array.from(binary, character => character.charCodeAt(0))
}

export function Base64Tool() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const process = () => {
    try {
      if (mode === 'encode') {
        setOutput(bytesToBase64(new TextEncoder().encode(input)))
      } else {
        const bytes = base64ToBytes(input)
        setOutput(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
      }
      setError('')
      setCopied(false)
    } catch (cause) {
      setOutput('')
      setError(cause instanceof Error ? cause.message : 'Could not process this input.')
    }
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(output); setCopied(true) } catch { setCopied(false) }
  }
  return <ToolLayout title="Base64 Encoder / Decoder" description="Encode text to Base64 or decode Base64 back to UTF-8 text locally in your browser.">
    <section className="tool-panel calc-panel">
      <div className="calc-toggle" role="group" aria-label="Base64 mode">
        <button type="button" className={mode === 'encode' ? 'active' : ''} aria-pressed={mode === 'encode'} onClick={() => { setMode('encode'); setOutput(''); setError('') }}>Encode</button>
        <button type="button" className={mode === 'decode' ? 'active' : ''} aria-pressed={mode === 'decode'} onClick={() => { setMode('decode'); setOutput(''); setError('') }}>Decode</button>
      </div>
      <label className="calc-field">Input<textarea className="tool-textarea code-textarea" rows={7} value={input} onChange={event => { setInput(event.target.value); setOutput(''); setError('') }} placeholder={mode === 'encode' ? 'Enter text to encode…' : 'Paste Base64 text…'} spellCheck={false} /></label>
      <div className="tool-actions"><button className="primary-button" type="button" onClick={process} disabled={!input}> {mode === 'encode' ? 'Encode to Base64' : 'Decode Base64'} </button><button className="secondary-button" type="button" onClick={() => { setInput(''); setOutput(''); setError('') }}>Clear</button></div>
      {error && <p className="tool-error" role="alert">{error}</p>}
      {output && <div className="output-section"><div className="panel-toolbar"><span>OUTPUT</span><button className="text-button" type="button" onClick={copy}>{copied ? 'Copied' : 'Copy output'}</button></div><pre className="json-output">{output}</pre></div>}
    </section>
    <p className="privacy-note">Base64 is an encoding format, not encryption. Do not use it to protect passwords or confidential information.</p>
  </ToolLayout>
}

export function UrlEncoderDecoder() {
  const [mode, setMode] = useState<'component' | 'uri'>('component')
  const [direction, setDirection] = useState<'encode' | 'decode'>('encode')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const process = () => {
    try {
      const result = direction === 'encode'
        ? mode === 'component' ? encodeURIComponent(input) : encodeURI(input)
        : mode === 'component' ? decodeURIComponent(input) : decodeURI(input)
      setOutput(result)
      setError('')
      setCopied(false)
    } catch {
      setOutput('')
      setError('The input contains an invalid or incomplete percent-encoding sequence.')
    }
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(output); setCopied(true) } catch { setCopied(false) }
  }
  return <ToolLayout title="URL Encoder / Decoder" description="Encode or decode URL components and complete URI strings with built-in browser functions.">
    <section className="tool-panel calc-panel">
      <div className="calc-grid">
        <label className="calc-field">Encoding type<select value={mode} onChange={event => { setMode(event.target.value as typeof mode); setOutput(''); setError('') }}><option value="component">URL component (recommended for query values)</option><option value="uri">Complete URI (preserve URL separators)</option></select></label>
        <label className="calc-field">Action<select value={direction} onChange={event => { setDirection(event.target.value as typeof direction); setOutput(''); setError('') }}><option value="encode">Encode</option><option value="decode">Decode</option></select></label>
      </div>
      <label className="calc-field">Input<textarea className="tool-textarea code-textarea" rows={6} value={input} onChange={event => { setInput(event.target.value); setOutput(''); setError('') }} placeholder="Enter URL text…" spellCheck={false} /></label>
      <div className="tool-actions"><button className="primary-button" type="button" onClick={process} disabled={!input}>{direction === 'encode' ? 'Encode URL' : 'Decode URL'}</button><button className="secondary-button" type="button" onClick={() => { setInput(''); setOutput(''); setError('') }}>Clear</button></div>
      {error && <p className="tool-error" role="alert">{error}</p>}
      {output && <div className="output-section"><div className="panel-toolbar"><span>OUTPUT</span><button className="text-button" type="button" onClick={copy}>{copied ? 'Copied' : 'Copy output'}</button></div><pre className="json-output">{output}</pre></div>}
    </section>
    <p className="privacy-note">Processing is local. Use URL component mode for individual query parameters; URI mode preserves URL separators such as /, ? and &amp;.</p>
  </ToolLayout>
}

function makeUuid(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function UuidGenerator() {
  const [count, setCount] = useState(5)
  const [uuids, setUuids] = useState<string[]>([])
  const [copied, setCopied] = useState(false)
  const generate = () => {
    setUuids(Array.from({ length: count }, () => makeUuid()))
    setCopied(false)
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(uuids.join('\\n')); setCopied(true) } catch { setCopied(false) }
  }
  return <ToolLayout title="UUID Generator" description="Generate random version 4 UUID identifiers in your browser.">
    <section className="tool-panel calc-panel">
      <label className="calc-field">Number of UUIDs: {count}<input type="range" min="1" max="100" value={count} onChange={event => setCount(Number(event.target.value))} /></label>
      <button className="primary-button" type="button" onClick={generate}>Generate UUIDs</button>
      {uuids.length > 0 && <div className="output-section"><div className="panel-toolbar"><span>{uuids.length} UUID{uuids.length === 1 ? '' : 's'}</span><button className="text-button" type="button" onClick={copy}>{copied ? 'Copied' : 'Copy all'}</button></div><pre className="json-output uuid-output">{uuids.join('\\n')}</pre></div>}
    </section>
    <p className="privacy-note">UUIDs use cryptographically secure browser randomness. Version 4 UUIDs are identifiers, not authentication secrets.</p>
  </ToolLayout>
}
