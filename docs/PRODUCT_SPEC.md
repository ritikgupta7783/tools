# Product Specification

## 1. Product summary
Working brand: **KeepToolkit** (domain and trademark clearance are still pending).

Build a fast, simple, all-in-one utility website for everyday tasks: documents, images, text, productivity, developer utilities and selected media workflows.

The differentiator is not the number of tools. It is the time between arriving and completing a task.

Core flow: Open website → locate tool immediately → use tool → receive result.

The homepage is a dashboard, not a marketing landing page or a category directory.

## 2. Target users and jobs
Initial audiences:
- Students and job applicants preparing documents, photographs and signatures.
- Everyday users who need quick PDF, image, text or calculation utilities.
- Developers who need formatting, encoding and debugging helpers.
- People studying or working who need timers, focus and planning utilities.
- Creators who need permitted caption/transcript and media metadata workflows.

Representative jobs:
- Compress an image to fit a file-size limit.
- Merge, split or convert a PDF without installing software.
- Start a Pomodoro session immediately.
- Format JSON or decode a JWT locally.
- Convert captions they are authorized to access into transcript or subtitle files.

Do not claim official exam/document dimensions unless verified against the current official notification. Presets must be editable and clearly sourced.

## 3. Product principles
- Utility-first, not content-first.
- Homepage contains the complete discoverable catalogue.
- No forced registration for basic tools.
- No unnecessary server upload.
- No fake "free", "instant" or "unlimited" claims.
- Show supported formats, file limits, privacy behavior and known limitations.
- Support modest phones and laptops.
- Consistent interaction patterns across tools.

## 4. Homepage and navigation
Homepage structure:
1. Compact header: wordmark, search and optional About/Help links.
2. Search field near the top, visible without scrolling on typical laptop and phone viewports.
3. All category sections directly on the homepage.
4. Each section contains compact, directly clickable tool links/cards.
5. Optional compact Popular row only if it does not push categories far below the fold.
6. Footer with legal pages, contact, sitemap link and selected direct tool links.

No separate "Browse by category" step. No category landing-page dependency. No large hero banner, carousel or mega-menu as primary discovery.

Responsive behavior:
- Desktop: category headings with compact 3–4-column tool grids.
- Tablet: 2–3 columns based on width.
- Mobile: 2 columns when labels remain readable; one column on very narrow screens.
- Keep every category and tool link in the page document.
- Search filters locally without a network request.
- Search aliases: "reduce photo size" finds Image Compressor; "focus timer" finds Pomodoro.
- Keyboard: Ctrl/Cmd+K focuses search; arrows move results; Enter opens; Escape clears/closes active search.
- Clearing search restores the complete catalogue.
- Use real anchor links with stable hrefs.
- Basic catalogue links should remain available in initial HTML if JavaScript fails.

## 5. Individual tool page
A direct working interface, not a sales page:
- Breadcrumb and H1.
- Concise explanation.
- Main interaction near the top.
- Settings and supported format/size information.
- Honest progress, success and actionable error states.
- Preview and download when relevant.
- Short instructions, limitations and troubleshooting.
- Related tools.
- Privacy note explaining local versus server processing.

Do not bury the working interface under long SEO copy.

## 6. Catalogue and availability states
Each tool has one status:
- Available: implemented and tested end-to-end.
- Beta: usable with clearly explained limits.
- Planned: not implemented; never present as working.
- Restricted: withheld pending legal/platform approval or technical validation.
- Retired: removed from navigation and sitemap.

Only Available and intentionally disclosed Beta tools may be promoted as usable. Planned/restricted items must not lead to fake forms or broken pages.

### A. PDF & Documents
Merge PDF; Split PDF; Compress PDF; Image to PDF; PDF to JPG; JPG to PDF; Rotate PDF; Delete PDF pages; Reorder PDF pages; Add page numbers; Extract PDF pages; PDF metadata viewer/remover; PDF OCR/searchable PDF; PDF redaction (secure content removal); PDF compare (text and visual).

### B. Image Tools
Image compressor; Image resizer; Compress image to 20KB; Compress image to 50KB; Compress image to 100KB; Passport photo resizer; Signature resizer; Signature background cleaner; Thumb impression cleaner; Passport photo print-sheet maker (4x6/A4); Bulk image resizer/compressor; Background remover; JPG to PNG; PNG to JPG; JPG to WebP; WebP to JPG; Image cropper; Image metadata remover.

For target-KB tools, treat the target as a maximum/goal, not a guaranteed exact byte count. Use iterative encoding and report when the target cannot be met without unacceptable quality or dimension changes. Let users choose whether dimensions may change.

### C. Video & Social Media
Instagram Reel downloader (Restricted pending approved method); Instagram video downloader (Restricted); YouTube video downloader (Restricted); YouTube Shorts downloader (Restricted); YouTube thumbnail viewer (separate permissions/rights review); Video to MP3 (only user-provided or otherwise authorized source files); Video compressor; Video format converter; Video metadata viewer.

Do not build scrapers, undocumented endpoint integrations or access-control bypasses. Video processing must be tested against actual browser codec support and memory limits.

### D. Transcript & Text
YouTube transcript generator (Restricted/conditional); Timestamped transcript; Subtitle downloader for captions the user owns or is authorized to retrieve; SRT to TXT; VTT to SRT; OCR text extraction (English/Hindi benchmark first); Word counter; Character counter; Text case converter; Duplicate-line remover; Text summarizer (requires approved provider or local model and disclosure); Text formatter.

Official YouTube caption download is not a general public-video transcript endpoint. It requires permission to edit the caption track.

### E. Productivity
Pomodoro timer; Countdown timer; Stopwatch; Alarm clock; To-do list; Daily task planner; Habit tracker; Study session tracker; Random number generator; Meeting time calculator.

Alarm reliability is limited by browser/device power, notification permissions and background suspension. Do not promise an alarm when the browser is closed.

### F. Developer Tools
JSON formatter; JSON validator; HTML formatter; CSS minifier; JavaScript minifier; Base64 encoder/decoder; URL encoder/decoder; JWT decoder (decode locally; not signature verification); UUID generator; Regex tester.

### G. Everyday Utilities
QR code generator (URL, Wi-Fi, vCard, email, phone, WhatsApp, event and location; CSV batch export); Password generator (Web Crypto); Age calculator; Percentage calculator; India CTC-to-in-hand salary calculator and offer comparison; **Live currency converter (worldwide supported fiat currencies)**; Unit converter; Image color picker; Timezone converter; GST calculator (rate/date source caveat); Text to speech; Speech to text (browser/provider support and privacy vary).

#### Live currency converter requirements
- Support conversion between all fiat currencies actually supplied by the selected rate provider; show a searchable currency picker with ISO 4217 code, currency name and symbol. Do not claim literally every currency if the provider excludes unsupported, obsolete, restricted or illiquid currencies.
- Let users enter an amount, choose source/target currencies, swap them, and see the converted amount plus the quoted rate (1 source unit = target units).
- Fetch current rates from a reputable provider; show the provider/source, last-updated timestamp, and whether the quote is delayed or indicative. Never label a cached or stale response as live.
- Refresh on demand and at a modest documented interval while the page is active; cache responses briefly to respect provider limits. Handle offline, timeout, quota and unsupported-currency states without showing fabricated rates.
- Explain that displayed mid-market/reference rates may differ from bank, card, remittance and cash-exchange rates because of spreads and fees. No financial transaction is performed.
- Do not hardcode exchange rates. Keep provider credentials server-side if required; never expose private API keys in frontend variables. Select provider only after checking coverage, update frequency, attribution, CORS, terms, reliability and free-tier limits.
- MVP scope is fiat currencies. Cryptocurrency prices are a separate product/data-source decision, not part of the fiat converter.

### Document Preparation Workspace (priority product workflow)
Combine photo, signature, thumb impression and supporting-document preparation in one guided flow. Users select a verified exam/application preset or enter custom requirements, crop/resize, set dimensions and maximum file size, preview outputs, validate format/size and export individually or as a ZIP. Each official preset must link to its current official source and show a last-verified date. Never guarantee portal acceptance. Keep originals unchanged and process locally wherever possible.

### Additional high-priority opportunities from user research
- Passport photo print sheets for 4x6/A4 paper with multiple copies and cut guides.
- Bulk image resize/compress/convert and ordered image-to-PDF with sequential filenames.
- PDF OCR/searchable PDF and text extraction, initially benchmarked for English and Hindi.
- Secure PDF redaction that removes underlying content, plus metadata inspection/removal.
- PDF text/visual comparison.
- India CTC-to-in-hand calculator with editable PF, gratuity, HRA, variable pay and tax-year assumptions.
- Batch QR generation for Wi-Fi, vCard, events, WhatsApp and contact details.

See [User Demand Research](USER_DEMAND_RESEARCH.md) for evidence, limitations and prioritization rationale.

## 7. MVP priority
Do not attempt the whole catalogue in one sprint.

**Tier 1 — first release**
1. Word counter
2. Text case converter
3. JSON formatter/validator
4. Base64 encode/decode
5. URL encode/decode
6. UUID generator
7. QR code generator
8. Pomodoro timer
9. Stopwatch/countdown timer
10. Image resizer
11. Image compressor
12. Target-KB image compressor
13. JPG/PNG/WebP conversion after format tests
14. Image to PDF
15. Merge PDF
16. Split PDF
17. Rotate/reorder/extract PDF pages

**Tier 2 — after stability**
PDF compression with realistic expectations; PDF to JPG; validated passport/signature presets; SRT/VTT tools; JWT decoder; regex tester; to-do list and habit tracker.

**Tier 3 — after technical/legal validation**
Background removal API; text summarizer API; video processing; YouTube/Instagram integrations; server-based conversion.

## 8. Functional requirements
- Every available tool has a direct route; direct navigation and refresh work.
- No dead buttons, fake progress bars or placeholder downloads.
- Upload controls support keyboard and drag/drop where appropriate.
- Validate files before processing.
- Allow cancellation where feasible; progress reporting must be honest.
- Output filenames are sensible and user-controlled where practical.
- Temporary object URLs are revoked and large buffers released.
- Errors explain recovery actions.
- Mobile controls work without horizontal scrolling.

## 9. Local preferences and data
No account/database in MVP. Use localStorage only for favourites, recently used tools, timer settings and UI preferences. Keep data minimal, version it, validate it and handle storage being unavailable.

Do not store uploaded documents, image bytes, passwords, transcript contents or sensitive user input in localStorage.

## 10. Success metrics
Measure tool open rate, search-to-tool success, completion/download success, processing error rate, time to completion, repeat usage, favourite usage and Core Web Vitals.

Never collect file contents, filenames, pasted text, private URLs, generated passwords or document metadata as analytics payloads.

## 11. Non-goals for first release
Accounts; cloud file storage; subscriptions; API marketplace; social login; arbitrary media scraping/downloaders; complex admin dashboard; AI without vetted provider/budget/privacy disclosure; hundreds of thin SEO pages.

## 12. Definition of done
A tool is done only when it has a stable route and metadata; works with valid input; handles invalid/edge input; is mobile-tested; supports keyboard/accessibility basics; documents processing/privacy; has tests for its main flow; produces usable output; has no broken controls; and is marked Available only after acceptance checks pass.
