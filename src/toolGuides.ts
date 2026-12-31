export type ToolGuide = {
  intro: string
  steps: string[]
  tips: string[]
  faqs: { question: string; answer: string }[]
}

export const toolGuides: Record<string, ToolGuide> = {
  'pdf-visual-compare': {
    intro: 'Render two PDFs in the browser and compare each corresponding page pixel by pixel. A difference map highlights changed appearance, including text layout, images, signatures and other visual content.',
    steps: ['Choose the original PDF and the updated PDF.', 'Select Compare page appearance and wait for both documents to render.', 'Review the summary of pages with and without detected visual differences.', 'Expand a page to inspect its difference map; pink pixels indicate changes.'],
    tips: ['Use the text comparison tool as a companion when you need to inspect added and removed words.', 'Minor font rendering or anti-aliasing differences can be highlighted even when content is equivalent.', 'The current limits are 20 pages per file and 24 million combined rendered pixels.'],
    faqs: [
      { question: 'Does visual comparison detect image and layout changes?', answer: 'Yes. It compares rendered page pixels, so visible text, image, signature and layout differences can be highlighted.' },
      { question: 'Does it explain what changed?', answer: 'No. It highlights pixels that differ but does not interpret the meaning or identify the exact text change.' },
      { question: 'Are PDFs uploaded?', answer: 'No. Both PDFs are rendered and compared locally in your browser.' },
    ],
  },
  'pdf-compare': {
    intro: 'Compare the extractable text in an original and updated PDF, page by page. Review which pages changed and inspect added or removed text reported by exact text matching.',
    steps: ['Choose the original PDF and the updated PDF.', 'Select Compare PDFs to extract and compare text locally.', 'Review the changed and unchanged page summary.', 'Expand a page to inspect detected additions and removals, then download the text report.'],
    tips: ['This is a text comparison, not a visual pixel comparison; review PDFs side by side for layout, image or signature changes.', 'Scanned pages without a text layer may appear empty; run PDF OCR first if you need text extraction from scans.', 'Reflowed or reformatted text can be reported as changed even when the meaning is identical.'],
    faqs: [
      { question: 'Can it compare scanned PDFs?', answer: 'Only if the scanned PDF already contains an extractable text layer. Use PDF OCR first for image-only scans.' },
      { question: 'Does it detect image or layout changes?', answer: 'No. The current version compares extractable text only and does not perform visual page-difference analysis.' },
      { question: 'Are my PDFs uploaded?', answer: 'No. PDF text is extracted and compared in your browser.' },
    ],
  },
  'pdf-redaction': {
    intro: 'Draw opaque redaction rectangles over sensitive areas and export a new PDF in which the marks are burned into page pixels. Every page is rasterized so the covered source text and graphics are not retained as hidden selectable content.',
    steps: ['Upload a PDF up to 30 MB and 20 pages.', 'Drag over each sensitive area on the page preview to add a black redaction rectangle.', 'Review every marked page and clear any incorrect marks.', 'Export the redacted PDF and inspect the downloaded file before sharing.'],
    tips: ['Cover the complete sensitive value, including nearby labels or partial characters that could identify it.', 'Redaction rasterizes all pages; selectable text, links, forms, vector quality and accessibility structure are lost.', 'Always reopen and inspect the exported PDF. Keep the original unchanged until you verify the redacted copy.'],
    faqs: [
      { question: 'Does this permanently remove covered content?', answer: 'The export rasterizes page content and burns black rectangles into the resulting pixels, so the covered source content is not retained as selectable text or hidden vector objects. Inspect the export before sharing.' },
      { question: 'Will text remain selectable?', answer: 'No. Every page is rasterized to prevent covered text from remaining in the document text layer.' },
      { question: 'Is this a certified forensic redaction tool?', answer: 'No. It is a browser-based visual redaction utility, not a certified forensic workflow. Follow your organization’s approved document sanitization process for high-risk material.' },
    ],
  },
  'pdf-ocr': {
    intro: 'Extract editable text from scanned PDF pages with browser-based OCR. Page order is retained in the text export, with a page heading before each recognized page.',
    steps: ['Upload a PDF up to 50 MB and 30 pages.', 'Choose English, Hindi or English + Hindi.', 'Select Extract text from PDF and wait while pages are processed one at a time.', 'Review and edit the recognized text, then copy it or download a TXT file.'],
    tips: ['Use clear, high-resolution scans with straight pages and strong contrast.', 'The first run downloads OCR engine and language data; later runs may be faster.', 'Large pages are limited to control browser memory use. Split oversized PDFs and process them in smaller batches.', 'Proofread names, numbers, tables and handwriting before using the extracted text.'],
    faqs: [
      { question: 'Does PDF OCR create a searchable PDF?', answer: 'No. This version extracts editable text to the screen or a TXT file. It does not add a searchable text layer to the original PDF.' },
      { question: 'Are my PDF pages uploaded?', answer: 'No. PDF rendering and OCR happen locally in your browser. The OCR engine and language data are downloaded from a public CDN on first use.' },
      { question: 'Can it recognize Hindi?', answer: 'Yes. Choose Hindi or English + Hindi before starting OCR.' },
    ],
  },
  'image-ocr': {
    intro: 'Extract editable text from JPG, PNG, WebP and BMP images using Tesseract.js in your browser. English, Hindi and combined recognition are available.',
    steps: ['Upload a supported image up to 20 MB.', 'Choose English, Hindi or English + Hindi.', 'Select Extract text and wait for the OCR engine and language data to load.', 'Review and correct the recognized text, then copy it or download a TXT file.'],
    tips: ['Use sharp, well-lit images with straight text and good contrast.', 'The first run downloads language data and can take longer than later runs.', 'OCR is not perfect with handwriting, decorative fonts, tables or low-resolution scans; proofread the output.'],
    faqs: [
      { question: 'Does this support Hindi?', answer: 'Yes. Select Hindi or English + Hindi before starting recognition.' },
      { question: 'Is my image uploaded?', answer: 'No. OCR runs locally in your browser. The OCR engine and language data are downloaded from a public CDN, but the image is not sent to that CDN.' },
      { question: 'Can it recognize handwriting?', answer: 'It may recognize some clear handwriting, but results are less reliable than printed text. Review all output.' },
    ],
  },
  'signature-thumb-studio': {
    intro: 'Prepare signature and thumb-impression images with custom pixel dimensions and minimum/maximum file-size targets. Signature cleanup can remove a light paper background and export a transparent PNG.',
    steps: ['Choose Signature or Thumb impression as the asset type.', 'Upload one or more JPG, PNG or WebP images.', 'Set required width, height, minimum and maximum file size, and output format.', 'For signatures, optionally enable transparent background cleanup and adjust its strength.', 'Prepare each image or all images, inspect the preview and download files individually or as a ZIP.'],
    tips: ['Use a dark, clear signature on evenly lit white paper for better background cleanup.', 'Inspect thin strokes and faint ink after cleanup; the threshold can remove pale ink along with the paper.', 'A file-size target is not guaranteed. The tool reports whether the actual output meets the requested range.', 'Use official application instructions for exact dimensions and file limits.'],
    faqs: [
      { question: 'Can I make the signature background transparent?', answer: 'Yes. Enable the signature background cleanup option. The result is exported as PNG with transparency.' },
      { question: 'Can I prepare thumb impressions?', answer: 'Yes. Select Thumb impression and enter the dimensions and file-size limits specified by the application.' },
      { question: 'Are my images uploaded?', answer: 'No. Image processing is performed locally in your browser.' },
    ],
  },
  'passport-photo-studio': {
    intro: 'Create a print sheet containing standard ID photo crops. The tool uses fixed pixel dimensions calculated for 300-DPI-sized output and processes the image locally.',
    steps: ['Upload a clear source photograph.', 'Choose 35 × 45 mm, 2 × 2 inch or 30 × 40 mm.', 'Choose the number of copies and JPG or PNG output.', 'Generate, inspect and download the print sheet.'],
    tips: ['The tool center-crops the image to the selected aspect ratio; it does not detect or reposition faces.', 'Check background, head size and other rules in the current application instructions.', 'Print at actual size / 100% and disable fit-to-page scaling if exact physical dimensions are required.'],
    faqs: [
      { question: 'Does this guarantee acceptance by an exam portal?', answer: 'No. Different authorities can specify different dimensions, background, framing and file-size rules. Verify the current official instructions.' },
      { question: 'Does the image contain embedded 300 DPI metadata?', answer: 'No. Pixel dimensions are calculated for 300-DPI-sized output, but the generated JPG/PNG does not necessarily embed print-DPI metadata.' },
      { question: 'Is my photo uploaded?', answer: 'No. Photo cropping and sheet generation happen locally in your browser.' },
    ],
  },
  'compress-pdf': {
    intro: 'Create an image-based PDF by rendering each page and encoding it as JPEG. Choose a quality preset and compare the original and output file sizes.',
    steps: ['Choose a PDF file up to 50 MB and 100 pages.', 'Select Balanced, Smaller file or Higher quality.', 'Select Compress PDF and wait for each page to be processed.', 'Review the file-size comparison and download the new PDF.'],
    tips: ['The Smaller file preset reduces resolution and JPEG quality, which can make small text softer.', 'The tool does not guarantee a smaller output; already optimized PDFs may become larger.', 'Keep the original if selectable text, links, forms, annotations or vector graphics are important.'],
    faqs: [
      { question: 'Will text remain selectable or searchable?', answer: 'No. This version rasterizes each page into an image. Text is no longer selectable or searchable, and interactive elements and vector content are not preserved.' },
      { question: 'Does the tool upload my PDF?', answer: 'No. Rendering and re-encoding happen locally in your browser.' },
      { question: 'Will every PDF become smaller?', answer: 'No. Output size depends on the original content and selected quality. The tool reports the actual size change and warns if the output is larger.' },
    ],
  },
  'pdf-metadata': {
    intro: 'Inspect common PDF document information fields and create a copy with standard fields cleared. Processing happens locally in your browser.',
    steps: ['Choose a PDF file.', 'Select View metadata to inspect title, author, subject, keywords, creator, producer and date fields.', 'Select Remove standard metadata to download a new PDF with those information dictionary entries removed.'],
    tips: ['Keep your original PDF if you may need its document information later.', 'This tool does not remove all possible identifying data, attachments, annotations, embedded files or revision history.'],
    faqs: [
      { question: 'Does this remove every trace of metadata?', answer: 'No. It clears common PDF document information dictionary fields only. It is not a forensic scrubber and cannot guarantee that all identifying information is removed.' },
      { question: 'Is my PDF uploaded?', answer: 'No. Inspection and editing run locally in your browser.' },
    ],
  },
  'delete-pdf-pages': {
    intro: 'Remove selected pages from a PDF and save a new copy. Page selection and PDF editing happen locally in your browser.',
    steps: ['Choose a PDF file.', 'Enter page numbers or ranges, such as 2, 4-6.', 'Select Delete selected pages and download the new PDF.'],
    tips: ['Page numbers start at 1, matching the order in the document.', 'At least one page must remain in the output.'],
    faqs: [
      { question: 'Can I delete several pages at once?', answer: 'Yes. Separate page numbers and ranges with commas, for example 1, 3-5, 8.' },
      { question: 'Will my original PDF change?', answer: 'No. The tool creates a separate PDF and leaves your original file unchanged.' },
    ],
  },
  'add-pdf-page-numbers': {
    intro: 'Add centered page numbers at the bottom of every page in a PDF. Processing happens locally in your browser.',
    steps: ['Choose a PDF file.', 'Enter the number to use on the first page.', 'Select Add page numbers and download the numbered PDF.'],
    tips: ['Use a starting number of 1 for standard numbering.', 'The number is placed near the bottom edge of each page. Review the result if the source has footers or existing page numbers.'],
    faqs: [
      { question: 'Can I start numbering from a different number?', answer: 'Yes. Enter any whole number from 0 to 999999 as the starting number.' },
      { question: 'Does this upload my PDF?', answer: 'No. The PDF is edited locally in your browser.' },
    ],
  },
  'html-formatter': {
    intro: 'Format HTML markup with consistent indentation using Prettier in your browser. Your source stays on your device.',
    steps: ['Paste HTML into the input editor.', 'Select Format HTML.', 'Copy the formatted markup or download it as an HTML file.'],
    tips: ['Formatting improves readability but does not validate application behavior.', 'Review embedded scripts and template syntax after formatting.'],
    faqs: [
      { question: 'Is my HTML uploaded?', answer: 'No. Formatting runs locally in your browser.' },
      { question: 'Does formatting change how the page works?', answer: 'It changes whitespace and indentation, not the intended HTML structure. Review output when using non-standard template syntax.' },
    ],
  },
  'css-minifier': {
    intro: 'Minify CSS with esbuild in your browser. The tool parses CSS and removes unnecessary whitespace and syntax while preserving stylesheet rules.',
    steps: ['Paste CSS into the input editor.', 'Select Minify CSS.', 'Review, copy or download the minified stylesheet.'],
    tips: ['Keep an unminified source file in version control.', 'Test the minified stylesheet in the target browsers before publishing.'],
    faqs: [
      { question: 'Is my CSS uploaded?', answer: 'No. CSS minification runs locally in your browser.' },
      { question: 'Does minification guarantee a smaller file?', answer: 'It usually reduces formatting overhead, but the result depends on the source code.' },
    ],
  },
  'javascript-minifier': {
    intro: 'Minify JavaScript with esbuild in your browser. The compiler parses JavaScript and removes unnecessary formatting and code where safe under its default minification settings.',
    steps: ['Paste JavaScript into the input editor.', 'Select Minify JavaScript.', 'Review, copy or download the minified output.'],
    tips: ['Keep the original source and source maps in your build workflow.', 'Test the output before deploying, especially when code depends on unusual runtime behavior.'],
    faqs: [
      { question: 'Is my JavaScript uploaded?', answer: 'No. Minification runs locally in your browser.' },
      { question: 'Does this replace a production build pipeline?', answer: 'No. It is a convenient browser utility; use your project build pipeline for production bundling, dependency handling and source maps.' },
    ],
  },
  'base64': {
    intro: 'Encode text into standard Base64 or decode Base64 back into UTF-8 text. The conversion happens locally in your browser.',
    steps: ['Choose Encode or Decode.', 'Paste or type text in the input area.', 'Select the action and copy the result.'],
    tips: ['Base64 is an encoding, not encryption; anyone can decode it.', 'This tool handles text encoded as UTF-8 and standard Base64, not arbitrary binary file uploads.'],
    faqs: [
      { question: 'Can Base64 encode Unicode text?', answer: 'Yes. Text is encoded as UTF-8 before conversion, so many languages and symbols are supported.' },
      { question: 'Does Base64 protect sensitive data?', answer: 'No. Base64 is reversible encoding and provides no confidentiality or password protection.' },
    ],
  },
  'url-encoder-decoder': {
    intro: 'Encode or decode text used in URLs. Choose URL component mode for individual parameter values, or complete URI mode when URL separators should remain intact.',
    steps: ['Choose URL component or Complete URI.', 'Choose Encode or Decode.', 'Enter the value and process it, then copy the result.'],
    tips: ['Use component mode for query parameter values that may contain spaces, &, = or other reserved characters.', 'Use complete URI mode for an entire URL; it intentionally leaves URL syntax separators unescaped.'],
    faqs: [
      { question: 'What is the difference between encodeURI and encodeURIComponent?', answer: 'encodeURIComponent encodes reserved URL characters in an individual component. encodeURI preserves separators and syntax characters in a complete URI.' },
      { question: 'Why did decoding fail?', answer: 'The input may contain an incomplete or malformed percent-encoding sequence. Check that each percent sign is followed by two hexadecimal digits.' },
    ],
  },
  'uuid-generator': {
    intro: 'Generate one or more random version 4 UUID identifiers using cryptographically secure browser randomness.',
    steps: ['Choose how many UUIDs to generate.', 'Select Generate UUIDs.', 'Copy one identifier or copy the full list.'],
    tips: ['UUID v4 values are useful for identifiers and test data.', 'UUIDs are not a substitute for secure authentication tokens or access credentials.'],
    faqs: [
      { question: 'What is a version 4 UUID?', answer: 'A version 4 UUID is a 128-bit identifier with version and variant bits set according to the UUID format; the remaining bits are random.' },
      { question: 'Are UUIDs generated on a server?', answer: 'No. The browser generates them locally using cryptographically secure randomness.' },
    ],
  },
  'qr-batch-generator': {
    intro: 'Generate up to 100 individual PNG QR codes from a plain-text list or CSV file, then download all generated images together in a ZIP archive.',
    steps: ['Prepare a TXT file with one QR value per line, or a CSV file with label and value columns.', 'Upload the file and review the detected rows.', 'Select Generate QR batch and wait for the local browser processing to finish.', 'Download the ZIP containing one PNG per row and a short readme.'],
    tips: ['Use short, clear labels so ZIP filenames are easy to identify.', 'Use standard CSV quoting for commas, quotes and line breaks inside fields.', 'Test sample QR codes before printing a large batch. Do not include secrets or private information unless you intend to share them.'],
    faqs: [
      { question: 'How many QR codes can I generate at once?', answer: 'The current batch limit is 100 QR codes per TXT or CSV file.' },
      { question: 'What CSV format is supported?', answer: 'Use columns named label and value, or name and content. If no header is present, the first column is used as a label and the second as the QR value.' },
      { question: 'Are my CSV or TXT files uploaded?', answer: 'No. The browser reads the file and generates the QR images and ZIP locally.' },
    ],
  },
  'qr-code-generator': {
    intro: 'Generate a downloadable PNG QR code for a website or text, Wi-Fi network credentials, a vCard contact, a WhatsApp chat link, or a calendar event.',
    steps: ['Choose the QR code type.', 'Enter the requested link, text, Wi-Fi, contact, WhatsApp or event details.', 'Choose image size and error-correction level.', 'Generate the QR code and download the PNG after reviewing its contents.'],
    tips: ['Test the QR code with a phone before printing or distributing it.', 'Wi-Fi QR codes encode the password; share them only with people you trust.', 'Use the full international country code for WhatsApp numbers, without the plus sign or spaces. Calendar event times are converted to UTC when encoded; check the event after scanning.'],
    faqs: [
      { question: 'Can I make a QR code for Wi-Fi?', answer: 'Yes. Enter the network name, security type and password, or select the no-password option.' },
      { question: 'Can I create a WhatsApp QR code?', answer: 'Yes. Enter a WhatsApp phone number with its country code and optionally add a prefilled message.' },
      { question: 'Can I create a calendar event QR code?', answer: 'Yes. Enter an event title, start and end times, and optional location and description. The QR contains a calendar event payload.' },
      { question: 'Are QR codes created online?', answer: 'No. The QR image is generated locally in your browser.' },
    ],
  },
  'password-generator': {
    intro: 'Generate random passwords in your browser with the Web Crypto API. Choose a length and include lowercase letters, uppercase letters, numbers and symbols.',
    steps: ['Choose a password length from 8 to 64 characters.', 'Select the character types to include.', 'Generate a password and copy it into a trusted password manager.'],
    tips: ['Use a unique password for every account.', 'Longer passwords provide more possible combinations; use a password manager to store them.', 'Never share a generated password in a message or screenshot.'],
    faqs: [
      { question: 'Is the password generated securely?', answer: 'The generator uses the browser Web Crypto API for cryptographically secure random bytes.' },
      { question: 'Is my password uploaded or stored by KeepToolkit?', answer: 'No. Password generation happens locally and the tool does not send or save the password.' },
    ],
  },
  'image-metadata-remover': {
    intro: 'Remove common embedded image metadata by decoding and re-encoding a JPG, PNG or WebP image in your browser. This can reduce exposure of EXIF camera details, GPS coordinates, timestamps, XMP/IPTC fields and comments when sharing an image.',
    steps: ['Choose a JPG, PNG or WebP image up to 25 MB.', 'Select Remove metadata and wait for the browser to re-encode the image.', 'Review the cleaned preview and output size, then download the new file.'],
    tips: ['The output keeps the same raster format, but JPEG may be recompressed and its file size can change.', 'Animated images and other formats are not supported by this tool.', 'Re-encoding is a practical privacy measure, not a forensic guarantee. Verify sensitive files independently before sharing.'],
    faqs: [
      { question: 'Does it remove GPS location from a photo?', answer: 'Re-encoding through the browser canvas removes common EXIF metadata, including embedded GPS and camera fields, from the output.' },
      { question: 'Are my photos uploaded?', answer: 'No. Decoding and re-encoding happen locally in your browser.' },
      { question: 'Does it preserve image quality exactly?', answer: 'PNG is re-encoded losslessly at the pixel level. JPEG may be recompressed, so inspect the output before sharing.' },
    ],
  },

  'bulk-image-tools': {
    intro: 'Compress or convert up to 20 JPG, PNG and WebP images in one batch. Choose an output format, quality and maximum longest edge, then save each result or download the batch as a ZIP archive. Processing runs locally in your browser.',
    steps: ['Add up to 20 JPG, PNG or WebP images, each no larger than 25 MB.', 'Choose JPG, PNG or WebP output and set quality for lossy formats.', 'Set the maximum longest edge in pixels, then process the batch.', 'Review each output size and download files individually or as one ZIP.'],
    tips: ['PNG is lossless and ignores the quality slider; JPG and WebP use lossy quality settings.', 'Transparent pixels are filled with white when exporting JPG.', 'The maximum edge setting can downscale images but does not upscale smaller images.'],
    faqs: [
      { question: 'How many images can I process at once?', answer: 'You can add up to 20 images, with a maximum input size of 25 MB per file.' },
      { question: 'Are images uploaded?', answer: 'No. Image decoding, conversion and ZIP creation happen locally in your browser.' },
      { question: 'Does bulk compression guarantee a target KB size?', answer: 'No. This workflow applies shared output settings and does not promise an exact file-size target.' },
    ],
  },
  'image-format-converter': {
    intro: 'Convert JPG, PNG and WebP images to a selected output format. Add multiple files for batch conversion, preview file details and download individual images or a ZIP archive. The conversion runs in your browser.',
    steps: ['Add one or more JPG, PNG or WebP images.', 'Choose JPG, PNG or WebP as the output format.', 'Select Convert images and wait for the batch to finish.', 'Download converted files individually or together in a ZIP archive.'],
    tips: ['JPG is a lossy format and cannot preserve transparency; transparent areas are filled white.', 'PNG preserves transparency and uses lossless encoding, but files can be larger.', 'WebP can offer smaller files, but check that the destination application accepts it.'],
    faqs: [
      { question: 'Which formats can I convert?', answer: 'The converter accepts JPG, PNG and WebP input and exports to JPG, PNG or WebP.' },
      { question: 'Can I convert several images together?', answer: 'Yes. Add up to 20 images and download the converted results as a ZIP.' },
      { question: 'Are my files sent to a server?', answer: 'No. Conversion takes place locally in your browser.' },
    ],
  },

  'image-cropper': {
    intro: 'Crop JPG, PNG and WebP images online with a freeform selection or common aspect ratios, including square, portrait, landscape, widescreen and ID-photo proportions. The crop is rendered locally in your browser and can be downloaded in JPG, PNG or WebP format.',
    steps: ['Choose a JPG, PNG or WebP image from your device.', 'Select Freeform or a common aspect ratio such as 1:1, 3:4, 4:3, 16:9 or 3.5:4.5.', 'Drag across the image to mark the area to keep. Review the crop selection.', 'Choose JPG, PNG or WebP and select Crop image, then download the result.'],
    tips: ['The cropper exports the selected area at its source pixel resolution; it does not invent extra detail.', 'Use 3.5:4.5 for a common ID-photo shape, but check the exact dimensions and framing required by your application.', 'JPG does not preserve transparency. Choose PNG or WebP when transparent pixels need to remain transparent.'],
    faqs: [
      { question: 'Does the image cropper upload my photo?', answer: 'No. Image decoding, crop selection and export run locally in your browser.' },
      { question: 'Can I crop to a passport photo ratio?', answer: 'The 3.5:4.5 aspect-ratio option provides a common ID-photo shape. It does not guarantee that a particular application accepts the resulting photo.' },
      { question: 'Will cropping reduce image quality?', answer: 'The selected pixels are exported at their source resolution. JPG and WebP use lossy encoding, while PNG preserves lossless image data.' },
    ],
  },
  'passport-photo-print-sheet': {
    intro: 'Create a passport or ID photo print sheet from one image. Arrange repeated 35 × 45 mm or 2 × 2 inch photos on 4 × 6 inch photo paper or A4 paper, then download a JPEG with pixel dimensions calculated for 300-DPI-sized output.',
    steps: ['Upload a clear, front-facing photo.', 'Choose 4 × 6 inch photo paper or A4, then select 35 × 45 mm or 2 × 2 inch photo size.', 'Choose the number of copies and spacing between photos.', 'Create the sheet, inspect the crop and download the JPEG. Print using the matching paper size at 100% / Actual size.'],
    tips: ['The sheet centre-crops the source image to the selected photo ratio; check that the face and shoulders are framed correctly.', 'Choose the paper size that matches the physical paper loaded in your printer.', 'Disable Fit to page and print at Actual size. Printer drivers and print services can still scale output, so verify a physical measurement.'],
    faqs: [
      { question: 'Does the tool upload my photo?', answer: 'No. The photo sheet is generated locally in your browser.' },
      { question: 'Which photo sizes are supported?', answer: 'The tool supports 35 × 45 mm and 2 × 2 inch photo cells on 4 × 6 inch or A4 sheets.' },
      { question: 'Is the output guaranteed to meet a passport or visa photo specification?', answer: 'No. Photo background, head size, expression, recency and framing rules vary by country and application. Check the destination authority’s current requirements before printing.' },
    ],
  },

  'document-preparation': {
    intro: 'Prepare application photographs, signatures, thumb impressions and document images in one browser-based workspace. Select a named SSC or NTA exam-cycle preset, set exact pixel dimensions, clean a scanned signature background and export individual files or a ZIP archive.',
    steps: ['Choose a named exam-cycle preset or select Custom requirements, then add up to 10 JPG, PNG or WebP images.', 'Apply the selected preset to matching images, or enter the exact width, height and minimum/maximum file size from your official application notice.', 'For a scanned signature, optionally remove the light paper background and export a transparent PNG. Review the preview carefully.', 'Prepare one image or all images, then download files individually or together as a ZIP.'],
    tips: ['Presets are tied to named exam cycles. A 2025 or 2026 notice is not automatically valid for a later application cycle; reopen the current official notice before submitting.', 'The SSC JE signature preset converts the notice’s approximate 6 × 2 cm at 300 DPI into about 709 × 236 pixels; the notice does not state those pixel dimensions directly.', 'Changing width and height independently can stretch a photo or signature. Signature cleanup changes the output to transparent PNG, so it no longer matches a JPG-only preset.', 'A PNG file cannot be reduced with JPEG quality settings. The tool reports if the selected minimum/maximum file-size range is not met.'],
    faqs: [
      { question: 'Which official presets are included?', answer: 'The current list includes SSC Junior Engineer 2026 signature, UGC-NET June 2025 photograph and signature, and NSSNET 2025 photograph, signature and thumb impression. Each preset links to its source notice and shows the check date. Older cycles are not a substitute for the current notice.' },
      { question: 'Does KeepToolkit provide a UPSC preset?', answer: 'Not yet. The UPSC application portal directs candidates to the current document-upload instructions on its homepage, and its FAQ warns that deviations can prevent upload. A numeric preset is not added until the current portal specifications can be verified.' },
      { question: 'Can I remove the paper background from a scanned signature?', answer: 'Yes. Enable the signature background cleaner to remove light paper tones and export a transparent PNG. Review the result because faint ink, paper texture and shadows can affect cleanup.' },
      { question: 'Can every image be compressed below the selected KB limit?', answer: 'No. The workspace keeps the exact pixel dimensions you enter. If the image cannot meet the limit at the available encoding quality, it reports that the target was not reached.' },
      { question: 'Are my photos and signatures uploaded?', answer: 'No. Image preparation and ZIP creation happen locally in your browser. Original files are not modified.' },
    ],
  },

  'word-counter': {
    intro: 'Use this free word counter to check the length of an essay, assignment, article, email or social media caption. Counts update as you type and include words, characters, characters without spaces, sentences and paragraphs.',
    steps: ['Type or paste your text into the editor.', 'Review the live word and character totals below the editor.', 'Use Clear text when you want to start a fresh count.'],
    tips: ['The counter treats runs of whitespace as word separators.', 'Character totals include Unicode characters, so many emoji and accented characters count as one visible character.'],
    faqs: [
      { question: 'Does the word counter update automatically?', answer: 'Yes. Word, character, sentence and paragraph totals update immediately as you type or paste text.' },
      { question: 'Is my text uploaded?', answer: 'No. The count is calculated in your browser. Your text is not sent to KeepToolkit.' },
    ],
  },
  'json-formatter': {
    intro: 'Format, beautify, minify and validate JSON online. The JSON formatter helps make nested objects and arrays easier to read and reports parsing errors when the input is not valid JSON.',
    steps: ['Paste JSON into the input editor.', 'Choose the indentation width and select Format JSON, or choose Minify to remove formatting whitespace.', 'Copy the formatted output when validation succeeds.'],
    tips: ['JSON requires double quotes around property names and string values.', 'Trailing commas and comments are not valid in standard JSON.'],
    faqs: [
      { question: 'Can this tool validate JSON?', answer: 'Yes. Formatting and minifying both parse the input first, so invalid JSON produces a parsing error instead of a misleading output.' },
      { question: 'Is my JSON sent to a server?', answer: 'No. Parsing, formatting and minifying run locally in your browser.' },
    ],
  },
  'text-case-converter': {
    intro: 'Convert text to uppercase, lowercase, title case or sentence case in your browser. This text case converter is useful for headings, notes, labels, drafts and copied text that needs consistent capitalization.',
    steps: ['Paste or type the text in the editor.', 'Choose the capitalization style you want.', 'Copy the converted text from the output area.'],
    tips: ['Title case capitalizes the first letter of each whitespace-separated word.', 'Review names, acronyms and specialist terms after conversion because their preferred capitalization may be unusual.'],
    faqs: [
      { question: 'Which text cases are supported?', answer: 'The converter supports uppercase, lowercase, title case and sentence case.' },
      { question: 'Does conversion change the original text?', answer: 'The input remains available in the editor; the converted result is shown separately so you can review it.' },
    ],
  },
  'pomodoro-timer': {
    intro: 'Use a simple Pomodoro focus timer to divide work into focused sessions and short breaks. Start, pause, reset or skip a session and keep track of completed focus intervals.',
    steps: ['Choose Focus or Break mode.', 'Start the timer when you are ready to work or rest.', 'Pause, reset or skip the current interval using the timer controls.'],
    tips: ['Choose one specific task before starting a focus interval.', 'Browser tabs and devices may throttle timers in the background or while asleep; keep the page active when precise timing matters.'],
    faqs: [
      { question: 'Does the Pomodoro timer work in the background?', answer: 'It can continue in many cases, but browsers may throttle background tabs and operating systems may suspend sleeping devices. It is not a guaranteed alarm.' },
      { question: 'Can I pause and reset a session?', answer: 'Yes. The controls let you pause, resume, reset and skip the current interval.' },
    ],
  },
  'merge-pdf': {
    intro: 'Combine multiple PDF files into one PDF document. Add the files, arrange their order, then merge them into a single downloadable file. PDF processing happens locally in your browser.',
    steps: ['Select at least two PDF files.', 'Move files up or down to set the order in the combined document.', 'Select Merge PDF and save the generated file.'],
    tips: ['Check the file order before merging.', 'Password-protected or encrypted PDFs may not be supported. Keep a copy of your original files.'],
    faqs: [
      { question: 'Can I combine more than two PDF files?', answer: 'Yes. Add multiple PDFs within the displayed file limit and merge them in the order shown.' },
      { question: 'Are my PDFs uploaded?', answer: 'No. The merge operation runs in your browser and the original files are not changed.' },
    ],
  },
  'split-pdf': {
    intro: 'Extract selected pages from a PDF and download each selected page as a separate PDF file. Enter individual page numbers, ranges or a combination of both.',
    steps: ['Choose the PDF you want to split.', 'Enter page numbers such as 1, 3-5, 8 in the page range field.', 'Select Extract pages to download the selected pages separately.'],
    tips: ['Page numbers start at 1 and cannot exceed the document page count.', 'Use commas between selections and a hyphen for a continuous range.'],
    faqs: [
      { question: 'Can I extract several non-adjacent pages?', answer: 'Yes. Separate page numbers with commas, for example 1, 4, 7.' },
      { question: 'Can I extract a range of PDF pages?', answer: 'Yes. Use a range such as 2-6 to extract every page from page 2 through page 6.' },
    ],
  },
  'rotate-pdf': {
    intro: 'Rotate PDF pages and save a corrected PDF. Choose a 90, 180 or 270 degree rotation to fix pages that are sideways or upside down.',
    steps: ['Upload one PDF file.', 'Choose the rotation angle: 90°, 180° or 270° clockwise.', 'Select Rotate PDF and download the rotated document.'],
    tips: ['This tool applies the same rotation to every page in the document.', 'Check the output before replacing or sharing your original PDF.'],
    faqs: [
      { question: 'Can I rotate only one page?', answer: 'The current version rotates all pages equally. Per-page rotation controls are not yet available.' },
      { question: 'Does rotation upload my PDF?', answer: 'No. The PDF is modified locally in your browser.' },
    ],
  },
  'reorder-pdf': {
    intro: 'Change the page order of a PDF without editing the original file. Move pages up or down, restore the original order and download a new PDF with the selected sequence.',
    steps: ['Upload a PDF to display its page list.', 'Use the up and down controls beside a page to change its position.', 'Select Download reordered PDF when the sequence is correct.'],
    tips: ['The page list shows both the original page number and its current position.', 'Use Reset original order if you want to undo all page movements.'],
    faqs: [
      { question: 'Can I move PDF pages into any order?', answer: 'Yes. Use the page controls to move pages up or down until they appear in the sequence you need.' },
      { question: 'Will the original PDF be overwritten?', answer: 'No. The tool creates a separate reordered PDF download and leaves the original file unchanged.' },
    ],
  },
  'pdf-to-jpg': {
    intro: 'Convert PDF pages into JPG images online. Each page is rendered as an individual JPEG file, with a choice of standard, high or very high image resolution.',
    steps: ['Upload the PDF you want to convert.', 'Choose the image resolution for the page renders.', 'Select Convert PDF to JPG and save the downloaded page images.'],
    tips: ['Higher resolution creates larger images and uses more memory.', 'Large or lengthy PDFs can take longer because every page must be rendered.'],
    faqs: [
      { question: 'Does PDF to JPG create one image or one image per page?', answer: 'It exports each PDF page as a separate JPG image.' },
      { question: 'Can I choose image quality?', answer: 'Choose standard, high or very high render resolution. JPG output uses a high-quality export setting.' },
    ],
  },
  'image-to-pdf': {
    intro: 'Turn multiple JPG, PNG or WebP images into one PDF document. Add images, arrange their order and create a PDF that is convenient to share, print or submit.',
    steps: ['Select the images you want to include.', 'Arrange the image order and remove any files you do not need.', 'Create and download the combined PDF.'],
    tips: ['Review image orientation and order before exporting.', 'Large images may be scaled down for practical page dimensions; transparent areas are placed on a white background.'],
    faqs: [
      { question: 'Can I convert several images into one PDF?', answer: 'Yes. Add multiple supported images and export them together as one PDF.' },
      { question: 'Which image formats are supported?', answer: 'The tool accepts JPG, PNG and WebP images.' },
    ],
  },
  'image-compressor': {
    intro: 'Reduce an image file size in your browser while balancing visual quality and dimensions. Choose an output format and compression quality, then preview and download the result.',
    steps: ['Upload a supported image file.', 'Choose the output format and adjust the quality setting.', 'Process the image, review the result and download it.'],
    tips: ['JPEG and WebP are usually better choices for photographs; PNG is useful when lossless output or transparency matters.', 'Lower quality and smaller dimensions can reduce file size but may make details less clear.'],
    faqs: [
      { question: 'Does image compression reduce quality?', answer: 'Lossy JPEG and WebP compression can reduce quality. Preview the output before using it.' },
      { question: 'Are images uploaded to a server?', answer: 'No. Image processing uses browser image and canvas capabilities on your device.' },
    ],
  },
  'compress-image-20kb': {
    intro: 'Try to compress an image to a 20KB file-size target for online forms and application uploads. The tool adjusts image quality and, when needed, dimensions, then reports whether the target was reached.',
    steps: ['Upload the original image.', 'Start the 20KB compression attempt.', 'Check the actual output size and preview before downloading.'],
    tips: ['A 20KB target can require smaller dimensions and visible quality loss, especially for detailed photographs.', 'The tool reports when the requested size cannot be reached; it does not guarantee every image can fit within 20KB.'],
    faqs: [
      { question: 'Will every image compress below 20KB?', answer: 'No. Results depend on image dimensions, content and acceptable quality. The tool reports the actual result rather than guaranteeing the target.' },
      { question: 'Can I use the output for an application form?', answer: 'Check the form instructions for required dimensions, format and file-size limits. Meeting a file-size target alone does not guarantee portal acceptance.' },
    ],
  },
  'compress-image-50kb': {
    intro: 'Try to reduce a photo or image to a 50KB file-size target for application forms and document uploads. The browser-based compressor adjusts encoding quality and may reduce dimensions to approach the requested size.',
    steps: ['Choose the image file from your device.', 'Run the 50KB compression attempt.', 'Review the resulting file size and image quality before downloading.'],
    tips: ['Keep the original image so you can retry with a different target.', 'If the image becomes too blurry, use a larger allowed file-size limit or higher dimensions where the form permits.'],
    faqs: [
      { question: 'Is 50KB compression guaranteed?', answer: 'No. Some images cannot reach 50KB without excessive quality loss. The result displays the actual output size.' },
      { question: 'Does 50KB mean the image has the correct dimensions?', answer: 'No. File size and pixel dimensions are separate requirements. Check both against the application instructions.' },
    ],
  },
  'compress-image-100kb': {
    intro: 'Try to compress an image to a 100KB target before uploading it to a website or application. Adjusted image encoding and dimensions help reduce file size while preserving as much visual detail as practical.',
    steps: ['Upload your image.', 'Run the 100KB target compression.', 'Inspect the preview and confirm the output size before downloading.'],
    tips: ['Photographs with complex detail may need more bytes than simple graphics.', 'Always follow the destination portal requirements for image format and dimensions as well as file size.'],
    faqs: [
      { question: 'Can all photos be reduced to 100KB?', answer: 'Not always. The compressor attempts the target and reports the actual size if it cannot be reached at acceptable settings.' },
      { question: 'Is this image compressor private?', answer: 'Yes. The file is processed in your browser and is not uploaded by this tool.' },
    ],
  },
  'image-resizer': {
    intro: 'Resize an image to custom pixel dimensions using a browser-based image resizer. Set the width and height, preserve the aspect ratio when needed and export to a supported image format.',
    steps: ['Upload an image to inspect its original dimensions.', 'Enter the output width and height, and choose whether to lock the aspect ratio.', 'Choose an output format, process the image and download it.'],
    tips: ['Changing width and height independently can stretch an image.', 'Upscaling cannot recreate detail that was not present in the original image.'],
    faqs: [
      { question: 'Can I resize an image to exact pixel dimensions?', answer: 'Yes. Enter the desired width and height in pixels.' },
      { question: 'What does aspect-ratio lock do?', answer: 'It keeps the original width-to-height proportion when you change one dimension, helping prevent distortion.' },
    ],
  },

  'gst-calculator': {
    intro: 'Calculate GST on a taxable amount or extract the GST component from a GST-inclusive price. Choose a rate that matches the applicable goods or services classification.',
    steps: ['Enter the amount.', 'Choose Add GST or Remove GST.', 'Select the applicable rate and review taxable value, tax and total.'],
    tips: ['For intra-state supplies, GST is generally split into CGST and SGST; inter-state supplies generally use IGST.', 'The calculator does not identify the legally applicable GST rate.'],
    faqs: [{ question: 'Which GST rates are available?', answer: 'The calculator includes 0%, 5%, 12%, 18% and 28%. Confirm the rate applicable to the specific supply.' }, { question: 'Does it split CGST and SGST?', answer: 'It shows the combined GST amount. For a typical intra-state supply, CGST and SGST are each half of the combined rate.' }],
  },
  'percentage-calculator': {
    intro: 'Calculate a percentage of a number or the percentage increase or decrease between an original and a new value.',
    steps: ['Choose Percentage of or Percentage change.', 'Enter the requested values.', 'Read the calculated result.'],
    tips: ['Percentage change uses the absolute original value as its denominator.', 'An original value of zero has no defined percentage change.'],
    faqs: [{ question: 'How do I calculate a percentage of a number?', answer: 'Enter the percentage and the number to calculate the corresponding amount.' }, { question: 'How is percentage change calculated?', answer: 'Subtract the original value from the new value, divide by the absolute original value and multiply by 100.' }],
  },
  'age-calculator': {
    intro: 'Calculate age in completed years, months and days between a date of birth and a selected as-of date.',
    steps: ['Enter the date of birth.', 'Choose the date on which to calculate age.', 'Review the age and total elapsed days.'],
    tips: ['The default as-of date is today according to your device.', 'Check the date format carefully when entering historical dates.'],
    faqs: [{ question: 'Can I calculate age on a past date?', answer: 'Yes. Choose any as-of date on or after the date of birth.' }, { question: 'Does it account for leap years?', answer: 'Yes. Calendar month and year boundaries are used for the age breakdown.' }],
  },
  'unit-converter': {
    intro: 'Convert common length, weight, volume, area, speed, temperature and digital storage units without sending values to a server.',
    steps: ['Choose a measurement category.', 'Enter a value and select the source and destination units.', 'Read the converted value or swap the units.'],
    tips: ['KB, MB and GB use decimal multiples; KiB, MiB and GiB use binary multiples.', 'Temperature conversions use the Celsius, Fahrenheit and Kelvin scales.'],
    faqs: [{ question: 'Does the converter work offline?', answer: 'Yes. Its conversion calculations run locally in your browser.' }, { question: 'Are KB and KiB the same?', answer: 'No. KB is shown as 1,000 bytes while KiB is 1,024 bytes.' }],
  },
  'salary-calculator': {
    intro: 'Estimate monthly take-home from annual fixed pay after subtracting the annual tax estimate and monthly deductions you enter. CTC and fixed pay are shown separately.',
    steps: ['Enter annual CTC and annual fixed pay.', 'Enter your own annual income-tax estimate.', 'Enter monthly deductions such as employee contributions and review the indicative result.'],
    tips: ['Do not treat CTC as monthly take-home; it may include variable pay, employer contributions and benefits.', 'Use a current payroll or tax calculation for the applicable financial year and regime.'],
    faqs: [{ question: 'Does this calculate income tax automatically?', answer: 'No. Enter your own annual tax estimate so the tool does not assume tax rules or a regime.' }, { question: 'Is the result guaranteed take-home pay?', answer: 'No. Actual payslips depend on salary structure, employer policies, deductions and tax treatment.' }],
  },
  'offer-comparison': {
    intro: 'Compare two job offers by annual CTC, fixed pay, variable pay and monthly deductions you enter. The comparison keeps fixed and variable compensation visible.',
    steps: ['Enter CTC, fixed pay, variable pay and monthly deductions for each offer.', 'Review the indicative fixed monthly amount after entered deductions.', 'Compare non-financial factors such as role, location and growth separately.'],
    tips: ['Do not compare offers on CTC alone.', 'Add tax, bonuses, equity and benefits to your decision separately when they differ.'],
    faqs: [{ question: 'Does this predict actual salary credited?', answer: 'No. It calculates fixed pay less the monthly deductions entered and does not infer tax or payroll rules.' }, { question: 'Can variable pay be guaranteed?', answer: 'The tool does not make that assumption. Check the offer letter for eligibility, targets and payout conditions.' }],
  },
  'meeting-time-calculator': {
    intro: 'Convert a meeting date and time from one selected time zone to another using the time-zone data available in your browser.',
    steps: ['Choose the meeting date and local time.', 'Select the source time zone.', 'Select the destination time zone and review the converted date and time.'],
    tips: ['Choose the correct city-based time zone to account for daylight-saving rules.', 'During daylight-saving transitions, some local times may be ambiguous or nonexistent.'],
    faqs: [{ question: 'Does it account for daylight saving?', answer: 'It uses the browser time-zone database for the selected date, including applicable daylight-saving offsets.' }, { question: 'Does it schedule or send invitations?', answer: 'No. It only converts the time; it does not connect to calendars or send invitations.' }],
  },

  'character-counter': {
    intro: "Count characters, words, lines and paragraphs as you type.",
    steps: ["Paste or type text in the editor.","Review character counts with and without spaces, plus words, lines and paragraphs.","Clear the editor to start again."],
    tips: ["Counts include Unicode code points; some combined emoji sequences may count as more than one code point.","Review the output before using it for important work."],
    faqs: [{ question: "Does it count spaces?", answer: "Yes. The separate no-spaces figure excludes whitespace characters." }, { question: "Is my text uploaded?", answer: "No. Counting happens in your browser." }],
  },
  'duplicate-line-remover': {
    intro: "Remove repeated lines while preserving the first occurrence and original order.",
    steps: ["Paste one item or phrase per line.","Choose case-sensitive matching and whether to ignore surrounding spaces.","Copy or download the unique lines."],
    tips: ["Use trim matching when copied lists contain accidental leading or trailing spaces.","Review the output before using it for important work."],
    faqs: [{ question: "Are blank lines preserved?", answer: "The first blank line is retained as a line value; repeated blank lines are removed." }, { question: "Does it change the order?", answer: "No. First occurrences remain in their original order." }],
  },
  'text-sorter': {
    intro: "Sort newline-separated text alphabetically, numerically or by line length.",
    steps: ["Paste your lines into the input.","Choose the sort order.","Copy or download the sorted result."],
    tips: ["Numeric mode compares numeric values first and uses text as a tie-breaker.","Review the output before using it for important work."],
    faqs: [{ question: "Does it sort paragraphs?", answer: "It sorts individual lines, not multi-line paragraphs." }, { question: "Is the text uploaded?", answer: "No, sorting runs locally." }],
  },
  'srt-to-txt': {
    intro: "Extract subtitle dialogue from SubRip SRT content and save plain text.",
    steps: ["Paste SRT subtitle content into the editor.","Review the extracted dialogue without cue numbers or timestamps.","Copy the text or download a TXT file."],
    tips: ["The converter removes common SRT timing and sequence lines; inspect unusual subtitle formatting.","Review the output before using it for important work."],
    faqs: [{ question: "Does it download videos?", answer: "No. It only converts caption text supplied by you." }, { question: "Can I use any subtitle file?", answer: "Use captions you own or are authorized to process." }],
  },
  'vtt-to-srt': {
    intro: "Convert WebVTT cue blocks to numbered SubRip SRT subtitles.",
    steps: ["Paste WebVTT content including its WEBVTT header.","Review the numbered cues and converted millisecond separators.","Copy the SRT or download it as a .srt file."],
    tips: ["Cue timing is retained; WebVTT styling, regions and positioning metadata are not converted.","Review the output before using it for important work."],
    faqs: [{ question: "Does this fetch captions from YouTube?", answer: "No. It converts a caption file or text you provide." }, { question: "Will all WebVTT extensions be preserved?", answer: "No. The tool focuses on basic cue timing and text." }],
  },
  'jwt-decoder': {
    intro: "Decode the Base64URL-encoded header and payload segments of a JSON Web Token.",
    steps: ["Paste a three-part JWT into the input.","Inspect the decoded JSON header and payload.","Clear the token when finished."],
    tips: ["A decoded payload is not trustworthy until the signature and claims are validated by the intended service.","Review the output before using it for important work."],
    faqs: [{ question: "Does this verify the JWT signature?", answer: "No. It only decodes the data." }, { question: "Is it safe to paste a production token?", answer: "Avoid sharing live tokens or credentials, even with a local-only tool." }],
  },
  'regex-tester': {
    intro: "Test JavaScript regular expressions against sample text and inspect matched strings and capture groups.",
    steps: ["Enter a JavaScript regular expression pattern.","Set supported JavaScript flags such as g, i, m, s, u or y.","Edit sample text and inspect match positions and capture groups."],
    tips: ["Complex patterns can take a long time due to catastrophic backtracking; only test trusted patterns.","Review the output before using it for important work."],
    faqs: [{ question: "Which regex syntax is supported?", answer: "The browser's JavaScript RegExp syntax." }, { question: "Does it send my text to a server?", answer: "No, matching runs locally." }],
  },
  'countdown-timer': {
    intro: "Run a custom countdown in the browser with start, pause and reset controls.",
    steps: ["Enter a duration in seconds.","Select Start and monitor the remaining time.","Pause or reset when needed."],
    tips: ["Background browser tabs and sleeping devices can delay visible updates.","Review the output before using it for important work."],
    faqs: [{ question: "Will it ring when the tab is closed?", answer: "No. Keep the page open; background notifications are not guaranteed." }, { question: "Is it suitable for critical timing?", answer: "No, use a dedicated reliable timer for safety-critical tasks." }],
  },
  'stopwatch': {
    intro: "Measure elapsed time with a monotonic browser clock and pause or reset the stopwatch.",
    steps: ["Select Start to begin measuring.","Select Pause to stop the display while retaining elapsed time.","Select Reset to return to zero."],
    tips: ["The elapsed value is recalculated from a monotonic clock rather than counting interval ticks.","Review the output before using it for important work."],
    faqs: [{ question: "Does it keep running after closing the page?", answer: "No." }, { question: "Can background tabs update slowly?", answer: "Yes, display refresh can be throttled while elapsed time remains clock-based." }],
  },
  'daily-planner': {
    intro: "Create a daily task list, mark completed items and keep it in local browser storage.",
    steps: ["Add a task using the input field.","Tick a task when it is complete.","Delete individual tasks or clear the list."],
    tips: ["Tasks remain in this browser profile until site data is cleared; there is no cloud backup.","Review the output before using it for important work."],
    faqs: [{ question: "Does the planner sync across devices?", answer: "No, data stays in this browser." }, { question: "Can I recover cleared browser storage?", answer: "This tool does not provide backups." }],
  },
  'habit-tracker': {
    intro: "Track daily habit check-ins with a simple list stored locally on your device.",
    steps: ["Add each habit you want to track.","Check the box when you complete a habit today.","Review the total number of check-ins shown beside each habit."],
    tips: ["The tracker records dates, not streak guarantees or reminders.","Review the output before using it for important work."],
    faqs: [{ question: "Does it send reminders?", answer: "No." }, { question: "Where is my data stored?", answer: "In local browser storage on this device." }],
  },
  'random-number-generator': {
    intro: "Generate a random integer within an inclusive minimum and maximum using Web Crypto.",
    steps: ["Enter the minimum and maximum whole numbers.","Select Generate number.","Generate again for another random value."],
    tips: ["The range must fit safe JavaScript integers; output is generated with rejection sampling to avoid modulo bias.","Review the output before using it for important work."],
    faqs: [{ question: "Are numbers cryptographically generated?", answer: "Yes, using the browser Web Crypto API." }, { question: "Can I reproduce a result with a seed?", answer: "No, this tool does not use a user seed." }],
  },
  'color-picker': {
    intro: "Choose a color and inspect its HEX, RGB and HSL representations.",
    steps: ["Use the color input to select a color.","Review the HEX, RGB and HSL values.","Copy the format you need."],
    tips: ["HEX input accepts six-digit RGB values; transparency is not represented.","Review the output before using it for important work."],
    faqs: [{ question: "Does it support alpha?", answer: "The current values represent opaque RGB colors." }, { question: "Can I copy CSS values?", answer: "Yes, copy HEX, RGB or HSL." }],
  },
  'text-to-speech': {
    intro: "Read text aloud with the speech synthesis voices provided by your browser or operating system.",
    steps: ["Enter or paste the text to read.","Choose an available device voice and adjust the speech speed.","Select Speak, then Stop when finished."],
    tips: ["Voice quality, languages and offline support depend on installed browser or operating-system voices.","Review the output before using it for important work."],
    faqs: [{ question: "Does KeepToolkit upload my text?", answer: "No, the browser speech engine handles the text." }, { question: "Can I download an MP3?", answer: "No, this tool plays speech through the device and does not create an audio file." }],
  },
  'video-to-mp3': {
    intro: 'Extract the audio track from supported video files and encode it as MP3 in the browser. The media conversion engine and MP3 encoder are loaded only when the user starts conversion.',
    steps: ['Choose a supported video file up to 100 MB and 20 minutes.', 'Select Extract MP3 and wait for the media engine to load.', 'Review the output size and duration.', 'Download the MP3 audio file.'],
    tips: ['The browser must be able to decode the source audio codec; unsupported formats or encrypted media may fail.', 'The first conversion downloads the lazy-loaded media and MP3 encoder modules.', 'Only process media you own or are authorized to use.'],
    faqs: [
      { question: 'Does this download audio from a YouTube URL?', answer: 'No. It only processes a video file that you select from your device.' },
      { question: 'Are video files uploaded?', answer: 'No. The selected file is processed locally in your browser.' },
      { question: 'Why might conversion fail?', answer: 'Input container and codec support varies by browser. Files without an audio track or with unsupported codecs cannot be converted.' },
    ],
  },
  'video-compressor': {
    intro: 'Re-encode a supported video in real time using the browser MediaRecorder API and export a WebM file with a selected target video bitrate.',
    steps: ['Choose a browser-decodable video up to 100 MB and 10 minutes.', 'Select a target bitrate based on your quality and size needs.', 'Select Compress to WebM and keep the tab active while the video plays through.', 'Compare the output size with the original and download the WebM file.'],
    tips: ['The source must be decodable by your browser and MediaRecorder must support WebM.', 'A lower bitrate can reduce quality; the output may still be larger than the source.', 'This records in real time, so a ten-minute clip can take about ten minutes to process.'],
    faqs: [
      { question: 'Does it export MP4?', answer: 'No. This browser-native version exports WebM only. Browser codec support varies.' },
      { question: 'Will every video compress?', answer: 'No. The browser must decode the source codec and support WebM recording. Unsupported formats show an error.' },
      { question: 'Is the video uploaded?', answer: 'No. The browser reads and records the video locally. Keep the tab active until processing completes.' },
    ],
  },
  'video-metadata-viewer': {
    intro: "Inspect basic video duration, frame dimensions, file size and MIME type using browser media metadata.",
    steps: ["Choose a video file from your device.","Wait for the browser to read the media metadata.","Review duration, dimensions, size and MIME type."],
    tips: ["Browser support depends on the video's container and codec; this is not a forensic metadata inspector.","Review the output before using it for important work."],
    faqs: [{ question: "Is the video uploaded?", answer: "No, it is loaded locally in the browser." }, { question: "Does it show camera GPS metadata?", answer: "No, only basic browser-exposed media properties." }],
  },
  'currency-converter': {
    intro: "Convert supported currencies using dated reference rates from Frankfurter's public exchange-rate API.",
    steps: ["Enter an amount and select the source and target currencies.","Select Convert to request the latest available reference rate.","Review the converted amount, rate and observation date."],
    tips: ["Reference rates are not live trading, remittance, bank card or guaranteed transaction quotes.","Review the output before using it for important work."],
    faqs: [{ question: "How fresh are rates?", answer: "Frankfurter aggregates rates published by central banks and other official providers; publication frequency varies." }, { question: "Does it need an API key?", answer: "The public Frankfurter API does not require one; a network connection is needed." }],
  },
  'jpg-to-png': {
    intro: "Convert JPG images to PNG using the browser canvas.",
    steps: ["Choose a JPG image.","Select Convert to PNG.","Download the resulting PNG file."],
    tips: ["PNG output is lossless for the decoded pixels, but cannot restore detail lost in the original JPG.","Review the output before using it for important work."],
    faqs: [{ question: "Does conversion happen online on a server?", answer: "No, it happens in your browser." }, { question: "Does it preserve EXIF metadata?", answer: "Canvas re-encoding does not preserve common embedded metadata." }],
  },
  'png-to-jpg': {
    intro: "Convert PNG images to JPG with an adjustable output quality setting.",
    steps: ["Choose a PNG image.","Set the JPG quality level.","Select Convert to JPG and download the result."],
    tips: ["Transparent pixels are composited onto a white background because JPG does not support transparency.","Review the output before using it for important work."],
    faqs: [{ question: "Can JPG keep transparency?", answer: "No, JPG has no alpha channel." }, { question: "Can I adjust quality?", answer: "Yes, use the quality slider before conversion." }],
  },
  'jpg-to-webp': {
    intro: "Convert JPG images to WebP in the browser with adjustable output quality.",
    steps: ["Choose a JPG image.","Adjust the WebP quality level.","Select Convert to WebP and download the output."],
    tips: ["WebP output support depends on the browser; the tool checks the actual exported MIME type.","Review the output before using it for important work."],
    faqs: [{ question: "Does WebP always look better?", answer: "Results depend on image content and quality settings." }, { question: "Is the image uploaded?", answer: "No, conversion uses the browser canvas." }],
  },
  'word-to-pdf': {
    intro: 'Convert a DOCX Word document to PDF locally in your browser. Basic text, headings, lists and many inline images are rendered into a downloadable PDF.',
    steps: ['Choose a DOCX file up to 20 MB.', 'Select Convert to PDF and wait for the browser conversion to finish.', 'Open the downloaded PDF and check page breaks, images and formatting before sharing.'],
    tips: ['The converter supports DOCX files, not legacy .doc files.', 'Complex layouts, floating objects, embedded fonts and some page-level formatting may change during conversion.', 'Your document is processed in your browser and is not uploaded.'],
    faqs: [{ question: 'Can I convert an old .doc file?', answer: 'No. Save it as .docx in Word or another office editor first.' }, { question: 'Will the PDF look exactly like Word?', answer: 'Not always. Basic document content is retained, but complex formatting and page layout can differ.' }, { question: 'Is my document uploaded?', answer: 'No. Conversion happens locally in your browser.' }],
  },
  'pdf-to-word': {
    intro: 'Extract selectable text from a PDF and place it into an editable DOCX Word document. Text is grouped into approximate lines and page breaks are retained.',
    steps: ['Choose a PDF up to 50 MB and 30 pages.', 'Select Convert to Word.', 'Review the generated DOCX and correct any reading-order or spacing issues.'],
    tips: ['Only selectable text is extracted; scanned PDFs need PDF OCR first.', 'Columns, tables, images, fonts and exact page layout are not reconstructed.', 'Check names, numbers and special characters against the source PDF.'],
    faqs: [{ question: 'Does this preserve the original PDF layout?', answer: 'No. It creates editable text with approximate line order and page breaks, not an exact visual replica.' }, { question: 'Can it convert scanned PDFs?', answer: 'Not directly. Run PDF OCR first; this tool requires a selectable text layer.' }, { question: 'Are PDFs uploaded?', answer: 'No. Text extraction and DOCX generation happen locally in your browser.' }],
  },

}
