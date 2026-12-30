import { useMemo, useState } from 'react'
import QRCode from 'qrcode'
import { ToolLayout } from './ToolPages'

type QrMode='text'|'wifi'|'contact'|'whatsapp'|'event'
const wifiEscape=(value:string)=>value.replace(/[\\\\;,:"]/gu,char=>'\\\\'+char)
const vcardEscape=(value:string)=>value.replace(/\\/gu,'\\\\').replace(/;/gu,'\\;').replace(/,/gu,'\\,').replace(/[\r\n]/gu,' ')
export function QrCodeGenerator() {
  const [mode,setMode]=useState<QrMode>('text')
  const [value,setValue]=useState('https://keeptoolkit.com')
  const [ssid,setSsid]=useState('')
  const [wifiPassword,setWifiPassword]=useState('')
  const [hidden,setHidden]=useState(false)
  const [security,setSecurity]=useState<'WPA'|'WEP'|'nopass'>('WPA')
  const [contactName,setContactName]=useState('')
  const [contactPhone,setContactPhone]=useState('')
  const [contactEmail,setContactEmail]=useState('')
  const [whatsappPhone,setWhatsappPhone]=useState('')
  const [whatsappMessage,setWhatsappMessage]=useState('')
  const [eventTitle,setEventTitle]=useState('')
  const [eventLocation,setEventLocation]=useState('')
  const [eventStart,setEventStart]=useState('')
  const [eventEnd,setEventEnd]=useState('')
  const [eventDescription,setEventDescription]=useState('')
  const [size,setSize]=useState('320')
  const [errorCorrection,setErrorCorrection]=useState<'L'|'M'|'Q'|'H'>('M')
  const [dataUrl,setDataUrl]=useState('')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const payload=()=>{if(mode==='text')return value.trim();if(mode==='wifi'){if(!ssid.trim())throw new Error('Enter the Wi-Fi network name (SSID).');if(security!=='nopass'&&!wifiPassword)throw new Error('Enter the Wi-Fi password.');return `WIFI:T:${security};S:${wifiEscape(ssid.trim())};P:${security==='nopass'?'':wifiEscape(wifiPassword)};H:${hidden?'true':'false'};;`}if(mode==='contact'){if(!contactName.trim()&&!contactPhone.trim()&&!contactEmail.trim())throw new Error('Enter at least a name, phone number or email.');return `BEGIN:VCARD\\nVERSION:3.0\\nFN:${vcardEscape(contactName.trim())}\\nTEL:${vcardEscape(contactPhone.trim())}\\nEMAIL:${vcardEscape(contactEmail.trim())}\\nEND:VCARD`}if(mode==='whatsapp'){const phone=whatsappPhone.replace(/[^0-9]/gu,'');if(phone.length<8||phone.length>15)throw new Error('Enter a WhatsApp number with country code, using 8–15 digits.');return `https://wa.me/${phone}${whatsappMessage.trim()?'?text='+encodeURIComponent(whatsappMessage.trim()):''}`}const title=eventTitle.trim();if(!title||!eventStart||!eventEnd)throw new Error('Enter an event title, start time and end time.');const startDate=new Date(eventStart),endDate=new Date(eventEnd);if(Number.isNaN(startDate.getTime())||Number.isNaN(endDate.getTime())||endDate<=startDate)throw new Error('The event end time must be later than its start time.');const stamp=(date:Date)=>date.toISOString().replace(/[-:]/gu,'').replace(/\\.\\d{3}/u,'');const escape=(text:string)=>text.replace(/\\\\/gu,'\\\\\\\\').replace(/\\r?\\n/gu,'\\\\n').replace(/,/gu,'\\\\,').replace(/;/gu,'\\\\;');return `BEGIN:VCALENDAR\\r\\nVERSION:2.0\\r\\nPRODID:-//KeepToolkit//Event QR//EN\\r\\nBEGIN:VEVENT\\r\\nUID:${crypto.randomUUID()}@keeptoolkit\\r\\nDTSTAMP:${stamp(new Date())}\\r\\nDTSTART:${stamp(startDate)}\\r\\nDTEND:${stamp(endDate)}\\r\\nSUMMARY:${escape(title)}\\r\\nLOCATION:${escape(eventLocation.trim())}\\r\\nDESCRIPTION:${escape(eventDescription.trim())}\\r\\nEND:VEVENT\\r\\nEND:VCALENDAR`}
  const generate=async()=>{setBusy(true);setError('');try{const content=payload();if(!content)throw new Error('Enter content to create a QR code.');const result=await QRCode.toDataURL(content,{width:Number(size),margin:2,errorCorrectionLevel:errorCorrection,color:{dark:'#171717',light:'#ffffff'}});setDataUrl(result)}catch(cause){setDataUrl('');setError(cause instanceof Error?cause.message:'Could not create this QR code. Try shorter text.')}finally{setBusy(false)}}
  const download=()=>{if(!dataUrl)return;const anchor=document.createElement('a');anchor.href=dataUrl;anchor.download='keeptoolkit-qr-code.png';anchor.click()}
  const invalidate=()=>setDataUrl('')
  return <ToolLayout title="QR Code Generator" description="Create QR codes for text, website links, Wi-Fi access, contact cards and WhatsApp messages. Download PNG codes generated locally in your browser.">
    <section className="tool-panel calc-panel">
      <label className="calc-field">QR code type<select value={mode} onChange={e=>{setMode(e.target.value as QrMode);invalidate();setError('')}}><option value="text">Website or text</option><option value="wifi">Wi-Fi network</option><option value="contact">Contact card (vCard)</option><option value="whatsapp">WhatsApp chat</option><option value="event">Calendar event</option></select></label>
      {mode==='text'&&<label className="calc-field">Website URL or text<textarea className="tool-textarea" rows={4} value={value} onChange={e=>{setValue(e.target.value);invalidate()}} placeholder="Paste a link or type text"/></label>}
      {mode==='wifi'&&<><label className="calc-field">Network name (SSID)<input value={ssid} onChange={e=>{setSsid(e.target.value);invalidate()}} placeholder="Your Wi-Fi name"/></label><label className="calc-field">Security<select value={security} onChange={e=>{setSecurity(e.target.value as typeof security);invalidate()}}><option value="WPA">WPA / WPA2 / WPA3</option><option value="WEP">WEP</option><option value="nopass">No password</option></select></label>{security!=='nopass'&&<label className="calc-field">Wi-Fi password<input type="password" value={wifiPassword} onChange={e=>{setWifiPassword(e.target.value);invalidate()}} autoComplete="off"/></label>}<label className="check-row"><input type="checkbox" checked={hidden} onChange={e=>{setHidden(e.target.checked);invalidate()}}/> Hidden network</label></>}
      {mode==='contact'&&<><label className="calc-field">Full name<input value={contactName} onChange={e=>{setContactName(e.target.value);invalidate()}}/></label><label className="calc-field">Phone number<input type="tel" value={contactPhone} onChange={e=>{setContactPhone(e.target.value);invalidate()}}/></label><label className="calc-field">Email address<input type="email" value={contactEmail} onChange={e=>{setContactEmail(e.target.value);invalidate()}}/></label></>}
      {mode==='whatsapp'&&<><label className="calc-field">WhatsApp number with country code<input type="tel" value={whatsappPhone} onChange={e=>{setWhatsappPhone(e.target.value);invalidate()}} placeholder="919876543210"/></label><label className="calc-field">Prefilled message (optional)<textarea rows={3} value={whatsappMessage} onChange={e=>{setWhatsappMessage(e.target.value);invalidate()}}/></label></>}
      {mode==='event'&&<><label className="calc-field">Event title<input value={eventTitle} onChange={e=>{setEventTitle(e.target.value);invalidate()}} placeholder="Project meeting"/></label><div className="calc-grid"><label className="calc-field">Starts<input type="datetime-local" value={eventStart} onChange={e=>{setEventStart(e.target.value);invalidate()}}/></label><label className="calc-field">Ends<input type="datetime-local" value={eventEnd} onChange={e=>{setEventEnd(e.target.value);invalidate()}}/></div><label className="calc-field">Location (optional)<input value={eventLocation} onChange={e=>{setEventLocation(e.target.value);invalidate()}}/></label><label className="calc-field">Description (optional)<textarea rows={3} value={eventDescription} onChange={e=>{setEventDescription(e.target.value);invalidate()}}/></label></>}
      <div className="calc-grid"><label className="calc-field">Image size<select value={size} onChange={e=>{setSize(e.target.value);invalidate()}}><option value="192">192 × 192 px</option><option value="320">320 × 320 px</option><option value="512">512 × 512 px</option><option value="1024">1024 × 1024 px</option></select></label><label className="calc-field">Error correction<select value={errorCorrection} onChange={e=>{setErrorCorrection(e.target.value as typeof errorCorrection);invalidate()}}><option value="L">Low — smaller code</option><option value="M">Medium</option><option value="Q">Quartile</option><option value="H">High — more recovery</option></select></label></div>
      <button className="primary-button" type="button" onClick={()=>void generate()} disabled={busy}>{busy?'Creating QR code…':'Generate QR code'}</button>{error&&<p className="tool-error" role="alert">{error}</p>}{dataUrl&&<div className="image-result"><img className="qr-preview" src={dataUrl} alt="Generated QR code"/><button className="secondary-button" type="button" onClick={download}>Download PNG</button></div>}
    </section><p className="privacy-note">QR codes are generated locally in your browser. Wi-Fi QR codes contain the network password in encoded form; anyone who scans or photographs the code may be able to join the network. Contact details and WhatsApp message text are also readable by scanners. Verify the payload before sharing.</p>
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
    try { await navigator.clipboard.writeText(uuids.join('\n')); setCopied(true) } catch { setCopied(false) }
  }
  return <ToolLayout title="UUID Generator" description="Generate random version 4 UUID identifiers in your browser.">
    <section className="tool-panel calc-panel">
      <label className="calc-field">Number of UUIDs: {count}<input type="range" min="1" max="100" value={count} onChange={event => setCount(Number(event.target.value))} /></label>
      <button className="primary-button" type="button" onClick={generate}>Generate UUIDs</button>
      {uuids.length > 0 && <div className="output-section"><div className="panel-toolbar"><span>{uuids.length} UUID{uuids.length === 1 ? '' : 's'}</span><button className="text-button" type="button" onClick={copy}>{copied ? 'Copied' : 'Copy all'}</button></div><pre className="json-output uuid-output">{uuids.join('\n')}</pre></div>}
    </section>
    <p className="privacy-note">UUIDs use cryptographically secure browser randomness. Version 4 UUIDs are identifiers, not authentication secrets.</p>
  </ToolLayout>
}
