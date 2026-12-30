# Implementation Roadmap

This is the execution plan for turning the product specification into a production-ready website. A phase is complete only when its acceptance criteria and tests pass, not merely when the UI looks finished.

## Project rules
- Keep main deployable.
- Work in small, reviewable commits/branches.
- Do not add backend/database without a documented requirement.
- Do not mark a tool available until it works end-to-end.
- Never add fake downloaders or unsupported integrations.
- Update roadmap and registry when scope/status changes.
- Run typecheck, lint, tests and production build before merging.
- Preserve monochrome homepage and full-visible-catalogue requirement.

## Phase 0 — Environment and repository foundation
Tasks: confirm active Node LTS/npm; initialize React 19 + TypeScript + Vite; configure Tailwind 4 and React Router; add strict TS, ESLint, Prettier and scripts; add .gitignore/.env.example; add Vitest, React Testing Library, Playwright; add CI for install/typecheck/lint/tests/build; establish design tokens and app shell.

Acceptance: clean lockfile install; dev server works; production build succeeds; CI passes on clean checkout; no secrets/build artifacts committed; setup docs accurate.

## Phase 1 — Design system and homepage
Tasks: monochrome tokens; typography/spacing/radius/breakpoints/focus styles; compact header/footer; homepage category sections and tool grid; complete typed catalogue; responsive layouts; empty/not-found states; verify all categories and links appear without category navigation.

Acceptance: clean utility dashboard, not marketing landing page; no oversized hero/category-directory step; all requested tools discoverable; available links work and planned/restricted items are honest; no horizontal overflow at 320px; keyboard focus works; catalogue links exist in initial HTML.

## Phase 2 — Instant search and local preferences
Tasks: search names/aliases/categories/descriptions; Ctrl/Cmd+K; arrow/Enter/Escape; accessible result announcements; no-results state; favourites/recent tools in localStorage; gracefully handle corrupted/blocked storage.

Acceptance: alias search works; no network request; keyboard operation; preferences persist; no sensitive content stored.

## Phase 3 — Routing and SEO foundations
Tasks: stable routes from registry; shared tool shell/breadcrumbs; per-tool metadata/canonicals; prerender homepage/public routes; generate sitemap/robots from available routes; 404 and direct-refresh handling; related links/privacy disclosure.

Acceptance: direct routes and refresh work; initial HTML has title/H1/description; sitemap includes canonical implemented routes only; planned/restricted tools not indexed as functional.

## Phase 4 — First browser tools
Build each as a vertical slice with UI, logic and tests.

### 4A Text/developer
Word/character counter; text case converter; JSON formatter/validator; Base64; URL encode/decode; UUID; QR code. QR Code Generator and Password Generator are implemented as browser-only tools. Base64 Encoder/Decoder supports UTF-8 text, URL Encoder/Decoder supports component and full-URI modes, and UUID Generator creates random v4 identifiers. All three have routes, guides and E2E coverage.

### 4B Productivity
Pomodoro; stopwatch; countdown; then local to-do list.

### 4C Image
**Implemented in the current repository:** image resizer with custom dimensions/aspect-ratio lock; general image compressor; 20KB/50KB/100KB target attempts that report when a target cannot be reached; local JPG/PNG/WebP output selection. Automated image codec and output verification tests remain pending. **Implemented next:** interactive image cropper with freeform and common aspect-ratio selections; passport/ID photo sheet generator for 4×6 and A4 with 35×45 mm or 2×2 inch photo cells. **Implemented:** bulk image compression/conversion for up to 20 images per batch, with local processing, shared format/quality/maximum-edge settings and ZIP export; dedicated JPG/PNG/WebP batch format conversion. Automated image codec and output verification tests remain pending.

### 4D PDF
**Implemented in the current repository:** image to PDF; merge; split/extract selected pages; rotate all pages; PDF first-page thumbnails. **Implemented in the current repository:** PDF page reordering and PDF-to-JPG conversion. The converter exports each page as an individual JPG at a selectable render scale. Automated output-content and malformed-file tests remain pending. Automated output-content and malformed-file tests remain pending.

Acceptance per tool: happy path; invalid/unsupported input; output type/bytes verified; download works; reset/retry; mobile test; accurate privacy disclosure; no object URL/resource leaks.

## Phase 5 — Advanced tools/workflows
- **Implemented browser-only text, developer and productivity batch:** character counter; duplicate-line remover; text sorter; SRT-to-TXT and VTT-to-SRT caption-file converters; JWT decoder (decode only); JavaScript regex tester (trusted patterns only); countdown; stopwatch; local daily planner and habit tracker; cryptographic random integer generator; HEX/RGB/HSL color picker; and device-voice text-to-speech. Dedicated JPG-to-PNG, PNG-to-JPG and JPG-to-WebP conversion routes are available. Video metadata viewer reads browser-exposed duration/dimensions and file properties; video compression records supported input in real time to WebM with selectable bitrate. Video-to-MP3 now uses lazily loaded Mediabunny and its MP3 encoder, with local file processing and a 100 MB/20-minute input cap. The media packages use MPL-2.0; the MP3 encoder's bundled LAME implementation carries LGPL terms, so third-party notices and license/source obligations must be reviewed before production release. **Catalogue status:** all 66 non-restricted tools are registered as available; no Coming soon entries remain. Three social download/transcript entries remain restricted pending a compliant authorized platform workflow.\n- **Currency Converter implemented:** uses Frankfurter v2 reference rates with displayed observation date, source attribution, explicit network/error states and no API key. These are not transaction quotes.\n- **Implemented browser-only calculator batch:** GST Calculator (inclusive/exclusive), Percentage Calculator, Age Calculator, Unit Converter (length, weight, volume, area, speed, temperature and digital storage), India Salary Calculator (user-entered tax/deductions; no automatic tax advice), Job Offer Comparison and Meeting Time Calculator. These need no backend and are registered as available with routes, guides and initial E2E coverage. Currency Converter remains planned because live rates need a reliable, attributed rate source and freshness handling.
- **Initial Document Preparation Workspace implemented:** custom photo/signature/thumb/document-image requirements, exact pixel dimensions, JPG/PNG output, max-KB attempts, previews, individual downloads and ZIP export. **Now implemented:** named-cycle presets with official links for SSC JE 2026 signature, UGC-NET June 2025 photo/signature, and NSSNET 2025 photo/signature/thumb impression; minimum/maximum KB validation; approximate SSC pixel conversion with an explicit note; and local light-background removal for scanned signatures with transparent PNG output and adjustable threshold. UPSC numeric preset remains intentionally omitted until its live portal upload specifications can be confirmed. Crop controls, certificates/PDFs, and further current-cycle presets remain outstanding.
- Passport-photo print sheets, bulk image processing, dedicated JPG/PNG/WebP conversion and image metadata removal are implemented. Initial Node tests cover metadata input validation and safe output filenames; automated browser codec/output-content and malformed-image tests remain pending.
- Evaluate PDF compression; validate passport/signature presets against official sources and show last-verified dates.
- Image and PDF OCR MVPs now extract English/Hindi text in the browser; PDF OCR exports editable TXT with page headings, not a searchable PDF. Benchmark on representative scans before claiming accuracy.
- **PDF redaction MVP implemented:** user-drawn opaque rectangles are burned into rasterized page images before export, removing covered content from the output text/vector layer. Enforces 30 MB, 20 pages, per-page and total-pixel limits. This is not a certified forensic workflow; output verification tests and stronger sanitization review remain required. PDF metadata viewer/remover is implemented with documented scope limits.
- **PDF text and visual comparison implemented:** text mode compares extractable words page by page and exports a TXT report; visual mode renders corresponding pages and highlights pixel differences in a preview map. Visual comparison is capped at 20 pages per file and 24 million combined pixels; anti-aliasing can produce false positives.
- SRT/VTT conversions for user-provided captions and regex/JWT decoder with caveats are implemented.
- Live fiat currency conversion implemented with dated Frankfurter reference rates, visible source and network/error states; recheck commercial use terms and provider availability before launch.
- Add India CTC-to-in-hand and offer comparison with documented financial-year rules and explicit assumptions.
- **QR formats and bulk generator implemented:** single QR supports URL/text, Wi-Fi, vCard and WhatsApp; bulk tool imports TXT/CSV (100 rows maximum) and downloads PNG files in ZIP. Event QR and direct spreadsheet import remain future additions.
- Evaluate background removal/summarization providers after privacy/cost review; isolate video experiments until browser support/memory limits known.

Use [User Demand Research](USER_DEMAND_RESEARCH.md) for source links and feature priority. The research is qualitative and must be validated with users and post-launch analytics.

Currency converter acceptance: supported fiat currencies are searchable by name/code; source and target can be swapped; rate and converted amount are correct within documented rounding; source and update timestamp are visible; stale/offline/quota/unsupported states are explicit; provider terms and attribution are satisfied; no secret is shipped to the browser; tests cover representative currencies and failure states.

Acceptance: measured limits; no impossible exact-KB guarantees; no unsupported format promises; provider costs/retention documented.

## Phase 6 — Media platform feasibility gate
This is a review gate, not a promise to ship downloaders. Re-read current YouTube and Meta policies; verify authorized transcript workflow; obtain rights/legal review; review third-party provider licensing, terms, privacy, retention, rate limits and security; keep features restricted if no approved path; offer user-owned media and user-provided caption workflows.

Acceptance: written feature-specific decision; no undocumented endpoints, scraper, DRM bypass or access-control circumvention; UI accurately communicates capabilities.

## Phase 7 — Security, accessibility and performance
Audit file validation/parsers/limits; add malformed-file tests; dependency and secret scan; verify analytics payloads; accessibility and keyboard-only testing; Lighthouse and real-device tests; low-memory Android/slow-network testing; worker cleanup and Blob URL revocation; timer behavior after background/sleep.

Acceptance: no known critical/high vulnerabilities; no client secrets; WCAG 2.2 AA issues addressed on key journeys; Core Web Vitals reviewed; limits/errors documented.

## Phase 8 — Legal, analytics and monetization readiness
Draft/review privacy policy, terms, acceptable use, disclaimer and contact page; add analytics after payload audit; configure consent if required; keep ads away from tool controls; verify ad network requirements; add abuse monitoring for remote services; avoid accounts/payments until evidence justifies them.

Acceptance: legal pages match actual behavior; analytics receives no sensitive content; ads cannot be confused with controls; no unsupported earning/approval claims.

## Phase 9 — Production launch
Choose hosting/domain; configure HTTPS, caching and route handling; set production env; verify redirects/canonical/404; submit sitemap; production smoke tests desktop/mobile; verify analytics; monitor any backend; publish feedback contact.

Acceptance: live tools pass smoke tests; no broken routes/console errors; sitemap/robots correct; legal pages live; rollback path known.

## Milestones

| Milestone | Deliverable | Release gate |
|---|---|---|
| M0 | Repo + CI foundation | Clean install/build |
| M1 | Homepage catalogue + search | Full catalogue visible, mobile ready |
| M2 | Routes + SEO shell | Prerendered indexable routes |
| M3 | Text/developer/productivity tools | Tests pass |
| M4 | Image tools | Initial compressor/resizer implemented; output tests pending |
| M5 | PDF tools | Merge/split/image-to-PDF/rotate implemented; output tests pending |
| M6 | Advanced workflows | Quality/privacy review |
| M7 | Hardening/legal/analytics | Security/accessibility/performance gate |
| M8 | Production launch | Smoke test and Search Console |

Assign calendar dates after the first environment sprint reveals actual pace. Avoid invented estimates.

## First implementation sprint — exact order
1. Initialize project and CI.
2. Add typed category/tool registry with full catalogue and honest statuses.
3. Implement homepage with all category sections.
4. Implement responsive tool links.
5. Implement local search and keyboard shortcuts.
6. Implement tool shell and dynamic routes.
7. Add SEO metadata/prerender config.
8. Implement Word Counter, JSON Formatter and Pomodoro as first complete vertical slices.
9. Add automated tests and production build check.
10. Review desktop/mobile screenshots before expanding.

## Release checklist
- [ ] npm ci succeeds.
- [ ] Typecheck/lint/unit/integration/E2E pass.
- [ ] Production build succeeds.
- [ ] Full homepage catalogue and search work.
- [ ] Direct routes and refresh work.
- [ ] Every visible available tool works end-to-end.
- [ ] Planned/restricted tools are not misrepresented.
- [ ] Mobile layouts tested.
- [ ] File limits/errors tested.
- [ ] Privacy disclosures match actual data flow.
- [ ] Analytics payload reviewed.
- [ ] Metadata/canonicals/sitemap verified.
- [ ] Legal pages published.
- [ ] HTTPS/deployment routing verified.
- [ ] Rollback procedure documented.


## Current SEO implementation status
- **Implemented:** build-time static HTML prerendering for the homepage and every available tool route; unique title and meta description; H1 and working tool UI in initial HTML; Open Graph and Twitter summary metadata; SoftwareApplication/WebSite JSON-LD; crawlable tool links; robots.txt.
- **Implemented when configured:** absolute canonical URLs and XML sitemap generated from the available-tool registry when `SITE_URL` is supplied to the production build.
- **Still required before launch:** set the actual production domain; verify canonical host and HTTPS redirects; submit sitemap in Google Search Console and Bing Webmaster Tools; add useful, tool-specific how-to content and FAQs only where they answer real user questions; test rendered HTML, mobile usability and Core Web Vitals.
- **Ranking expectation:** SEO implementation improves crawlability and relevance but cannot guarantee first position. Search position depends on competition, user satisfaction, links, reputation and time.


## Analytics setup (deployment action required)
- [x] Add `@vercel/analytics` and mount the React `<Analytics />` component once at the app root.
- [ ] Enable Web Analytics in the Vercel project dashboard.
- [ ] Deploy the reviewed branch/merge and confirm requests reach the Vercel insights endpoint.
- [ ] Verify privacy notice and ensure tool inputs/files are never sent as analytics properties.
- [ ] Decide whether a supported route-aware pageview implementation is needed for React Router; the generic React component alone does not provide automatic SPA route support.


- [x] Browser-based PDF compression prototype with quality presets, page-by-page progress, actual size comparison, and explicit rasterization trade-offs. Future improvement: investigate a structure-preserving compression engine before marketing this as general-purpose PDF compression.


- [x] Dedicated Passport Photo Studio with 35 × 45 mm, 2 × 2 inch and 30 × 40 mm photo presets, multiple copies, JPG/PNG output, and a browser-based end-to-end download test.


- [x] Signature & Thumb Impression Studio: multi-file custom resizing, size targets, optional transparent signature cleanup, individual/ZIP downloads, and browser E2E coverage.


- [x] Image OCR MVP: browser-based English, Hindi and combined recognition, editable output, copy/TXT export, lazy-loaded OCR dependency, and route/language-selector E2E coverage.
- [x] PDF OCR MVP: render scanned PDF pages locally, run English/Hindi OCR page-by-page, retain page headings in editable text, and export TXT. Enforce 50 MB, 30-page and per-page pixel limits. A searchable-PDF text layer is not included; it needs a separate font/Unicode and layout-preservation implementation with output tests.
