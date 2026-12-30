# Research and Product Decisions

**Research snapshot:** 30 December 2026. Re-check policies, package versions, library maintenance and API availability immediately before implementation. This is a product/technical research brief, not a measured market-size report or legal advice.

## 1. Executive findings
1. A broad utility website is feasible as a static React application for many common tools. Image, PDF, text, developer and productivity utilities can often run locally.
2. The differentiator should be low-friction discovery and completion, not a huge count of low-quality tools.
3. The homepage should expose the complete catalogue directly. Search accelerates discovery but does not replace visible categories.
4. PDF and image categories are competitive. Focus on speed, privacy, target-size workflows, mobile usability and connected workflows.
5. YouTube and Instagram downloaders have platform, copyright, permission and access-control constraints. Do not implement arbitrary scraping or bypass mechanisms.
6. Official YouTube caption download is not a general public-video transcript endpoint: it requires authorization to edit the caption track.
7. SEO needs useful tool pages, crawlable links, meaningful initial HTML/prerendering and distinct help content. Hundreds of near-identical pages are not a strategy.

## 2. Competitor landscape
This is a positioning scan of official product pages and project documentation, not a full UX teardown or price audit.

### iLovePDF — https://www.ilovepdf.com/
Broad PDF toolbox: merge, split, compress, convert, rotate and related tasks. This validates the one-tool-per-task model and confirms PDF is competitive.
Implication: basic merge/compress is not a differentiator. Win on immediate access, clear limits, privacy, mobile usability and task-specific flows.

### Smallpdf — https://smallpdf.com/
Major all-in-one PDF product and benchmark for clarity, quality and trust. Revisit current tool set, free limits, account requirements and privacy disclosures during a manual competitor review.

### Squoosh — https://squoosh.app/
Project: https://github.com/GoogleChromeLabs/squoosh
Demonstrates browser-first image optimization and local processing. Reference for preview, codec choices and privacy positioning. Do not claim all files are local unless each implementation proves it.

### PDF.js and pdf-lib
- PDF.js: https://mozilla.github.io/pdf.js/
- pdf-lib: https://pdf-lib.js.org/
PDF.js provides browser PDF viewing/rendering. pdf-lib supports creating/modifying PDFs in JavaScript. Validate each operation and edge case; neither is a universal solution for every compression/conversion task.

## 3. Product differentiation hypothesis: Document Preparation Workspace
A connected workflow:
1. Resize a photo.
2. Compress to a target size.
3. Crop/prepare a signature.
4. Combine scans into a PDF.
5. Reorder pages.
6. Download the final file.

This is more differentiated than disconnected generic tools, especially for students and applicants. Do not advertise official exam dimensions or guaranteed acceptance without checking current official instructions.

## 4. Search trend data interpretation
Earlier project discussions included Google Trends-style CSV exports. Those showed relative interest for queries such as "ai", "ai tools", "google tools" and "pdf tools". Values were relative interest, not monthly search volumes.

A Trends score is not search count. A percentage rise on a small baseline does not prove a large opportunity. Missing a keyword from a top list does not prove zero demand. Do not put third-party keyword estimates into forecasts as verified Google Ads volumes. Validate demand with Search Console and credible keyword research after launch.

## 5. Technical feasibility matrix

| Feature | Initial approach | Main caveat |
|---|---|---|
| Image resize/compress/convert | Browser Canvas/ImageBitmap | Format, EXIF, memory and quality |
| Target-KB compression | Iterative browser encoding | Exact byte target may be impossible at acceptable quality |
| PDF merge/split/reorder | pdf-lib | Encrypted/malformed PDFs and memory |
| PDF preview | PDF.js | Worker configuration and large-file performance |
| PDF compression | Validate algorithm/library | Re-saving alone may not meaningfully compress |
| QR code | Local library | Payload length and output quality |
| Password generation | Web Crypto | Secure randomness required |
| Timers | Browser APIs | Background throttling and closed-browser limitations |
| Text/JSON/encoding | Local JavaScript | Malformed/large input |
| Live currency converter | External rate provider + client-side conversion | Coverage, freshness, quotas, attribution, indicative-rate caveat and provider terms |
| YouTube metadata | Official API where allowed | API key, quota and terms |
| YouTube video download | Restricted | API policy requires prior written approval for enabling audiovisual downloads |
| YouTube caption download | Authorized captions API workflow | Permission to edit caption track |
| Public YouTube transcript | Restricted/conditional | Official caption download is not general public access |
| Instagram media APIs | Authorized professional-account use cases | Meta permissions; not general consumer downloader |
| Instagram Reel downloader | Restricted pending rights/API approval | No scraping, control bypass or unauthorized redistribution |
| Video conversion | User-provided authorized file | High memory/CPU and codec compatibility |
| Background removal | Approved API or vetted local model | Cost, latency, privacy and licensing |
| AI summarization | Approved provider/API | Cost, rate limits and disclosure |

## 6. Official documentation findings
- React Router documents build-time prerendering of static routes. It can combine interactive React with meaningful initial HTML. Test deployment compatibility before building all pages.
- Google describes crawling, rendering and indexing as distinct stages for JavaScript sites. Provide crawlable links, meaningful initial content, metadata and prerendering for key routes.
- YouTube developer policies prohibit API clients from enabling downloads/imports/backups/storing copies of audiovisual content without prior written approval. The official caption download endpoint requires permission to edit captions.
- Instagram API is designed around documented account/permission scopes, not arbitrary consumer-account downloads. A public Reel URL is not itself permission to download/redistribute.
- MDN File/Blob and object URL APIs support browser-local processing. Revoke temporary object URLs.
- Web Workers can move CPU-heavy work off the UI thread; OffscreenCanvas is available in supported browsers. Feature-detect.
- OWASP recommends allowlisted extensions, actual file-type validation, generated filenames, file-size limits and layered controls.
- Google identifies misleading functionality and scaled content abuse as spam risks. Do not create fake tool controls or low-value near-duplicate pages.

## 7. Recorded product decisions

| Decision | Direction | Reason |
|---|---|---|
| Homepage | Full visible catalogue grouped by category | Direct access requirement |
| Navigation | Search + visible sections | Minimize clicks |
| Visual style | Monochrome, clean, restrained | Product direction |
| Backend | None for MVP | Initial tools are mostly client-side |
| Database | None for MVP | No accounts/cloud history |
| File privacy | Local by default | Reduce exposure and hosting cost |
| SEO | Prerender public routes | Better initial HTML/crawlability |
| Tool status | Explicit availability state | Prevent fake functionality |
| Media downloaders | Restricted pending approval | Terms, rights and uncertainty |
| Currency converter | Live fiat rates from a vetted provider | Never invent rates; show source and update time; clarify indicative rates |
| First release | Small, tested tool set | Reliability over catalogue size |

### Currency converter provider evaluation
The product should support the broadest practical set of current fiat currencies offered by the chosen provider, not claim universal coverage. Compare candidate providers for ISO currency coverage, rate update cadence, timestamp semantics, historical-data needs, commercial use, attribution, caching/redistribution rights, CORS, uptime, rate limits, free-tier restrictions and pricing. Prefer a provider with a clear timestamp and documented commercial terms. A provider's free tier is not automatically suitable for a public monetized website. Keep provider selection open until these checks are completed.

Rates displayed by the tool are reference/indicative rates, not guaranteed bank, card, remittance or cash-exchange quotes. The site does not initiate transactions. Crypto is excluded from the initial fiat converter scope.

## 8. Open questions
Final brand/domain; hosting provider/budget; tested file-size limits; ad policy/placement; permitted transcript provider; whether a backend is justified; future language support.

## 9. Primary sources

### Framework/build
- Vite guide: https://vite.dev/guide/
- Vite build: https://vite.dev/guide/build
- React Router modes: https://reactrouter.com/start/modes
- React Router prerendering: https://reactrouter.com/how-to/pre-rendering
- React Router rendering: https://reactrouter.com/start/framework/rendering

### Browser capabilities
- MDN File API: https://developer.mozilla.org/en-US/docs/Web/API/File_API
- MDN File: https://developer.mozilla.org/en-US/docs/Web/API/File
- MDN Blob: https://developer.mozilla.org/en-US/docs/Web/API/Blob
- MDN createObjectURL: https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static
- MDN OffscreenCanvas: https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas

### Libraries
- pdf-lib: https://pdf-lib.js.org/
- PDF.js: https://mozilla.github.io/pdf.js/
- Squoosh: https://github.com/GoogleChromeLabs/squoosh

### Platform policies
- YouTube captions guide: https://developers.google.com/youtube/data/guides/implementation/captions
- YouTube captions.download: https://developers.google.com/youtube/data/reference/rest/v3/captions/download
- YouTube developer policies: https://developers.google.com/youtube/terms/developer-policies
- Instagram API docs: https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api

### Security/search
- OWASP File Upload Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
- Google JavaScript SEO: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- Google SEO Starter Guide: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- Google Search spam policies: https://developers.google.com/search/docs/essentials/spam-policies

### Competitors
- iLovePDF: https://www.ilovepdf.com/
- Smallpdf: https://smallpdf.com/
- Squoosh: https://squoosh.app/
