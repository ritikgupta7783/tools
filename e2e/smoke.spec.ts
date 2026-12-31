import { expect, test } from '@playwright/test'
import { PDFDocument } from 'pdf-lib'

const tinyPng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg==',
  'base64',
)

async function makePdf(label: string) {
  const document = await PDFDocument.create()
  const page = document.addPage([300, 200])
  page.drawText(label, { x: 30, y: 100 })
  return Buffer.from(await document.save())
}

test('homepage renders a searchable tool catalogue', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Useful tools. Simply done.' })).toBeVisible()
  await expect(page.getByText('71 available tools')).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Popular tools' }).getByRole('link', { name: 'Bulk QR generator' })).toHaveAttribute('href', '/tools/qr-batch-generator')
  await expect(page.getByRole('navigation', { name: 'Popular tools' }).getByRole('link', { name: 'Word to PDF' })).toHaveAttribute('href', '/tools/word-to-pdf')
  await expect(page.getByRole('navigation', { name: 'Popular tools' }).getByRole('link', { name: 'PDF to Word' })).toHaveAttribute('href', '/tools/pdf-to-word')
  const search = page.getByRole('searchbox', { name: 'Search tools' })
  await search.fill('remove exif')
  await expect(page.getByRole('link', { name: /Image Metadata Remover/ })).toBeVisible()
})

test('metadata remover page renders its local-processing interface', async ({ page }) => {
  await page.goto('/tools/image-metadata-remover')
  await expect(page.getByRole('heading', { level: 1, name: 'Image Metadata Remover' })).toBeVisible()
  await expect(page.getByText('JPG, PNG or WebP · up to 25 MB')).toBeVisible()
  await expect(page.locator('script#tool-structured-data')).toHaveCount(1)
  await expect(page.getByText(/Files are processed locally/)).toBeVisible()
})

test('metadata remover rejects unsupported file types', async ({ page }) => {
  await page.goto('/tools/image-metadata-remover')
  await page.locator('input[type="file"]').setInputFiles({
    name: 'notes.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('not an image'),
  })
  await expect(page.getByRole('alert')).toHaveText('Choose a JPG, PNG or WebP image.')
})

test('image compressor creates and downloads a real image file', async ({ page }) => {
  await page.goto('/tools/image-compressor')
  await page.locator('input[type="file"]').setInputFiles({
    name: 'tiny.png',
    mimeType: 'image/png',
    buffer: tinyPng,
  })
  await expect(page.getByText('tiny.png')).toBeVisible()
  await page.getByRole('button', { name: 'Compress image' }).click()
  await expect(page.getByText('Processed image')).toBeVisible()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: /Download image/ }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('tiny-png-optimized.jpg')
  const stream = await download.createReadStream()
  if (!stream) throw new Error('Browser did not provide the downloaded image stream.')
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(Buffer.from(chunk))
  const output = Buffer.concat(chunks)
  expect(output.length).toBeGreaterThan(100)
  expect(output.subarray(0, 3).toString('hex')).toBe('ffd8ff')
})

test('PDF merge creates a valid two-page PDF download', async ({ page }) => {
  const firstPdf = await makePdf('First test page')
  const secondPdf = await makePdf('Second test page')
  await page.goto('/tools/merge-pdf')
  await page.locator('input[type="file"]').setInputFiles([
    { name: 'first.pdf', mimeType: 'application/pdf', buffer: firstPdf },
    { name: 'second.pdf', mimeType: 'application/pdf', buffer: secondPdf },
  ])
  await expect(page.getByText('first.pdf')).toBeVisible()
  await expect(page.getByText('second.pdf')).toBeVisible()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Merge PDF' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('merged-document.pdf')
  const stream = await download.createReadStream()
  if (!stream) throw new Error('Browser did not provide the merged PDF stream.')
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(Buffer.from(chunk))
  const output = Buffer.concat(chunks)
  expect(output.subarray(0, 5).toString()).toBe('%PDF-')
  const merged = await PDFDocument.load(output)
  expect(merged.getPageCount()).toBe(2)
})

test('browser-only calculator routes render and calculate GST and percentages', async ({ page }) => {
  await page.goto('/tools/gst-calculator')
  await expect(page.getByRole('heading', { level: 1, name: 'GST Calculator' })).toBeVisible()
  await expect(page.getByText('₹180.00')).toBeVisible()
  await expect(page.getByText('₹1,180.00')).toBeVisible()

  await page.goto('/tools/percentage-calculator')
  await expect(page.getByRole('heading', { level: 1, name: 'Percentage Calculator' })).toBeVisible()
  await expect(page.getByText('30', { exact: true })).toBeVisible()
})

test('other browser-only calculator routes render', async ({ page }) => {
  const routes = [
    ['/tools/age-calculator', 'Age Calculator'],
    ['/tools/unit-converter', 'Unit Converter'],
    ['/tools/salary-calculator', 'India Salary Calculator'],
    ['/tools/offer-comparison', 'Job Offer Comparison'],
    ['/tools/meeting-time-calculator', 'Meeting Time Calculator'],
  ] as const
  for (const [path, heading] of routes) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
  }
})

test('QR code and password generators work in the browser', async ({ page }) => {
  await page.goto('/tools/qr-code-generator')
  await expect(page.getByRole('heading', { level: 1, name: 'QR Code Generator' })).toBeVisible()
  await page.getByRole('button', { name: 'Generate QR code' }).click()
  await expect(page.getByRole('img', { name: 'Generated QR code' })).toBeVisible()

  await page.goto('/tools/password-generator')
  await expect(page.getByRole('heading', { level: 1, name: 'Password Generator' })).toBeVisible()
  await page.getByRole('button', { name: 'Generate password' }).click()
  const output = page.getByLabel('Generated password')
  await expect(output).toBeVisible()
  await expect(output).toHaveText(/^[A-Za-z0-9!@#$%&*_+=-]{16}$/)
})

test('Base64 encoder supports Unicode and reports invalid input', async ({ page }) => {
  await page.goto('/tools/base64')
  await expect(page.getByRole('heading', { level: 1, name: 'Base64 Encoder / Decoder' })).toBeVisible()
  const input = page.getByLabel('Input')
  await input.fill('Hello, नमस्ते 🌊')
  await page.getByRole('button', { name: 'Encode to Base64' }).click()
  await expect(page.locator('.json-output')).toHaveText('SGVsbG8sIOCkqOCkruCkuOCljeCkpOClhyDwn4yK')
  await page.getByRole('button', { name: 'Decode' }).click()
  await input.fill('SGVsbG8sIOCkqOCkruCkuOCljeCkpOClhyDwn4yK')
  await page.getByRole('button', { name: 'Decode Base64' }).click()
  await expect(page.locator('.json-output')).toHaveText('Hello, नमस्ते 🌊')
  await input.fill('not base64!')
  await page.getByRole('button', { name: 'Decode Base64' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
})

test('URL encoder and decoder process URL components', async ({ page }) => {
  await page.goto('/tools/url-encoder-decoder')
  await expect(page.getByRole('heading', { level: 1, name: 'URL Encoder / Decoder' })).toBeVisible()
  await page.getByLabel('Input').fill('hello world&x=1')
  await page.getByRole('button', { name: 'Encode URL' }).click()
  await expect(page.locator('.json-output')).toHaveText('hello%20world%26x%3D1')
  await page.getByLabel('Action').selectOption('decode')
  await page.getByLabel('Input').fill('bad%2')
  await page.getByRole('button', { name: 'Decode URL' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
})

test('UUID generator creates the requested number of valid v4 identifiers', async ({ page }) => {
  await page.goto('/tools/uuid-generator')
  await expect(page.getByRole('heading', { level: 1, name: 'UUID Generator' })).toBeVisible()
  await page.getByRole('button', { name: 'Generate UUIDs' }).click()
  const output = page.locator('.uuid-output')
  await expect(output).toBeVisible()
  const uuids = (await output.innerText()).split('\n')
  expect(uuids).toHaveLength(5)
  for (const uuid of uuids) expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
})


test('HTML formatter formats markup in the browser', async ({ page }) => {
  await page.goto('/tools/html-formatter')
  await expect(page.getByRole('heading', { level: 1, name: 'HTML Formatter' })).toBeVisible()
  await page.getByLabel('INPUT HTML').fill('<main><h1>Hello</h1><p>World</p></main>')
  await page.getByRole('button', { name: 'Format HTML' }).click()
  await expect(page.locator('.code-tool-output')).toContainText('<main>')
  await expect(page.locator('.code-tool-output')).toContainText('  <h1>Hello</h1>')
})

test('CSS and JavaScript minifiers process code in the browser', async ({ page }) => {
  await page.goto('/tools/css-minifier')
  await expect(page.getByRole('heading', { level: 1, name: 'CSS Minifier' })).toBeVisible()
  await page.getByLabel('INPUT CSS').fill('body { color: red; margin: 0; }')
  await page.getByRole('button', { name: 'Minify CSS' }).click()
  await expect(page.locator('.code-tool-output')).toContainText('body{color:red;margin:0}')

  await page.goto('/tools/javascript-minifier')
  await expect(page.getByRole('heading', { level: 1, name: 'JavaScript Minifier' })).toBeVisible()
  await page.getByLabel('INPUT JAVASCRIPT').fill('function greet(name) { return "Hello " + name; }')
  await page.getByRole('button', { name: 'Minify JavaScript' }).click()
  await expect(page.locator('.code-tool-output')).toContainText('function greet')
  await expect(page.locator('.code-tool-output')).not.toContainText('return "Hello " + name;')
})


test('delete PDF pages creates a new PDF with selected pages removed', async ({ page }) => {
  const pdf = await makePdf('Delete page test')
  const document = await PDFDocument.load(pdf)
  document.addPage([300, 200]).drawText('Second page', { x: 30, y: 100 })
  document.addPage([300, 200]).drawText('Third page', { x: 30, y: 100 })
  const threePages = Buffer.from(await document.save())
  await page.goto('/tools/delete-pdf-pages')
  await page.locator('input[type="file"]').setInputFiles({ name: 'three-pages.pdf', mimeType: 'application/pdf', buffer: threePages })
  await expect(page.getByText('three-pages.pdf')).toBeVisible()
  await page.getByLabel('Pages to delete').fill('2')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Delete selected pages' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toContain('pages-removed.pdf')
  const stream = await download.createReadStream()
  if (!stream) throw new Error('Browser did not provide the PDF download stream.')
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(Buffer.from(chunk))
  const output = await PDFDocument.load(Buffer.concat(chunks))
  expect(output.getPageCount()).toBe(2)
})

test('add PDF page numbers creates a numbered PDF with the same page count', async ({ page }) => {
  const pdf = await makePdf('Page numbering test')
  const document = await PDFDocument.load(pdf)
  document.addPage([300, 200]).drawText('Second page', { x: 30, y: 100 })
  const twoPages = Buffer.from(await document.save())
  await page.goto('/tools/add-pdf-page-numbers')
  await page.locator('input[type="file"]').setInputFiles({ name: 'two-pages.pdf', mimeType: 'application/pdf', buffer: twoPages })
  await expect(page.getByText('two-pages.pdf')).toBeVisible()
  await page.getByLabel('Starting number').fill('5')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Add page numbers' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toContain('numbered.pdf')
  const stream = await download.createReadStream()
  if (!stream) throw new Error('Browser did not provide the PDF download stream.')
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(Buffer.from(chunk))
  const output = await PDFDocument.load(Buffer.concat(chunks))
  expect(output.getPageCount()).toBe(2)
})


test('PDF metadata viewer reads common document information fields', async ({ page }) => {
  const document = await PDFDocument.create()
  document.addPage([300, 200])
  document.setTitle('KeepToolkit metadata test')
  document.setAuthor('Test Author')
  document.setSubject('Metadata inspection')
  document.setKeywords(['keep', 'toolkit'])
  const bytes = Buffer.from(await document.save())
  await page.goto('/tools/pdf-metadata')
  await page.locator('input[type="file"]').setInputFiles({ name: 'metadata-test.pdf', mimeType: 'application/pdf', buffer: bytes })
  await page.getByRole('button', { name: 'View metadata' }).click()
  await expect(page.getByLabel('PDF metadata results')).toContainText('KeepToolkit metadata test')
  await expect(page.getByLabel('PDF metadata results')).toContainText('Test Author')
})

test('PDF metadata remover downloads a copy with standard fields cleared', async ({ page }) => {
  const document = await PDFDocument.create()
  document.addPage([300, 200])
  document.setTitle('Private document title')
  document.setAuthor('Private author')
  document.setSubject('Private subject')
  document.setKeywords(['private', 'sample'])
  const bytes = Buffer.from(await document.save())
  await page.goto('/tools/pdf-metadata')
  await page.locator('input[type="file"]').setInputFiles({ name: 'private.pdf', mimeType: 'application/pdf', buffer: bytes })
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Remove standard metadata' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toContain('metadata-removed.pdf')
  const stream = await download.createReadStream()
  if (!stream) throw new Error('Browser did not provide the PDF download stream.')
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(Buffer.from(chunk))
  const output = await PDFDocument.load(Buffer.concat(chunks))
  expect(output.getTitle()).toBeUndefined()
  expect(output.getAuthor()).toBeUndefined()
  expect(output.getSubject()).toBeUndefined()
  expect(output.getKeywords()).toBeUndefined()
})


test('PDF compressor creates a valid image-based PDF and reports the size', async ({ page }) => {
  const bytes = await makePdf('Compression test')
  await page.goto('/tools/compress-pdf')
  await page.locator('input[type="file"]').setInputFiles({ name: 'compress-me.pdf', mimeType: 'application/pdf', buffer: bytes })
  await expect(page.getByText('compress-me.pdf')).toBeVisible()
  await page.getByLabel('Compression level').selectOption('strong')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Compress PDF' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toContain('compressed.pdf')
  const stream = await download.createReadStream()
  if (!stream) throw new Error('Browser did not provide the PDF download stream.')
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(Buffer.from(chunk))
  const output = await PDFDocument.load(Buffer.concat(chunks))
  expect(output.getPageCount()).toBe(1)
  await expect(page.getByRole('status')).toContainText('Compression complete')
  await expect(page.locator('.privacy-note')).toContainText('Text will no longer be selectable or searchable')
})


test('document preparation resizes an uploaded application image and reports target size', async ({ page }) => {
  await page.goto('/tools/document-preparation')
  await page.locator('input[type="file"]').setInputFiles({ name: 'application-photo.png', mimeType: 'image/png', buffer: tinyPng })
  await expect(page.getByText('application-photo.png')).toBeVisible()
  await page.getByLabel('Width (px)').fill('120')
  await page.getByLabel('Height (px)').fill('160')
  await page.getByLabel('Maximum size (KB, 0 = no limit)').fill('0')
  await page.getByRole('button', { name: 'Prepare this image' }).click()
  await expect(page.getByText(/120 × 160px/)).toBeVisible()
  await expect(page.getByText('File-size range met')).toBeVisible()
})


test('passport photo studio creates a standard multi-copy print sheet', async ({ page }) => {
  await page.goto('/tools/passport-photo-studio')
  await expect(page.getByRole('heading', { level: 1, name: 'Passport Photo Studio' })).toBeVisible()
  await page.locator('input[type="file"]').setInputFiles({ name: 'portrait.png', mimeType: 'image/png', buffer: tinyPng })
  await expect(page.getByText('portrait.png')).toBeVisible()
  await page.getByLabel('Photo dimensions').selectOption('2x2')
  await page.getByLabel('Number of copies').selectOption('2')
  await page.getByRole('button', { name: 'Prepare photo sheet' }).click()
  await expect(page.getByText('Print sheet ready')).toBeVisible()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download print sheet' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toContain('passport-photo-sheet-2x2-2-copies.jpg')
  const stream = await download.createReadStream()
  if (!stream) throw new Error('Browser did not provide the photo sheet download stream.')
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(Buffer.from(chunk))
  const bytes = Buffer.concat(chunks)
  expect(bytes.subarray(0, 3).toString('hex')).toBe('ffd8ff')
  await expect(page.getByText(/individual photo 600 × 600 px/)).toBeVisible()
})


test('signature studio exports a cleaned transparent PNG', async ({ page }) => {
  await page.goto('/tools/signature-thumb-studio')
  await expect(page.getByRole('heading', { level: 1, name: 'Signature & Thumb Impression Studio' })).toBeVisible()
  await page.locator('input[type="file"]').setInputFiles({ name: 'signature.png', mimeType: 'image/png', buffer: tinyPng })
  await expect(page.getByText('signature.png')).toBeVisible()
  await page.getByLabel('Remove light paper background and export transparent PNG').check()
  await page.getByRole('button', { name: 'Prepare this image' }).click()
  await expect(page.locator('.prep-result strong')).toBeVisible()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download', exact: true }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toContain('.png')
  const stream = await download.createReadStream()
  if (!stream) throw new Error('Browser did not provide the signature download stream.')
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(Buffer.from(chunk))
  const bytes = Buffer.concat(chunks)
  expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
})


test('image OCR exposes English and Hindi recognition controls', async ({ page }) => {
  await page.goto('/tools/image-ocr')
  await expect(page.getByRole('heading', { level: 1, name: 'Image to Text (OCR)' })).toBeVisible()
  await page.locator('input[type="file"]').setInputFiles({ name: 'printed-text.png', mimeType: 'image/png', buffer: tinyPng })
  await expect(page.getByText('printed-text.png')).toBeVisible()
  const language = page.getByLabel('Recognition language')
  await language.selectOption('hin')
  await expect(language).toHaveValue('hin')
  await language.selectOption('eng+hin')
  await expect(language).toHaveValue('eng+hin')
  await expect(page.getByRole('button', { name: 'Extract text' })).toBeEnabled()
  await expect(page.locator('.privacy-note')).toContainText('not sent to an OCR service')
})


test('PDF OCR exposes English and Hindi recognition controls', async ({ page }) => {
  await page.goto('/tools/pdf-ocr')
  await expect(page.getByRole('heading', { level: 1, name: 'PDF OCR — Extract Text from Scanned PDF' })).toBeVisible()
  const pdf = await makePdf('KeepToolkit OCR smoke test')
  await page.locator('input[type="file"]').setInputFiles({ name: 'scanned-document.pdf', mimeType: 'application/pdf', buffer: pdf })
  await expect(page.getByText('scanned-document.pdf')).toBeVisible()
  const language = page.getByLabel('Recognition language')
  await language.selectOption('hin')
  await expect(language).toHaveValue('hin')
  await language.selectOption('eng+hin')
  await expect(language).toHaveValue('eng+hin')
  await expect(page.getByRole('button', { name: 'Extract text from PDF' })).toBeEnabled()
  await expect(page.locator('.privacy-note')).toContainText('does not create a searchable PDF')
})


test('new text and developer tools expose functional controls and SEO guides', async ({ page }) => {
  const routes = [
    ['/tools/character-counter', 'Character Counter'],
    ['/tools/duplicate-line-remover', 'Duplicate Line Remover'],
    ['/tools/text-sorter', 'Text Sorter'],
    ['/tools/srt-to-txt', 'SRT to TXT Converter'],
    ['/tools/vtt-to-srt', 'VTT to SRT Converter'],
    ['/tools/jwt-decoder', 'JWT Decoder'],
    ['/tools/regex-tester', 'Regex Tester'],
  ] as const
  for (const [route, title] of routes) {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Frequently asked questions' })).toBeVisible()
    await expect.poll(() => page.title()).toContain(title)
  }
})

test('currency converter requires a sourced rate and exposes its reference source', async ({ page }) => {
  await page.goto('/tools/currency-converter')
  await expect(page.getByRole('heading', { level: 1, name: 'Currency Converter' })).toBeVisible()
  await expect(page.getByText(/Frankfurter/).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Convert' })).toBeEnabled()
})


test('PDF redaction renders pages and requires a mark before export', async ({ page }) => {
  await page.goto('/tools/pdf-redaction')
  await expect(page.getByRole('heading', { level: 1, name: 'PDF Redaction Tool' })).toBeVisible()
  const pdf = await makePdf('Private sample text')
  await page.locator('input[type="file"]').setInputFiles({ name: 'sample.pdf', mimeType: 'application/pdf', buffer: pdf })
  await expect(page.getByText('1 pages')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Export redacted PDF' })).toBeEnabled()
  await page.getByRole('button', { name: 'Export redacted PDF' }).click()
  await expect(page.getByRole('alert')).toContainText('Draw at least one redaction area')
})


test('video compressor page explains its supported browser output and SEO guide', async ({ page }) => {
  await page.goto('/tools/video-compressor')
  await expect(page.getByRole('heading', { level: 1, name: 'Video Compressor' })).toBeVisible()
  await expect(page.getByText(/exports WebM only/i).first()).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Frequently asked questions' })).toBeVisible()
})


test('video to MP3 page has local-processing guidance and SEO FAQ content', async ({ page }) => {
  await page.goto('/tools/video-to-mp3')
  await expect(page.getByRole('heading', { level: 1, name: 'Video to MP3 Converter' })).toBeVisible()
  await expect(page.getByText(/processed locally in your browser/i).first()).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Frequently asked questions' })).toBeVisible()
})


test('PDF comparison identifies changed pages and exports a report', async ({ page }) => {
  await page.goto('/tools/pdf-compare')
  await expect(page.getByRole('heading', { level: 1, name: 'Compare PDF Files' })).toBeVisible()
  const original = await makePdf('Original contract amount 100')
  const updated = await makePdf('Updated contract amount 150')
  const inputs = page.locator('input[type="file"]')
  await inputs.nth(0).setInputFiles({ name: 'original.pdf', mimeType: 'application/pdf', buffer: original })
  await inputs.nth(1).setInputFiles({ name: 'updated.pdf', mimeType: 'application/pdf', buffer: updated })
  await page.getByRole('button', { name: 'Compare PDFs' }).click()
  await expect(page.getByText('1', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('Text changed')).toBeVisible()
  await expect(page.locator('.pdf-compare-details')).toBeVisible()
  await expect(page.locator('.pdf-compare-details')).toContainText('Added words')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download comparison report' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toContain('comparison.txt')
})


test('QR generator creates Wi-Fi and contact QR codes', async ({ page }) => {
  await page.goto('/tools/qr-code-generator')
  await expect(page.getByRole('heading', { level: 1, name: 'QR Code Generator' })).toBeVisible()
  await page.getByLabel('QR code type').selectOption('wifi')
  await page.getByLabel('Network name (SSID)').fill('Study Room')
  await page.getByLabel('Wi-Fi password').fill('sample-password')
  await page.getByRole('button', { name: 'Generate QR code' }).click()
  await expect(page.getByRole('img', { name: 'Generated QR code' })).toBeVisible()
  await page.getByLabel('QR code type').selectOption('contact')
  await page.getByLabel('Full name').fill('Sample Student')
  await page.getByLabel('Email address').fill('student@example.com')
  await page.getByRole('button', { name: 'Generate QR code' }).click()
  await expect(page.getByRole('img', { name: 'Generated QR code' })).toBeVisible()
})


test('bulk QR generator reads CSV and downloads a ZIP of PNG codes', async ({ page }) => {
  await page.goto('/tools/qr-batch-generator')
  await expect(page.getByRole('heading', { level: 1, name: 'Bulk QR Code Generator' })).toBeVisible()
  await page.locator('input[type="file"]').setInputFiles({
    name: 'links.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('label,value\nWebsite,https://example.com\nSupport,https://example.com/help'),
  })
  await expect(page.getByText('links.csv · 2 QR codes queued')).toBeVisible()
  await page.getByRole('button', { name: 'Generate QR batch' }).click()
  await expect(page.getByText('2 QR codes generated')).toBeVisible()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: /Download all PNGs/ }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('keeptoolkit-qr-batch.zip')
})


test('visual PDF comparison highlights rendered page differences', async ({ page }) => {
  await page.goto('/tools/pdf-visual-compare')
  await expect(page.getByRole('heading', { level: 1, name: 'Visual PDF Comparison' })).toBeVisible()
  const original = await makePdf('Original page visual content')
  const updated = await makePdf('Updated page with different content')
  const inputs = page.locator('input[type="file"]')
  await inputs.nth(0).setInputFiles({ name: 'before.pdf', mimeType: 'application/pdf', buffer: original })
  await inputs.nth(1).setInputFiles({ name: 'after.pdf', mimeType: 'application/pdf', buffer: updated })
  await page.getByRole('button', { name: 'Compare page appearance' }).click()
  await expect(page.getByText('Visual difference', { exact: true })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Visual difference map for page 1' })).toBeVisible()
})


test('QR generator validates and creates calendar event QR codes', async ({ page }) => {
  await page.goto('/tools/qr-code-generator')
  await page.getByLabel('QR code type').selectOption('event')
  await page.getByLabel('Event title').fill('Project review')
  await page.getByLabel('Starts').fill('2027-01-12T10:00')
  await page.getByLabel('Ends').fill('2027-01-12T11:00')
  await page.getByLabel('Location (optional)').fill('NIT Silchar')
  await page.getByRole('button', { name: 'Generate QR code' }).click()
  await expect(page.getByRole('img', { name: 'Generated QR code' })).toBeVisible()
})

test('Word to PDF converts a DOCX document into a PDF download', async ({ page }) => {
  const { Document, Packer, Paragraph } = await import('docx')
  const source = await Packer.toBuffer(new Document({ sections: [{ children: [new Paragraph('KeepToolkit Word conversion smoke test'), new Paragraph('Second paragraph must also be present.')] }] }))
  await page.goto('/tools/word-to-pdf')
  await expect(page.getByRole('heading', { level: 1, name: 'Word to PDF' })).toBeVisible()
  await page.locator('input[type="file"]').setInputFiles({
    name: 'sample.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    buffer: Buffer.from(source),
  })
  const downloadPromise = page.waitForEvent('download', { timeout: 45000 })
  await page.getByRole('button', { name: 'Convert to PDF' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('sample.pdf')
  const stream = await download.createReadStream()
  if (!stream) throw new Error('Browser did not provide the converted PDF stream.')
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(Buffer.from(chunk))
  const output = Buffer.concat(chunks)
  expect(output.subarray(0, 5).toString()).toBe('%PDF-')
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  const converted = await pdfjs.getDocument({ data: new Uint8Array(output), disableWorker: true }).promise
  const pdfPage = await converted.getPage(1)
  const text = await pdfPage.getTextContent()
  const extracted = text.items.map(item => 'str' in item ? item.str : '').join(' ')
  expect(extracted).toContain('KeepToolkit Word conversion smoke test')
  expect(extracted).toContain('Second paragraph must also be present.')
  await converted.destroy()
})

test('PDF to Word extracts selectable PDF text into a DOCX download', async ({ page }) => {
  const source = await makePdf('KeepToolkit PDF conversion smoke test')
  await page.goto('/tools/pdf-to-word')
  await expect(page.getByRole('heading', { level: 1, name: 'PDF to Word' })).toBeVisible()
  await page.locator('input[type="file"]').setInputFiles({
    name: 'sample.pdf',
    mimeType: 'application/pdf',
    buffer: source,
  })
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Convert to Word' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('sample.docx')
  const stream = await download.createReadStream()
  if (!stream) throw new Error('Browser did not provide the converted DOCX stream.')
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(Buffer.from(chunk))
  expect(Buffer.concat(chunks).subarray(0, 2).toString()).toBe('PK')
})
