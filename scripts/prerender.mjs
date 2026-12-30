import { createServer } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import console from 'node:console'
import { URL } from 'node:url'

const root = process.cwd()
const dist = path.join(root, 'dist')
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] }, ssr: { noExternal: ['react-router'] } })

try {
  const [{ renderPath }, { catalogue }, { toolGuides }] = await Promise.all([
    server.ssrLoadModule('/src/prerender.tsx'),
    server.ssrLoadModule('/src/catalogue.ts'),
    server.ssrLoadModule('/src/toolGuides.ts'),
  ])
  const template = await readFile(path.join(dist, 'index.html'), 'utf8')
  if (!template.includes('<div id="root"></div>')) throw new Error('The production HTML template is missing the expected React root.')
  const tools = catalogue.flatMap(category => category.tools.filter(tool => tool.status === 'available'))
  const pages = [
    { path: '/', title: 'Free Online Tools for PDF, Images, Text & More | KeepToolkit', description: 'Use free online PDF, image, text and developer tools. Merge PDFs, resize and compress images, format JSON and more. Private browser-based processing with no sign-up.' },
    ...tools.map(tool => {
      const rawDescription = `${tool.description} Free browser tool. No sign-up required.`.replace(/\\s+/gu, ' ').trim()
      const description = rawDescription.length <= 155 ? rawDescription : `${rawDescription.slice(0, 152).replace(/\\s+\\S*$/u, '')}…`
      return { path: `/tools/${tool.slug}`, title: `${tool.name} | KeepToolkit`, description }
    }),
  ]
  const configuredSiteUrl = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://tools-theta-neon.vercel.app')).replace(/\/$/u, '')
  if (configuredSiteUrl) {
    const parsedSiteUrl = new URL(configuredSiteUrl)
    if (parsedSiteUrl.protocol !== 'https:' || parsedSiteUrl.pathname !== '/' || parsedSiteUrl.search || parsedSiteUrl.hash) {
      throw new Error('SITE_URL must be the HTTPS origin of the production domain, without a path, query or hash.')
    }
  }
  const siteUrl = configuredSiteUrl
  const escapeHtml = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  for (const page of pages) {
    const markup = await renderPath(page.path)
    if (!markup.includes('<h1')) throw new Error(`Prerendered page ${page.path} is missing its main heading.`)
    if (page.path !== '/' && !markup.includes('Frequently asked questions')) throw new Error(`Prerendered tool page ${page.path} is missing its unique guide and FAQs.`)
    const canonical = siteUrl ? `<link rel="canonical" href="${siteUrl}${page.path}" />` : ''
    const slug = page.path.split('/').at(-1)
    const guide = slug ? toolGuides[slug] : undefined
    const structuredData = page.path === '/'
      ? { '@context': 'https://schema.org', '@type': 'WebSite', name: 'KeepToolkit', description: page.description, url: siteUrl || undefined }
      : {
          '@context': 'https://schema.org',
          '@graph': [
            { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl ? siteUrl + '/' : undefined }, { '@type': 'ListItem', position: 2, name: page.title.replace(' | KeepToolkit', ''), item: siteUrl ? siteUrl + page.path : undefined }] },
            { '@type': 'SoftwareApplication', name: page.title.replace(' | KeepToolkit', ''), applicationCategory: 'UtilitiesApplication', operatingSystem: 'Web', description: page.description, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, url: siteUrl ? siteUrl + page.path : undefined },
            ...(guide ? [{ '@type': 'FAQPage', mainEntity: guide.faqs.map(faq => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })) }] : []),
          ],
        }
    const schemaId = page.path === '/' ? 'site-structured-data' : 'tool-structured-data'
    const head = `<title>${escapeHtml(page.title)}</title><meta name="description" content="${escapeHtml(page.description)}" /><meta property="og:title" content="${escapeHtml(page.title)}" /><meta property="og:description" content="${escapeHtml(page.description)}" /><meta property="og:type" content="website" /><meta name="twitter:card" content="summary" /><meta name="twitter:title" content="${escapeHtml(page.title)}" /><meta name="twitter:description" content="${escapeHtml(page.description)}" /><meta property="og:url" content="${escapeHtml(siteUrl + page.path)}" />${canonical}<script id="${schemaId}" type="application/ld+json">${JSON.stringify(structuredData)}</script>`
    let html = template.replace(/<title>.*?<\/title>/su, '').replace(/<meta name="description"[^>]*>/u, '')
    html = html.replace('</head>', `${head}</head>`).replace('<div id="root"></div>', `<div id="root">${markup}</div>`)
    const output = page.path === '/' ? path.join(dist, 'index.html') : path.join(dist, page.path.slice(1), 'index.html')
    await mkdir(path.dirname(output), { recursive: true })
    await writeFile(output, html)
  }
  if (siteUrl) {
    const entries = pages.map(page => `  <url><loc>${escapeHtml(siteUrl + page.path)}</loc></url>`).join('\n')
    await writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`)
    await writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`)
  } else {
    console.warn('SITE_URL is not set; canonical URLs and sitemap.xml will be added when the production domain is configured.')
  }
  console.log(`Prerendered ${pages.length} public pages.`)
} finally {
  await server.close()
}
