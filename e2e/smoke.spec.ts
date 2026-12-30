import { expect, test } from '@playwright/test'

test('homepage renders searchable tool catalogue', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Useful tools. Simply done.' })).toBeVisible()
  const search = page.getByRole('searchbox', { name: 'Search tools' })
  await search.fill('metadata')
  await expect(page.getByRole('link', { name: /Image Metadata Remover/ })).toBeVisible()
  await expect(page.getByText('1 tool found')).toBeVisible()
})

test('metadata remover route renders its local-processing interface', async ({ page }) => {
  await page.goto('/tools/image-metadata-remover')
  await expect(page.getByRole('heading', { name: 'Image Metadata Remover' })).toBeVisible()
  await expect(page.getByText('JPG, PNG or WebP · up to 25 MB')).toBeVisible()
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
