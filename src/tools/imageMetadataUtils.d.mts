export const MAX_METADATA_INPUT_BYTES: number
export const SUPPORTED_METADATA_IMAGE_TYPES: readonly string[]
export function validateMetadataImage(file: { type: string; size: number }): { mimeType: string; extension: 'jpg' | 'png' | 'webp' }
export function metadataOutputFilename(filename: string, extension: 'jpg' | 'png' | 'webp'): string
