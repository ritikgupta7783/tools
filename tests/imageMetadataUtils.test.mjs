import test from 'node:test'
import assert from 'node:assert/strict'
import { MAX_METADATA_INPUT_BYTES, metadataOutputFilename, validateMetadataImage } from '../src/tools/imageMetadataUtils.mjs'

test('accepts supported raster formats and returns matching extensions', () => {
  assert.deepEqual(validateMetadataImage({ type: 'image/jpeg', size: 100 }), { mimeType: 'image/jpeg', extension: 'jpg' })
  assert.equal(validateMetadataImage({ type: 'image/png', size: 100 }).extension, 'png')
  assert.equal(validateMetadataImage({ type: 'image/webp', size: 100 }).extension, 'webp')
})

test('rejects unsupported types, empty files and oversized inputs', () => {
  assert.throws(() => validateMetadataImage({ type: 'image/gif', size: 100 }), /JPG, PNG or WebP/)
  assert.throws(() => validateMetadataImage({ type: 'image/png', size: 0 }), /empty or invalid/)
  assert.throws(() => validateMetadataImage({ type: 'image/jpeg', size: MAX_METADATA_INPUT_BYTES + 1 }), /25 MB/)
})

test('creates safe output filenames without the original extension', () => {
  assert.equal(metadataOutputFilename('My photo!!.jpeg', 'jpg'), 'My-photo-metadata-removed.jpg')
  assert.equal(metadataOutputFilename('---.png', 'png'), 'image-metadata-removed.png')
})
