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
