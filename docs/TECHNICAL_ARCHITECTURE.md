# Technical Architecture

## 1. Architecture decision
Start as a static, client-first web application. Do not add a backend or database simply because the site contains many tools.

Most initial utilities can run in the browser using File/Blob APIs, Canvas, Web Workers and local JavaScript libraries. This reduces server cost, avoids file transfer and improves privacy. Add a backend only for a specific permitted integration, secret credential, server-side compute or abuse-control requirement.

## 2. Recommended stack
- React 19
- TypeScript with strict mode
- Vite
- React Router with a prerendering-capable strategy
- Tailwind CSS 4
- Lucide React
- Vitest + React Testing Library
- Playwright for end-to-end tests
- axe-core or equivalent accessibility checks
- ESLint + Prettier
- npm with committed lockfile

Use supported stable versions at implementation time. Verify compatibility and Node.js requirements from official release notes; prefer an active Node LTS version.

### Rendering decision
The project needs interactive client-side tools and meaningful initial HTML for public SEO pages. Prefer React Router framework/static prerendering if current build/deployment requirements fit the chosen host. Prerender homepage and public tool routes. Alternatively select an equivalent SSG/SSR strategy after documenting trade-offs. A plain SPA with one empty root HTML document is not preferred.

## 3. High-level system
Browser:
- Homepage catalogue and local search.
- Route-level lazy-loaded tool modules.
- Client-side processing with File/Blob APIs, Canvas/ImageBitmap, Web Workers/OffscreenCanvas where supported, PDF libraries and local utilities.
- localStorage for favourites/recent/preferences only.
- Optional future API client for approved remote features.

No uploaded file should be sent to an API unless the user chooses a feature whose disclosure states that remote processing is required.

## 4. Suggested repository structure
    public/
      favicon.svg
      robots.txt
      site.webmanifest
    docs/
    src/
      app/router/
      app/providers/
      app/layouts/
      components/header/
      components/search/
      components/catalogue/
      components/tool-shell/
      components/file-input/
      components/feedback/
      components/seo/
      data/categories.ts
      data/tools.ts
      features/image/
      features/pdf/
      features/productivity/
      features/text/
      features/developer/
      features/utilities/
      hooks/
      lib/
      workers/
      styles/
      test/
    e2e/
    index.html
    package.json
    tsconfig.json
    vite.config.ts

Keep features isolated. Shared components must not know individual tool implementation details.

## 5. Tool registry and routes
Use a typed central registry as source of truth for id, slug/path, name, category id, description, search keywords/aliases, status, icon key, lazy component reference, SEO title/description, related tool ids, processing mode and accepted MIME/extensions/limits.

Generate homepage sections, search index, related tools, sitemap candidates and navigation from the registry. Use explicit stable slugs. Only available/beta routes should resolve to working interfaces.

## 6. Homepage and search
- Render category headings and tool links as semantic HTML.
- Use real anchor links.
- Catalogue is in initial render and remains discoverable if search JS fails.
- Search is local; normalize case, whitespace and punctuation.
- Search names, descriptions, keywords and aliases.
- Rank exact name above prefix, then alias/description.
- Keep search instant; debounce only if measurements require it.
- Announce result count to screen readers.
- Avoid a heavy fuzzy-search dependency without evidence.

## 7. Client-side file pipeline
1. User selects or drops a file.
2. Check file count, extension allowlist, MIME hint and byte-size limit.
3. Read only required bytes.
4. Verify file signature/format where practical; never rely only on extension or browser MIME.
5. Process in a worker for expensive tasks where supported.
6. Show honest progress/cancellation state.
7. Produce Blob/File output.
8. Create temporary object URL for preview/download.
9. Revoke object URL when no longer needed.
10. Clear references and temporary buffers on reset/unmount.

Avoid data URLs for large files without a specific reason.

### Image processing
Use createImageBitmap where supported with fallback; Canvas/OffscreenCanvas for resize/crop/re-encode; respect EXIF orientation; preserve aspect ratio by default; do not upscale by default; show before/after dimensions and bytes; use bounded quality/dimension search for target-KB; explain impossible targets; handle transparency when converting PNG to JPEG; verify metadata removal rather than assuming it.

### PDF processing
Use pdf-lib for supported PDF manipulation and PDF.js for preview/rendering where appropriate. Test encrypted, malformed, large and unusual files. Compression may be limited when PDFs already contain compressed assets; re-saving is not automatically lossless optimization or OCR. Preserve page order and rotation. Set page/file limits.

### Productivity and developer utilities
Timers use a monotonic clock such as performance.now and recompute remaining time; do not rely on decrementing intervals as the source of truth. Persist only expected settings. Alarm limitations must be explained. Use Web Crypto for secure password generation. JWT decoding does not verify signature, issuer, audience or expiry. GST calculator must show selected rate and effective date/source.

## 8. Workers, memory and performance
Use Web Workers for CPU-heavy operations; OffscreenCanvas can move supported canvas work away from the main thread. Feature-detect and provide fallbacks. Terminate workers and release resources. Enforce limits. Test lower-memory mobile devices. Lazy-load heavy PDF/image/video dependencies and split tool routes.

Planning targets: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1. Keep initial homepage JS small; use ~200KB compressed JS as a starting budget guardrail, not a universal rule. Measure real devices.

### Live currency-rate integration
Currency conversion requires a time-stamped external rate source; it is not a static client-side calculation. Keep the converter UI and amount arithmetic client-side, but retrieve rate snapshots from a vetted provider through its supported public endpoint or a small server-side proxy if credentials/CORS/quotas require one.

- Normalize provider responses into a typed snapshot: base currency, quote rates, provider, fetched-at timestamp, provider as-of timestamp when supplied, and stale/estimated status.
- Use ISO 4217 currency codes as stable identifiers; keep display names/symbols in a maintained metadata list and show codes to disambiguate symbols.
- Cache snapshots briefly with a documented TTL and respect provider rate limits. Avoid polling aggressively; refresh on user request and modestly while the page is active.
- Never fabricate missing rates or silently fall back to a stale quote without labeling it. Show last updated, loading, offline, provider error, quota and unsupported-currency states.
- Validate numeric input, reject non-finite/negative values if the UX does not support them, and use decimal-safe arithmetic/appropriate rounding for display. Preserve sufficient precision in the underlying rate.
- Keep provider secrets server-side. Do not put private keys in VITE_ variables. If a proxy is added, apply caching, rate limits, timeouts, response validation and secret management.
- Check currency coverage, update cadence, historical-data availability (if later added), attribution requirements, redistribution rights, commercial terms, CORS, uptime and pricing before choosing a provider.
- State that reference/mid-market rates are indicative and may differ from bank/card/remittance/cash rates due to spreads and fees. The tool does not execute payments or transfers.
- Fiat currencies are in scope; crypto assets require a separate data source and product decision.

## 9. Future backend boundary
Backend is not part of MVP. Add only for an approved third-party API requiring secret credentials, server-side processing that cannot run reliably in browser, rate-limited paid compute, or future account/cloud-sync feature.

If introduced: feature-specific routes; server-side validation; strict request/file limits; rate limiting/timeouts/concurrency caps; secrets in server-side secret manager; no request-body/file/token logging; short-lived storage and automatic deletion; authentication only if required. MongoDB only when durable structured user/account data exists.

## 10. Accessibility
Target WCAG 2.2 AA: semantic landmarks/headings; visible keyboard focus; keyboard-operable controls; accessible labels/instructions; sufficient contrast; reduced-motion support; screen-reader announcements; associated errors; no color-only status; touch-friendly controls.

## 11. Testing
Unit: utilities, conversions, registry/route uniqueness, search ranking, timer calculations, file validation, output names.
Integration: upload/drop, invalid/oversized file, loading/error/success/reset, keyboard search, local storage failure.
E2E: homepage catalogue, search, direct route/refresh, realistic tool happy paths, mobile layout, correct output MIME and non-empty download.

Quality gates: typecheck, lint, unit tests, production build, Playwright smoke tests, no console errors, Lighthouse review, accessibility scan, dependency/secret scan.

## 12. Deployment and configuration
Use static hosting initially (Cloudflare Pages, Netlify or equivalent), after checking current plan limits, pricing and build compatibility. Configure HTTPS, prerender/route behavior, cache headers, preview deployments and build checks.

Commit .env.example with safe placeholders only. Never commit secrets. Vite-exposed variables are bundled into client code; never place private API keys in VITE_ variables.


## Image OCR
Image OCR is lazy-loaded on its own route and uses Tesseract.js in the browser. The selected language traineddata is fetched from a public CDN on first use; image files are not uploaded. Keep OCR out of the initial application bundle. The MVP caps source images at 20 MB and 25 million pixels. PDF OCR remains a separate follow-on feature because it needs page rendering, page-level progress, and a searchable-PDF export strategy.
