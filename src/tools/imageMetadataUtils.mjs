export const MAX_METADATA_INPUT_BYTES = 25 * 1024 * 1024
export const SUPPORTED_METADATA_IMAGE_TYPES = Object.freeze(['image/jpeg', 'image/png', 'image/webp'])

export function validateMetadataImage(file) {
  if (!file || typeof file.type !== 'string' || !SUPPORTED_METADATA_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Choose a JPG, PNG or WebP image.')
  }
  if (!Number.isFinite(file.size) || file.size <= 0) throw new Error('The selected image is empty or invalid.')
  if (file.size > MAX_METADATA_INPUT_BYTES) throw new Error('The input image must be 25 MB or smaller.')
  return { mimeType: file.type, extension: file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp' }
}

export function metadataOutputFilename(filename, extension) {
  const base = String(filename || 'image').replace(/\\.[^.]+$/, '').replace(/[^a-z0-9_-]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'image'
  return base + '-metadata-removed.' + extension
}
