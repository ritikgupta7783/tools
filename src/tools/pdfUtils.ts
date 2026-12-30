import { PDFDocument } from 'pdf-lib'

export const MAX_PDF_BYTES = 50 * 1024 * 1024
export const MAX_PDF_FILES = 20

export type ValidatedPdf = { file: File; bytes: Uint8Array }

export async function validatePdf(file: File): Promise<ValidatedPdf> {
  if (file.size === 0) throw new Error(`${file.name} is empty.`)
  if (file.size > MAX_PDF_BYTES) throw new Error(`${file.name} is larger than the 50 MB per-file limit.`)
  const bytes = new Uint8Array(await file.slice(0, 5).arrayBuffer())
  if (new TextDecoder().decode(bytes) !== '%PDF-') throw new Error(`${file.name} is not a valid PDF file.`)
  return { file, bytes: new Uint8Array(await file.arrayBuffer()) }
}

export async function readPdfPageCount(bytes: Uint8Array): Promise<number> {
  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: false })
  return pdf.getPageCount()
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function safeFilename(name: string) {
  return name.replace(/\.pdf$/iu, '').replace(/[^a-z0-9-_]+/giu, '-').replace(/^-+|-+$/gu, '').slice(0, 70) || 'document'
}
