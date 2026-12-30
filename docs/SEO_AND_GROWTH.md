# SEO and Growth Plan

## 1. Objective
Build durable organic visibility around useful tools and workflows, not mass-generated keyword pages. Every indexed route must offer a functioning tool, clear instructions, original information and a good user experience.

## 2. URL strategy
Use short, stable routes such as:
- /
- /tools/image-compressor
- /tools/image-resizer
- /tools/compress-image-50kb
- /tools/merge-pdf
- /tools/split-pdf
- /tools/pomodoro-timer
- /tools/json-formatter
- /tools/document-preparation
- /youtube-transcript only if compliant and genuinely supported.

Avoid duplicate URLs, keyword-stuffed slugs, query-string canonical pages, planned/restricted pages presented as functional, and near-identical pages that only swap a KB number without distinct value. The current catalogue has distinct 20KB, 50KB and 100KB target routes because each has its own search intent and instructions; keep them meaningfully differentiated and honest about size limits.

## 3. Rendering and indexability
- **Implemented:** prerender homepage and all available public tool routes at build time using React server rendering; static HTML is hydrated in the browser.
- Initial HTML includes title, description, H1, tool summary, visible instructions and internal links.
- Keep tool interaction hydrated client-side.
- Use crawlable anchors.
- Do not hide catalogue behind client-only search.
- **Implemented when `SITE_URL` is configured:** generate sitemap from the same registry, including only available routes. The production domain is not selected yet, so the current build intentionally does not invent canonical URLs or a sitemap host.
- **Implemented:** include robots.txt, per-route canonical tags when `SITE_URL` is set, and Open Graph/Twitter metadata.
- Add Open Graph/social metadata.
- Return correct 404 behavior where host supports it.
- Avoid accidental noindex.
- Test rendered HTML with URL Inspection and relevant structured-data tools.

References:
- https://reactrouter.com/how-to/pre-rendering
- https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics

## 4. Tool page content template
**Implemented on all 70 current available routes:** unique page titles/descriptions, tool H1, tool UI, concise use-case introduction, step-by-step instructions, tips and FAQs. The prerender script verifies that every available tool has a guide with FAQ content before writing its static HTML. Continue improving limits, supported formats, troubleshooting and related links as each tool is tested. Each page needs concise, unique and useful information:
1. What the tool does.
2. Who/what it is useful for.
3. Supported input/output formats.
4. Clear limits (file size, pages, dimensions, codecs).
5. Step-by-step instructions.
6. Data handling (local/remote).
7. Known limitations/troubleshooting.
8. FAQs based on real user confusion.
9. Related tools.

The tool itself appears near the top. Do not bury it under hundreds of words.

## 5. Structured data
Use structured data only when the page qualifies and markup matches visible content. Potential types: WebSite/Organization where appropriate; BreadcrumbList; SoftwareApplication only where accurate. Do not add FAQPage markup expecting rich results by default. Structured data is not a substitute for useful content. Validate markup with current Google tools.

## 6. Internal linking
Homepage links directly to every available tool. Each tool links to a few genuinely related tools. Workflow pages connect tasks (resize photo → compress target KB → image to PDF). Footer includes concise important links, not every synonym. Use breadcrumbs. Avoid repetitive links.

## 7. Content differentiation
Prioritize document preparation workflows; image dimensions/format/compression guidance; what happens when a KB target cannot be reached; PDF troubleshooting; browser-local privacy; Pomodoro/study guidance; developer tool explanations and security caveats.

Do not generate hundreds of generic descriptions. Google identifies scaled content abuse and misleading functionality as spam risks:
https://developers.google.com/search/docs/essentials/spam-policies

SEO Starter Guide:
https://developers.google.com/search/docs/fundamentals/seo-starter-guide

## 8. Analytics
Add GA4 or equivalent only after the site is stable and privacy disclosure is prepared.

Suggested events: tool_view, tool_search, tool_start, tool_complete, tool_error, download_result, favorite_add, favorite_remove.

Allowed parameters: tool id, category id, operation type, error class, broad device category and coarse size bucket where necessary. Never send file contents, names, text, image data, private URLs, tokens or passwords.

Track: homepage visit → search/category selection → tool view → action start → successful result.

## 9. Search Console and measurement
Verify domain in Google Search Console; submit sitemap; inspect homepage and priority routes; check indexing/crawl errors; review Core Web Vitals; monitor queries, impressions, clicks, CTR and landing pages; compare traffic with completion, not only pageviews; use feedback to identify failures.

Do not forecast traffic from relative Google Trends values. Use Search Console and credible keyword research after real impressions exist.

## 10. Performance
**Implemented:** PDF and image processing tools are lazy-loaded; current homepage JS is about 319.26 KB minified (about 100.48 KB gzip) in the CI build; the new cropper/photo-sheet code is a separate lazy-loaded chunk of about 11.81 KB (4.39 KB gzip). Continue to benchmark the full PDF workflow, worker downloads, responsive layouts, stable dimensions, fonts/assets and Core Web Vitals on mid-range Android and slower networks.

## 11. Growth sequence
1. Launch a small reliable tool set.
2. Ensure each tool completes its task.
3. Publish useful instructions/troubleshooting.
4. Submit sitemap and monitor Search Console.
5. Improve pages using real queries and failure patterns.
6. Add workflow tools where behavior supports them.
7. Expand only when quality and support can keep up.

## 12. SEO launch checklist
- [ ] Homepage and priority routes prerendered.
- [ ] Unique titles/descriptions.
- [ ] Canonicals correct.
- [ ] Sitemap contains canonical live pages only.
- [ ] robots.txt valid.
- [ ] Internal links crawlable.
- [ ] No dead tool routes.
- [ ] 404 behavior tested.
- [ ] Structured data validated where used.
- [ ] Search Console verified and sitemap submitted.
- [ ] Analytics payload reviewed for privacy.
- [ ] Mobile usability/Core Web Vitals checked.


## Current implementation snapshot
- The build generates 71 static pages: the homepage plus all 70 available tool pages. All catalogue entries previously marked Coming soon have been implemented and moved to available; only the three platform-restricted social downloader/transcript entries remain excluded from indexing.
- Each tool page has a unique title and description, a visible working interface, unique how-to content, tips, FAQs and contextual HTML links to related working tools and the full catalogue. SoftwareApplication and FAQPage structured data are emitted where the matching visible content exists; do not assume this guarantees a rich result.
- PDF, image, OCR, video and other heavy processing code is split into lazy-loaded chunks so the homepage does not download those tools up front. The MP3 conversion libraries are dynamically imported only after the user starts video-to-MP3 conversion.
- Run the production build with `SITE_URL=https://your-real-domain.example npm run build` after the final domain is selected. This generates absolute canonicals and `sitemap.xml`, and adds the sitemap reference to `robots.txt`.
- First-place rankings cannot be promised. The technical foundation is only one part; rankings must be earned through useful tools, query satisfaction, quality, reputation, relevant links and real Search Console feedback.


## Traffic measurement
Vercel Web Analytics is integrated using `@vercel/analytics/react`. Enable Web Analytics in the Vercel project dashboard and deploy the integration to begin collecting traffic. The generic React integration does not automatically track React Router client-side route transitions as distinct page views; use route-aware instrumentation only after validating the supported Vercel API and dashboard semantics. Never include tool input, file names, uploaded file content or sensitive values in analytics events.
