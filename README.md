# KeepToolkit — Product & Engineering

KeepToolkit is a minimalist, privacy-conscious online utility platform. The homepage is the dashboard: visitors see categories and tools immediately, search instantly, open a tool directly and finish the task with as few steps as possible.

**Product promise:** Open → Find → Use → Download.

## Project status
The dashboard and 69 working browser-based tools are implemented, including a custom Document Preparation Workspace for application photos, signatures and document images, with official-cycle SSC/NTA presets and transparent signature background cleaning. PDF merge and split use pdf-lib; PDF first-page previews use PDF.js; PDF OCR renders scanned pages locally and extracts English/Hindi text to an editable TXT export; PDF Redaction burns opaque marks into rasterized page images to remove covered text from the output copy; Image to PDF converts JPG, PNG and WebP locally; image compression includes 20KB, 50KB and 100KB target attempts plus a general compressor; Image Resizer supports custom pixel dimensions; Image Cropper provides freeform and ratio-based cropping; Passport Photo Print Sheet arranges ID photos on 4×6 or A4 layouts; Bulk Image Compressor processes up to 20 images and exports a ZIP; JPG, PNG & WebP Converter supports batch format conversion; Image Metadata Remover re-encodes JPG, PNG and WebP to remove common embedded metadata; Rotate PDF rotates all pages; Reorder PDF Pages changes page order; PDF to JPG exports each page as an image. The browser-only calculator batch now includes GST, percentage, age, unit, India salary, job-offer comparison and meeting-time tools. QR Code Generator creates downloadable PNG codes locally, Password Generator uses the Web Crypto API for random password generation, Base64 Encoder/Decoder handles UTF-8 text, URL Encoder/Decoder supports component and URI modes, and UUID Generator creates random v4 identifiers. Currency conversion uses dated reference rates from Frankfurter, with the observation date and non-transactional-rate caveat displayed. Production deployment, final-domain canonical configuration and hosting-specific fallback verification remain outstanding.

## Read first
1. [Product specification](docs/PRODUCT_SPEC.md) — users, positioning, homepage, full catalogue and MVP.
2. [Technical architecture](docs/TECHNICAL_ARCHITECTURE.md) — stack, routing, processing, structure, tests and deployment.
3. [Research and decisions](docs/RESEARCH_AND_DECISIONS.md) — competitor landscape, technical feasibility, platform constraints and primary sources.
4. [User-demand research](docs/USER_DEMAND_RESEARCH.md) — social listening signals, ranked opportunities and next priorities.
5. [Privacy, security and compliance](docs/PRIVACY_SECURITY_COMPLIANCE.md) — file handling, platform terms, analytics and launch safeguards.
6. [SEO and growth](docs/SEO_AND_GROWTH.md) — indexation, prerendering, content quality and measurement.
7. [Implementation roadmap](docs/IMPLEMENTATION_ROADMAP.md) — phases, dependencies, milestones and acceptance gates.

## Non-negotiable principles
- The homepage displays every category and tool link directly. Do not make category pages or a mega-menu the primary discovery method.
- Search is immediate, keyboard-friendly and synonym-aware.
- Clicking a tool opens its working interface, not a promotional landing page.
- Only implemented tools are marked available. No fake buttons or simulated processing.
- Prefer local browser processing for files and personal data.
- No account, database or backend is required for the initial client-side tool set.
- Use a restrained monochrome visual system: white/near-white surfaces, dark typography, subtle grey borders, limited decoration and clear focus states.
- Every shipped tool needs a stable URL, useful instructions, error states and tests.
- Include a live fiat currency converter with a visible rate source and last-updated timestamp; never present stale or indicative rates as guaranteed transaction quotes.
- YouTube/Instagram download and transcript capabilities must not bypass platform controls or violate applicable terms, copyright or access restrictions.

## Proposed initial stack
React 19 + TypeScript + Vite, React Router with a prerendering-capable strategy, Tailwind CSS 4, Lucide icons, browser APIs and Web Workers. Start as a static frontend. Add a backend only for a specific approved feature that cannot reasonably run in the browser.

## Current status
The KeepToolkit dashboard, client-side routes and all 69 non-restricted tools are implemented: Word Counter, JSON Formatter, Text Case Converter, Pomodoro Timer, Document Preparation Workspace, Merge PDF, Split PDF, Rotate PDF, Reorder PDF Pages, PDF to JPG, Image to PDF, Image Compressor, Image Resizer, and image compression target tools for 20KB, 50KB and 100KB, plus bulk image processing JPG/PNG/WebP conversion, and image metadata removal, plus Image OCR and PDF OCR for English/Hindi text extraction. New utilities include character counting, duplicate-line removal, text sorting, SRT/VTT conversion, JWT decoding, regex testing, countdown, stopwatch, daily planner, habit tracker, random numbers, color picking, device text-to-speech, video metadata inspection, browser-native WebM video compression, video-to-MP3 extraction and dedicated JPG/PNG/WebP conversion routes. PDF previews render the first page of each uploaded file. No Coming soon catalogue entries remain. Bulk QR generation is listed alongside the single-code QR generator, accepts TXT or CSV input (up to 100 rows) and exports a ZIP of PNG codes. PDF comparison is available in both text-difference and pixel-based visual modes. The PDF comparison tool compares extractable text page by page and exports a change report; it does not claim visual comparison. Three social download/transcript entries remain Restricted until a compliant, authorized platform workflow is established. The final domain and trademark clearance remain outstanding.


## Search engine optimisation

The production build prerenders the homepage and every available tool route into static HTML, including each page's title, description, H1, Open Graph metadata and structured data. This means the main page content is present in the initial HTML rather than waiting for client-side JavaScript.

Set `SITE_URL` to the final canonical production origin when building (for example, `SITE_URL=https://your-domain.example`). The build then writes an absolute canonical URL for every page plus `sitemap.xml` and a matching sitemap reference in `robots.txt`. Do not use a placeholder origin: configure this after the production domain is selected.

Build command: `npm run build`.


## Vercel Web Analytics
The application includes the `@vercel/analytics` React component. To activate collection, open the KeepToolkit project in Vercel, choose **Analytics → Web Analytics → Enable**, then deploy this branch after review/merge. The generic React integration injects the tracking script; its documented integration does not automatically identify React Router client-side route changes as distinct page views. Do not send file contents, form inputs, or other sensitive tool data to analytics.


## Latest PDF additions
Delete PDF Pages removes selected page numbers or ranges while keeping at least one page. Add PDF Page Numbers adds centered bottom numbering with a configurable starting number. Both create new PDFs locally in the browser and have end-to-end output tests.


PDF Metadata Viewer & Remover inspects common PDF document information fields and can clear standard title, author, subject, keywords, creator, producer and date entries from a new copy. This is not a forensic scrubber and does not guarantee removal of all embedded or revision-related identifying information.


### PDF compression
The PDF compressor creates an image-based PDF by rasterizing pages and re-encoding them as JPEG. It offers Balanced (120 DPI), Smaller file (96 DPI), and Higher quality (160 DPI) presets, reports actual input/output sizes, and warns when output is not smaller. This is a lossy workflow: text is not selectable/searchable and links, forms, annotations, accessibility structure and vector content are not preserved. It runs locally and currently limits inputs to 100 pages.


### Passport Photo Studio
The Passport Photo Studio creates locally processed multi-copy photo sheets using 35 × 45 mm, 2 × 2 inch or 30 × 40 mm presets, with selectable copy count and JPG/PNG output. It center-crops to the selected aspect ratio and uses pixel dimensions calculated for 300-DPI-sized output. It does not embed guaranteed DPI metadata or validate authority-specific biometric/photo rules; users must check current official requirements and print at actual size.


### Signature & Thumb Impression Studio
The studio prepares signature and thumb-impression images locally in the browser. It supports multiple files, custom pixel dimensions, minimum/maximum KB targets, JPG/PNG output, ZIP export and optional light-paper background cleanup to transparent PNG for signatures. Inspect cleaned strokes carefully; faint ink and paper shadows can affect the result. File-size targets are best-effort and official application instructions take precedence.


### Image to Text (OCR)
Image OCR supports JPG, PNG, WebP and BMP, with English, Hindi and combined recognition. Tesseract.js runs in the browser; its engine and selected language data are fetched from the configured public CDN on first use, while the source image remains local. Users can edit, copy or download recognized text. OCR output must be proofread, especially for handwriting, low-resolution images and complex layouts.
