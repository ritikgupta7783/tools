import { useMemo, useState } from 'react'
import { ArrowLeftRight, Calculator, CalendarDays, Clock3, Scale } from 'lucide-react'
import { ToolLayout } from './ToolPages'

const Field = ({ label, value, onChange, type = 'number', min, step = 'any' }: { label: string; value: string; onChange: (value: string) => void; type?: string; min?: string; step?: string }) => <label className="calc-field">{label}<input type={type} value={value} min={min} step={step} onChange={event => onChange(event.target.value)} /></label>
const SelectField = ({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: React.ReactNode }) => <label className="calc-field">{label}<select value={value} onChange={event => onChange(event.target.value)}>{children}</select></label>
const Result = ({ label, value, note }: { label: string; value: string; note?: string }) => <div className="calc-result"><span>{label}</span><strong>{value}</strong>{note && <small>{note}</small>}</div>
const number = (value: string) => Number(value)
const money = (value: number) => Number.isFinite(value) ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value) : '—'

export function GstCalculator() {
  const [amount, setAmount] = useState('1000')
  const [rate, setRate] = useState('18')
  const [mode, setMode] = useState<'exclusive' | 'inclusive'>('exclusive')
  const valid = amount.trim() !== '' && Number.isFinite(number(amount)) && number(amount) >= 0 && Number.isFinite(number(rate)) && number(rate) >= 0 && number(rate) <= 100
  const base = valid ? mode === 'exclusive' ? number(amount) : number(amount) / (1 + number(rate) / 100) : 0
  const tax = valid ? mode === 'exclusive' ? base * number(rate) / 100 : number(amount) - base : 0
  return <ToolLayout title="GST Calculator" description="Calculate GST-inclusive or GST-exclusive amounts with a clear tax breakdown.">
    <section className="tool-panel calc-panel">
      <div className="calc-grid"><Field label={mode === 'exclusive' ? 'Amount before GST (₹)' : 'Amount including GST (₹)'} value={amount} onChange={setAmount} min="0"/><SelectField label="GST rate" value={rate} onChange={setRate}><option value="0">0%</option><option value="5">5%</option><option value="12">12%</option><option value="18">18%</option><option value="28">28%</option><option value="custom">Custom</option></SelectField></div>
      {rate === 'custom' && <Field label="Custom GST rate (%)" value={rate === 'custom' ? '18' : rate} onChange={setRate} min="0"/>}
      <div className="calc-toggle"><button className={mode === 'exclusive' ? 'active' : ''} onClick={() => setMode('exclusive')} type="button">Add GST</button><button className={mode === 'inclusive' ? 'active' : ''} onClick={() => setMode('inclusive')} type="button">Remove GST</button></div>
      {!valid && <p className="tool-error" role="alert">Enter a valid non-negative amount and GST rate.</p>}
      <div className="calc-results"><Result label="Taxable amount" value={valid ? money(base) : '—'}/><Result label="GST amount" value={valid ? money(tax) : '—'} note="For intra-state supplies, CGST and SGST are generally split equally."/><Result label={mode === 'exclusive' ? 'Total including GST' : 'Original total'} value={valid ? money(base + tax) : '—'}/></div>
      <p className="privacy-note">Select the GST rate applicable to your goods or services. This calculator does not determine the legally applicable rate.</p>
    </section>
  </ToolLayout>
}

export function PercentageCalculator() {
  const [mode, setMode] = useState<'of' | 'change'>('of')
  const [first, setFirst] = useState('20')
  const [second, setSecond] = useState('150')
  const a = number(first), b = number(second)
  const valid = first.trim() !== '' && second.trim() !== '' && Number.isFinite(a) && Number.isFinite(b) && (mode !== 'change' || a !== 0)
  const result = mode === 'of' ? a / 100 * b : (b - a) / Math.abs(a) * 100
  return <ToolLayout title="Percentage Calculator" description="Calculate a percentage of a number or the percentage change between two values.">
    <section className="tool-panel calc-panel">
      <div className="calc-toggle"><button type="button" className={mode === 'of' ? 'active' : ''} onClick={() => setMode('of')}>Percentage of</button><button type="button" className={mode === 'change' ? 'active' : ''} onClick={() => setMode('change')}>Percentage change</button></div>
      <div className="calc-grid"><Field label={mode === 'of' ? 'Percentage (%)' : 'Original value'} value={first} onChange={setFirst}/><Field label={mode === 'of' ? 'Number' : 'New value'} value={second} onChange={setSecond}/></div>
      <Result label={mode === 'of' ? 'Result' : 'Percentage change'} value={valid ? mode === 'of' ? result.toLocaleString('en-IN', { maximumFractionDigits: 6 }) : `${result.toFixed(2)}%` : '—'} note={mode === 'change' && valid ? result > 0 ? 'Increase' : result < 0 ? 'Decrease' : 'No change' : undefined}/>
      {!valid && <p className="tool-error" role="alert">{mode === 'change' && a === 0 ? 'Original value cannot be zero.' : 'Enter valid numbers.'}</p>}
    </section>
  </ToolLayout>
}

export function AgeCalculator() {
  const [dob, setDob] = useState('2001-11-21')
  const [asOf, setAsOf] = useState(new Date().toISOString().slice(0, 10))
  const parsed = (value: string) => { const [y, m, d] = value.split('-').map(Number); return new Date(y, m - 1, d) }
  const valid = Boolean(dob && asOf && parsed(dob).getTime() <= parsed(asOf).getTime() && !Number.isNaN(parsed(dob).getTime()) && !Number.isNaN(parsed(asOf).getTime()))
  let years = 0, months = 0, days = 0
  if (valid) {
    const birth = parsed(dob), end = parsed(asOf)
    years = end.getFullYear() - birth.getFullYear(); months = end.getMonth() - birth.getMonth(); days = end.getDate() - birth.getDate()
    if (days < 0) { months--; days += new Date(end.getFullYear(), end.getMonth(), 0).getDate() }
    if (months < 0) { years--; months += 12 }
  }
  return <ToolLayout title="Age Calculator" description="Calculate your age in years, months and days on any selected date.">
    <section className="tool-panel calc-panel"><div className="calc-grid"><Field label="Date of birth" type="date" value={dob} onChange={setDob}/><Field label="Age on date" type="date" value={asOf} onChange={setAsOf}/></div>
      {valid ? <div className="calc-results"><Result label="Your age" value={`${years} years, ${months} months, ${days} days`}/><Result label="Total days lived" value={String(Math.floor((parsed(asOf).getTime() - parsed(dob).getTime()) / 86400000))}/><Result label="Next birthday" value={(() => { const b = parsed(dob), end = parsed(asOf); let next = new Date(end.getFullYear(), b.getMonth(), b.getDate()); if (next < end) next = new Date(end.getFullYear() + 1, b.getMonth(), b.getDate()); return next.toLocaleDateString('en-IN', { dateStyle: 'long' }) })()}/></div> : <p className="tool-error" role="alert">Choose a valid date of birth that is not after the selected date.</p>}
    </section>
  </ToolLayout>
}

const units: Record<string, { label: string; units: { name: string; factor: number }[] }> = {
  length: { label: 'Length', units: [{name:'Millimetre (mm)',factor:.001},{name:'Centimetre (cm)',factor:.01},{name:'Metre (m)',factor:1},{name:'Kilometre (km)',factor:1000},{name:'Inch (in)',factor:.0254},{name:'Foot (ft)',factor:.3048},{name:'Mile (mi)',factor:1609.344}] },
  weight: { label: 'Weight', units: [{name:'Milligram (mg)',factor:.000001},{name:'Gram (g)',factor:.001},{name:'Kilogram (kg)',factor:1},{name:'Tonne (t)',factor:1000},{name:'Ounce (oz)',factor:.028349523125},{name:'Pound (lb)',factor:.45359237}] },
  volume: { label: 'Volume', units: [{name:'Millilitre (mL)',factor:.001},{name:'Litre (L)',factor:1},{name:'US gallon',factor:3.785411784},{name:'US cup',factor:.2365882365}] },
  area: { label: 'Area', units: [{name:'Square metre (m²)',factor:1},{name:'Square kilometre (km²)',factor:1e6},{name:'Square foot (ft²)',factor:.09290304},{name:'Acre',factor:4046.8564224},{name:'Hectare',factor:10000}] },
  speed: { label: 'Speed', units: [{name:'Metres/second',factor:1},{name:'Kilometres/hour',factor:1/3.6},{name:'Miles/hour',factor:.44704}] },
  data: { label: 'Digital storage', units: [{name:'Byte',factor:1},{name:'Kilobyte (KB, decimal)',factor:1000},{name:'Megabyte (MB, decimal)',factor:1e6},{name:'Gigabyte (GB, decimal)',factor:1e9},{name:'Kibibyte (KiB)',factor:1024},{name:'Mebibyte (MiB)',factor:1048576},{name:'Gibibyte (GiB)',factor:1073741824}] },
}
export function UnitConverter() {
  const [category, setCategory] = useState('length')
  const [value, setValue] = useState('1')
  const [from, setFrom] = useState('Metre (m)')
  const [to, setTo] = useState('Kilometre (km)')
  const [temperature, setTemperature] = useState(false)
  const choices = units[category]?.units ?? units.length.units
  const output = useMemo(() => {
    const n = Number(value); if (value.trim() === '' || !Number.isFinite(n)) return null
    if (temperature) {
      const c = from === 'Celsius' ? n : from === 'Fahrenheit' ? (n - 32) * 5 / 9 : n - 273.15
      return to === 'Celsius' ? c : to === 'Fahrenheit' ? c * 9 / 5 + 32 : c + 273.15
    }
    const f = choices.find(x => x.name === from)?.factor, t = choices.find(x => x.name === to)?.factor
    return f === undefined || t === undefined ? null : n * f / t
  }, [value, from, to, choices, temperature])
  const selectCategory = (next: string) => { setCategory(next); setTemperature(next === 'temperature'); const nextUnits = next === 'temperature' ? ['Celsius','Fahrenheit','Kelvin'] : (units[next]?.units ?? units.length.units).map(x => x.name); setFrom(nextUnits[0]); setTo(nextUnits[1]) }
  const options = temperature ? ['Celsius','Fahrenheit','Kelvin'] : choices.map(x => x.name)
  return <ToolLayout title="Unit Converter" description="Convert common length, weight, volume, area, speed, temperature and digital storage units.">
    <section className="tool-panel calc-panel"><div className="calc-grid"><SelectField label="Category" value={category} onChange={selectCategory}><option value="length">Length</option><option value="weight">Weight</option><option value="volume">Volume</option><option value="area">Area</option><option value="speed">Speed</option><option value="data">Digital storage</option><option value="temperature">Temperature</option></SelectField><Field label="Value" value={value} onChange={setValue}/></div>
      <div className="calc-grid"><SelectField label="From" value={from} onChange={setFrom}>{options.map(x=><option key={x}>{x}</option>)}</SelectField><button className="calc-swap" type="button" aria-label="Swap units" onClick={()=>{setFrom(to);setTo(from)}}><ArrowLeftRight size={17}/></button><SelectField label="To" value={to} onChange={setTo}>{options.map(x=><option key={x}>{x}</option>)}</SelectField></div>
      <Result label="Converted value" value={output === null ? 'Enter a valid value' : output.toLocaleString('en-IN', { maximumFractionDigits: 8 }) + (temperature ? ` °${to === 'Kelvin' ? 'K' : to === 'Celsius' ? 'C' : 'F'}` : '')}/>
      <p className="privacy-note">Digital storage uses decimal KB/MB/GB and separately labelled binary KiB/MiB/GiB.</p>
    </section>
  </ToolLayout>
}

export function SalaryCalculator() {
  const [ctc, setCtc] = useState('1200000')
  const [fixed, setFixed] = useState('1000000')
  const [tax, setTax] = useState('0')
  const [deductions, setDeductions] = useState('2000')
  const valid = [ctc,fixed,tax,deductions].every(x=>x.trim()!==''&&Number.isFinite(Number(x))&&Number(x)>=0) && number(fixed)<=number(ctc)
  const monthly = valid ? (number(fixed)-number(tax))/12-number(deductions) : 0
  return <ToolLayout title="India Salary Calculator" description="Estimate monthly take-home from fixed pay, your own annual tax estimate and monthly deductions.">
    <section className="tool-panel calc-panel"><div className="calc-grid"><Field label="Annual CTC (₹)" value={ctc} onChange={setCtc} min="0"/><Field label="Annual fixed pay (₹)" value={fixed} onChange={setFixed} min="0"/></div><div className="calc-grid"><Field label="Your estimated annual income tax (₹)" value={tax} onChange={setTax} min="0"/><Field label="Monthly deductions (₹)" value={deductions} onChange={setDeductions} min="0"/></div>
      {valid ? <div className="calc-results"><Result label="Estimated monthly take-home" value={money(monthly)} note="Based on fixed pay after the tax and deductions you entered."/><Result label="Annual variable / other CTC" value={money(number(ctc)-number(fixed))}/><Result label="Estimated annual take-home" value={money(monthly*12)}/></div> : <p className="tool-error" role="alert">Enter non-negative values; fixed pay cannot exceed annual CTC.</p>}
      <p className="privacy-note">This is an estimate, not a payroll or tax calculation. Enter your own annual tax and monthly deductions; actual pay depends on your salary structure, tax regime, PF, gratuity, benefits and employer policy.</p>
    </section>
  </ToolLayout>
}

export function OfferComparison() {
  const [offers,setOffers] = useState([{name:'Offer A',ctc:'1200000',fixed:'1000000',variable:'200000',deductions:'2000'},{name:'Offer B',ctc:'1400000',fixed:'1050000',variable:'350000',deductions:'2500'}])
  const update = (i:number,key:string,value:string) => setOffers(old=>old.map((o,index)=>index===i?{...o,[key]:value}:o))
  const valid = offers.every(o=>[o.ctc,o.fixed,o.variable,o.deductions].every(v=>v.trim()!==''&&Number.isFinite(Number(v))&&Number(v)>=0)&&number(o.fixed)+number(o.variable)<=number(o.ctc))
  return <ToolLayout title="Job Offer Comparison" description="Compare two compensation packages using fixed pay, variable pay and your own monthly deduction estimates.">
    <section className="tool-panel calc-panel"><div className="offer-grid">{offers.map((offer,i)=><div className="offer-card" key={offer.name}><h2>{offer.name}</h2><Field label="Annual CTC (₹)" value={offer.ctc} onChange={v=>update(i,'ctc',v)} min="0"/><Field label="Annual fixed pay (₹)" value={offer.fixed} onChange={v=>update(i,'fixed',v)} min="0"/><Field label="Annual variable pay (₹)" value={offer.variable} onChange={v=>update(i,'variable',v)} min="0"/><Field label="Monthly deductions (₹)" value={offer.deductions} onChange={v=>update(i,'deductions',v)} min="0"/><Result label="Indicative monthly fixed pay after entered deductions" value={money(number(offer.fixed)/12-number(offer.deductions))}/></div>)}</div>
      {!valid && <p className="tool-error" role="alert">Enter valid non-negative amounts. Fixed plus variable pay must not exceed CTC.</p>}
      <p className="privacy-note">Comparison excludes unentered tax, joining/retention bonuses, equity, insurance and benefits. Compare role, location, growth and conditions as well as compensation.</p>
    </section>
  </ToolLayout>
}

const zones = ['Asia/Kolkata','Asia/Dubai','Asia/Singapore','Asia/Tokyo','Europe/London','Europe/Paris','America/New_York','America/Los_Angeles','Australia/Sydney','UTC']
function zonedDateToUtc(date:string,time:string,zone:string) {
  const [year,month,day]=date.split('-').map(Number),[hour,minute]=time.split(':').map(Number)
  const desired=Date.UTC(year,month-1,day,hour,minute)
  let guess=desired
  for(let i=0;i<4;i++){
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(guess))
    const get=(type:string)=>Number(parts.find(p=>p.type===type)?.value)
    const represented=Date.UTC(get('year'),get('month')-1,get('day'),get('hour'),get('minute'))
    guess += desired-represented
  }
  return new Date(guess)
}
export function MeetingTimeCalculator() {
  const [date,setDate]=useState(new Date().toISOString().slice(0,10))
  const [time,setTime]=useState('09:00')
  const [from,setFrom]=useState('Asia/Kolkata')
  const [to,setTo]=useState('Europe/London')
  const converted=useMemo(()=>{try{return date&&time?zonedDateToUtc(date,time,from):null}catch{return null}},[date,time,from])
  const display=converted?new Intl.DateTimeFormat('en-GB',{timeZone:to,dateStyle:'full',timeStyle:'short'}).format(converted):'—'
  const other=converted?new Intl.DateTimeFormat('en-GB',{timeZone:from,timeZoneName:'short'}).format(converted):''
  return <ToolLayout title="Meeting Time Calculator" description="Convert a meeting date and time between common time zones, including daylight-saving changes.">
    <section className="tool-panel calc-panel"><div className="calc-grid"><Field label="Meeting date" type="date" value={date} onChange={setDate}/><Field label="Meeting time" type="time" value={time} onChange={setTime}/></div><div className="calc-grid"><SelectField label="From time zone" value={from} onChange={setFrom}>{zones.map(z=><option key={z}>{z}</option>)}</SelectField><SelectField label="Convert to" value={to} onChange={setTo}>{zones.map(z=><option key={z}>{z}</option>)}</SelectField></div>
      <Result label={to} value={display} note={other ? `Source time: ${other}` : undefined}/><p className="privacy-note">Uses your browser's time-zone database. Ambiguous or nonexistent local times during daylight-saving transitions may need manual verification.</p>
    </section>
  </ToolLayout>
}
