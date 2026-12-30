# User-Demand Research: Social Listening and Feature Priorities

**Research date:** 30 December 2026  
**Scope:** Publicly indexed Reddit discussions, Quora answers, YouTube tutorials, LinkedIn posts, Product Hunt discussions and relevant public product/community pages.  
**Purpose:** Identify user pain points and prioritize tools for the Tools website.

## 1. Executive summary

The clearest recurring signal is **document preparation for Indian applications**: photo/signature dimensions, strict KB limits, blurry output, PDF size caps, format restrictions and privacy concerns when uploading identity documents to unknown websites.

The next strongest opportunity is not another basic PDF merge or image converter. It is a **complete, privacy-first Document Preparation Workspace** that solves the entire sequence, including validation and print-ready output.

Other credible opportunities:
- PDF OCR/searchable PDF and multilingual text extraction.
- True PDF redaction and metadata inspection/removal.
- PDF comparison (text and visual).
- India-specific CTC-to-in-hand salary and offer comparison.
- Bulk file operations and print-sheet layouts.
- QR batch generation for Wi-Fi, vCards, events and contact sharing.

These are qualitative demand signals, not search-volume estimates. Social posts can be self-promotional, duplicated or unrepresentative. Treat the rankings below as a product prioritization hypothesis to validate with user interviews, Search Console and actual usage.

## 2. What users are struggling with

### A. Exam, job and government-form uploads — strongest signal

Observed complaints:
- Portals reject photos/signatures for dimensions, file size or file type.
- Repeated compression makes signatures blurry or unreadable.
- A single application may require photo, signature, marksheets and certificates in different formats and size limits.
- Users resort to ad-heavy websites or cyber cafés to finish the task.
- Users are uncomfortable uploading Aadhaar, marksheets, certificates and other sensitive files to unknown servers.

Public discussion examples:
- UPSC discussion: repeated photo/signature upload failures due to wrong dimensions, size and KB range: https://www.reddit.com/r/UPSC/comments/1rbrc3i/
- Recent UPSC user describing exact-size photo/signature and certificate-PDF pain plus privacy concerns: https://www.reddit.com/r/UPSC/comments/1v9w434
- User reporting blurry signature after reducing below 20 KB: https://www.reddit.com/r/forumRBI/comments/1yco7ad/
- Reddit IndiaTech discussion of browser-local form preparation and passport photo print sheets: https://www.reddit.com/r/IndiaTech/comments/1yln0op/
- LinkedIn public post describing RRB form navigation and photo/PDF upload friction: https://www.linkedin.com/posts/zonuna-zote-74b78a90_uxdesign-uidesign-govtech-activity-7375132141862551552-VoKA
- YouTube tutorial focused on UP Board photo/signature resize, crop and merge: https://www.youtube.com/watch?v=rDPvNpFft1w
- YouTube tutorial focused on student photo resize to 20 KB: https://www.youtube.com/watch?v=JLS-3pPeoC0

**Product implication:** Build a form-preparation workflow rather than isolated photo-resizer pages.

### B. Privacy and local processing

Users explicitly object to uploading identity documents, marksheets and signatures to unknown websites. This is not just a marketing claim; it is part of the problem they are trying to solve.

Examples:
- https://www.reddit.com/r/UPSC/comments/1v9w434
- https://www.reddit.com/r/developersIndia/comments/1xnhggs/
- https://www.reddit.com/r/IndiaTech/comments/1yln0op/
- Product Hunt discussion asks whether users would trust a PDF tool more if it could prove the file never left the browser: https://www.producthunt.com/products/pdfify/alternatives

**Product implication:** Local processing should be the default for documents and images. Add an understandable privacy indicator and a technical explanation. Do not claim "never uploaded" unless network behavior is verified for that specific feature.

### C. PDF OCR, scanned documents and multilingual workflows

Observed needs:
- Convert scanned PDFs into searchable/selectable text.
- Extract text from Hindi and other Indian-language documents.
- Translate large PDFs without manually splitting them into many small chunks.
- Preserve page context and document layout as much as possible.

Examples:
- Reddit user struggling to translate a large Hindi PDF and describing the burden of splitting it into small chunks: https://www.reddit.com/r/IndiaTech/comments/1vu9prd/
- Reddit discussion about local OCR and structured extraction for Hindi, Malayalam and English: https://www.reddit.com/r/AI_Agents/comments/1wu0lvx/
- YouTube tutorial on searchable OCR PDFs with multiple languages and page selection: https://www.youtube.com/watch?v=B3Qb86GHSDQ
- Quora indexed answer on extracting text from scanned documents on Android using Google Lens: https://www.quora.com/How-can-I-convert-scanned-documents-into-text-on-an-Android-phone-or-tablet
- Product Hunt PDFify listing highlights OCR, searchable PDFs and multilingual text recognition: https://www.producthunt.com/products/pdfify

**Product implication:** OCR is a meaningful Tier 2/3 feature. Start with text extraction/searchable PDF and benchmark Hindi/English before claiming broad Indian-language accuracy. PDF translation is a separate, more expensive feature with layout and privacy risks.

### D. PDF redaction and document comparison

Observed needs:
- Permanently remove sensitive information before sharing PDFs/photos.
- Compare two PDF versions and identify changes without manually reading every page.
- Compare scanned documents where text extraction may be imperfect.

Examples:
- Privacy discussion with 32 votes asking how to safely redact sensitive information; commenters warn that drawing a black rectangle is not sufficient: https://www.reddit.com/r/privacy/comments/1wvmgef/
- PDF comparison discussion about comparing two scans and finding differences: https://www.reddit.com/r/Paperlessngx/comments/1tqcz0a/
- User asking for a PDF comparison tool that highlights changes: https://www.reddit.com/r/softwaredevelopment/comments/1qhd6ww/
- LinkedIn posts from a PDF product highlighting redaction and PDF comparison workflows: https://ca.linkedin.com/company/xodo-pdf

**Product implication:** True redaction and PDF compare are valuable differentiators, but need careful engineering. Redaction must remove underlying text/objects and be verified by copy/search and re-open tests; merely drawing a black box is unsafe. PDF compare should distinguish text-based diff from pixel/visual diff.

### E. India salary and offer calculations

Repeated questions ask for monthly take-home salary from CTC and a detailed explanation of PF, gratuity, HRA, bonus, variable pay and tax regime. People report different calculators giving different results.

Examples:
- Salary calculator discussion with 171 votes and requests for realistic CTC components, PF, gratuity and HRA: https://www.reddit.com/r/IndiaTax/comments/1jtqtux/
- Salary calculator feedback with 88 votes and requests for CTC-to-in-hand breakdown: https://www.reddit.com/r/IndiaTax/comments/1jcnjkv/
- Recent salary structure question with PF, gratuity, bonus and tax-regime confusion: https://www.reddit.com/r/IndianWorkplace/comments/1m7wewy
- Offer comparison and cost-of-living calculator discussion: https://www.reddit.com/r/recruitinghell/comments/1rh75rq

**Product implication:** Build a transparent India CTC-to-in-hand calculator with editable salary components, old/new regime selection, PF choices, gratuity, variable pay and annual/monthly breakdown. Clearly show assumptions, financial year and source date. Do not pretend to know an employer's payroll rules. This is a calculator, not individualized investment/tax advice.

### F. QR codes and batch workflows

A public Reddit project describes demand for Wi-Fi, vCard, event, contact and bulk CSV-generated QR codes, with downloadable PNG/SVG/PDF output: https://www.reddit.com/r/prettyusefulwebsites/comments/1yftpps/

**Product implication:** Expand QR generation beyond plain URL to Wi-Fi, vCard, email, phone, WhatsApp, calendar event and CSV batch generation. Keep generated content local.

### G. Bulk file operations and print layouts

Examples:
- User asks for a bulk renaming workflow to combine hundreds of images into one chronologically ordered PDF: https://www.reddit.com/r/sysadmin/comments/1pxme5e
- Reddit IndiaTech discussion highlights print-ready passport photo sheets: https://www.reddit.com/r/IndiaTech/comments/1yln0op/

**Product implication:** Bulk image conversion/resize, ordered image-to-PDF, sequential filenames and 4x6/A4 photo sheets may save more time than adding another one-file converter.

## 3. Ranked feature opportunities

Scores are qualitative (1–5) and based on visible pain, audience fit, feasibility, differentiation and likely search intent. They are not measured market sizes or guaranteed traffic forecasts.

| Priority | Feature / workflow | Pain signal | Build complexity | Recommendation |
|---|---|---:|---:|---|
| P0 | Document Preparation Workspace | Very high | Medium | Build first |
| P0 | Exact-KB image + PDF preparation with locked dimensions | Very high | Medium | Build first |
| P0 | Photo, signature and thumb-impression cleaner | Very high | Medium | Build with workspace |
| P0 | Exam/application presets with verified specs and last-checked date | High | Medium/high | Build carefully |
| P0 | Batch image-to-PDF, page reorder and file-size validation | High | Medium | Build with workspace |
| P1 | Passport photo print sheet (4x6/A4, multiple copies, cut guides) | High | Medium | Strong differentiator |
| P1 | Bulk image resize/compress/convert | High | Medium | Build after core image tools |
| P1 | PDF OCR/searchable PDF + TXT/DOCX export | High | High | Prototype and benchmark languages |
| P1 | True PDF redaction + metadata inspector/remover | High | High | Build only with security tests |
| P1 | PDF text and visual comparison | Medium/high | High | Build after PDF foundation |
| P1 | India CTC-to-in-hand + offer comparison | High | Medium | Strong separate utility |
| P1 | QR generator: Wi-Fi/vCard/event/WhatsApp + CSV batch | Medium/high | Low/medium | Easy early addition |
| P2 | Bulk rename and image sequence-to-PDF | Medium | Low/medium | Useful productivity feature |
| P2 | Hindi/English PDF translation with layout preservation | Medium/high | Very high | Validate provider cost and quality |
| P2 | Resume checker with transparent rule-based feedback | Medium | Medium | Avoid fake ATS score claims |
| P2 | Browser document scanner with crop/deskew | Medium | High | Mobile camera UX and browser compatibility first |
| P2 | Meeting/audio transcription and subtitle conversions | Medium | High | Provider/privacy/cost review |
| P2 | Advanced PDF editing, forms and e-sign workflows | Medium | Very high | Do not expand before core tools work |

## 4. What should be built next

### Workstream 1 — Form Preparation Workspace (highest priority)

One guided interface:
1. Choose a form/exam preset or enter custom requirements.
2. Add photo, signature, thumb impression and supporting documents.
3. Crop and position photo/signature.
4. Set dimensions in px/mm/cm and optional DPI.
5. Compress to a maximum KB limit while preserving locked dimensions when requested.
6. Clean signature background and remove photo metadata if user chooses.
7. Convert documents to accepted formats and compress PDFs.
8. Preview every result and show a validation checklist.
9. Export individually or as a ZIP with clear filenames.

Requirements:
- Never imply a file is officially accepted by a portal.
- Each preset must cite the official notification/source, include a last-verified date and be editable.
- If no verified preset exists, label it custom/unverified.
- If target size cannot be achieved without unacceptable quality, explain why.
- Keep originals unchanged and provide reset/undo.
- Process locally wherever feasible.

### Workstream 2 — Photo print studio

- Select passport-photo size using a verified preset or custom dimensions.
- Arrange multiple copies on 4x6 inch, A4 or custom paper.
- Add safe margins and optional cut guides.
- Preview at actual print dimensions.
- Export print-ready PDF/JPEG.
- Explain printer scaling: print at 100% / actual size where required.
- Avoid claiming biometric/passport compliance without jurisdiction-specific verification.

### Workstream 3 — PDF trust and intelligence

Sequence:
1. Metadata viewer/remover.
2. OCR text extraction for English/Hindi benchmark corpus.
3. Searchable PDF export.
4. True redaction with underlying content removal and verification.
5. Text diff for digital PDFs.
6. Visual diff for scanned/image PDFs.

Never label a black rectangle overlay as secure redaction.

### Workstream 4 — India finance utilities

- CTC-to-in-hand salary calculator.
- Compare two or more offers.
- Fixed vs variable pay breakdown.
- PF/gratuity/HRA components.
- Old vs new tax regime using verified current-year rules.
- Monthly/annual view.
- City cost-of-living comparison only if reliable current data can be sourced.

Every result should show the assumptions, tax year and date of the rules used. Avoid financial-advice claims.

### Workstream 5 — QR and batch productivity

- Wi-Fi, vCard, email, phone, WhatsApp, location and event QR.
- CSV batch QR generation.
- SVG/PNG/PDF downloads.
- Bulk image resize/compress/format conversion.
- Sequential file naming and ordered image-to-PDF.

## 5. Features to deprioritize

- More generic single-purpose converters that duplicate existing tools.
- Arbitrary YouTube/Instagram downloading or public-video scraping.
- AI tools with no clear recurring use case or a costly API dependency.
- A generic AI resume score that implies ATS compatibility without evidence.
- PDF translation before OCR, language quality, privacy and layout have been tested.
- Cloud storage/accounts before users demonstrate a need.
- Hundreds of keyword pages with near-identical content.

## 6. Research limitations and confidence

- Reddit provided the richest accessible first-person discussions. Some posts are makers promoting their own tools; these demonstrate competition and stated pain, not independent proof of demand.
- Quora is partially blocked to automated access. Only publicly indexed pages/snippets could be reviewed; Quora evidence is therefore weaker and should not drive priority on its own.
- YouTube tutorials demonstrate that users search for task-specific how-to workflows, but views are not equivalent to tool usage or purchase intent.
- LinkedIn surfaced relevant public posts about RRB form friction and product workflows, but snippets are not representative surveys.
- Product Hunt feedback helped identify privacy/trust positioning and OCR/scanner categories, but maker discussions are self-selected.
- X/Twitter and some other social platforms did not provide enough accessible, attributable results in this search to support separate demand claims. No fabricated quotes or counts are used.
- Social listening is qualitative. Validate with a small user test (students, job applicants, cyber-café operators), then measure tool starts, completion, errors and repeat use.

## 7. Source index

### Reddit
- https://www.reddit.com/r/UPSC/comments/1rbrc3i/
- https://www.reddit.com/r/UPSC/comments/1v9w434
- https://www.reddit.com/r/forumRBI/comments/1yco7ad/
- https://www.reddit.com/r/IndiaTech/comments/1yln0op/
- https://www.reddit.com/r/IndiaTech/comments/1vu9prd/
- https://www.reddit.com/r/AI_Agents/comments/1wu0lvx/
- https://www.reddit.com/r/privacy/comments/1wvmgef/
- https://www.reddit.com/r/Paperlessngx/comments/1tqcz0a/
- https://www.reddit.com/r/softwaredevelopment/comments/1qhd6ww/
- https://www.reddit.com/r/IndiaTax/comments/1jtqtux/
- https://www.reddit.com/r/IndiaTax/comments/1jcnjkv/
- https://www.reddit.com/r/prettyusefulwebsites/comments/1yftpps/
- https://www.reddit.com/r/sysadmin/comments/1pxme5e

### Quora
- https://www.quora.com/Whats-the-best-open-source-or-free-PDF-editor-to-use
- https://www.quora.com/Which-is-the-best-free-open-source-software-to-compress-photos-into-a-smaller-size
- https://www.quora.com/How-can-I-convert-scanned-documents-into-text-on-an-Android-phone-or-tablet

### YouTube
- https://www.youtube.com/watch?v=rDPvNpFft1w
- https://www.youtube.com/watch?v=JLS-3pPeoC0
- https://www.youtube.com/watch?v=B3Qb86GHSDQ

### LinkedIn
- https://www.linkedin.com/posts/zonuna-zote-74b78a90_uxdesign-uidesign-govtech-activity-7375132141862551552-VoKA
- https://ca.linkedin.com/company/xodo-pdf

### Product Hunt
- https://www.producthunt.com/products/pdfify/alternatives
- https://www.producthunt.com/products/pdfify
- https://www.producthunt.com/products/scanlt?launch=scanlt

## 8. Decision

Prioritize **Document Preparation Workspace + exact-size image/PDF engine + photo print studio** as the first distinctive product cluster. Follow with OCR, redaction, PDF compare, India salary tools and QR batch generation. Keep generic utilities as supporting traffic pages, not the product's main differentiation.
