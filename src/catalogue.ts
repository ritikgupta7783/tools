export type ToolStatus = 'available' | 'planned' | 'restricted'
export type Tool = {
  name: string
  description: string
  slug: string
  aliases: string[]
  status: ToolStatus
}

export type ToolCategory = {
  name: string
  description: string
  icon: string
  tools: Tool[]
}

const restricted = (name: string, description: string, slug: string, aliases: string[] = []): Tool =>
  ({ name, description, slug, aliases, status: 'restricted' })

export const catalogue: ToolCategory[] = [
  {
    name: 'PDF & Documents', description: 'Prepare, organize and convert documents.', icon: 'FileText',
    tools: [
      {name: 'Document Preparation Workspace', description: 'Prepare application photos, signatures and thumb impressions with exam-cycle presets, custom dimensions and transparent signature background cleaning.', slug: 'document-preparation', aliases: ['photo signature resize', 'application photo', 'document image prep', 'signature background cleaner', 'exam photo resizer', 'thumb impression resize'], status: 'available'},
      {name: 'Word to PDF', description: 'Convert a Microsoft Word DOCX document into a downloadable PDF in your browser.', slug: 'word-to-pdf', aliases: ['docx to pdf', 'ms word to pdf', 'microsoft word to pdf'], status: 'available'},
      {name: 'PDF to Word', description: 'Extract selectable PDF text into an editable Microsoft Word DOCX document.', slug: 'pdf-to-word', aliases: ['pdf to docx', 'pdf to doc', 'pdf to ms word'], status: 'available'},
      {name: 'Merge PDF', description: 'Combine multiple PDF files into one document.', slug: 'merge-pdf', aliases: ['join pdf', 'combine pdf'], status: 'available'},
      {name: 'Split PDF', description: 'Extract selected pages into separate PDF files.', slug: 'split-pdf', aliases: ['extract pdf'], status: 'available'},
      {name: 'Compress PDF', description: 'Create a smaller image-based PDF with selectable quality and honest size comparison.', slug: 'compress-pdf', aliases: ['reduce pdf size', 'shrink pdf'], status: 'available'},
      {name: 'Image to PDF', description: 'Turn JPG, PNG or WebP images into a single PDF.', slug: 'image-to-pdf', aliases: ['jpg to pdf', 'png to pdf'], status: 'available'},
      {name: 'PDF to JPG', description: 'Convert each PDF page into a downloadable JPG image.', slug: 'pdf-to-jpg', aliases: ['pdf to image', 'convert pdf to jpg'], status: 'available'},
      {name: 'Rotate PDF', description: 'Rotate all pages and save an updated PDF.', slug: 'rotate-pdf', aliases: [], status: 'available'},
      {name: 'Reorder PDF Pages', description: 'Change the order of pages in a PDF and download the result.', slug: 'reorder-pdf', aliases: ['organize pdf pages', 'sort pdf pages'], status: 'available'},
      {name: 'Add PDF Page Numbers', description: 'Add centered page numbers to every page of a PDF.', slug: 'add-pdf-page-numbers', aliases: ['number pdf pages', 'pdf page numbering'], status: 'available'},
      {name: 'PDF Metadata Viewer & Remover', description: 'Inspect common PDF information fields and clear them from a new copy.', slug: 'pdf-metadata', aliases: ['pdf metadata remover', 'pdf properties', 'remove pdf author', 'pdf document info'], status: 'available'},
      {name: 'Delete PDF Pages', description: 'Remove selected pages from a PDF and download a new document.', slug: 'delete-pdf-pages', aliases: ['remove pdf pages'], status: 'available'},
      {name: 'PDF OCR', description: 'Extract editable text from scanned PDF pages in English or Hindi.', slug: 'pdf-ocr', aliases: ['scanned pdf to text', 'pdf text extractor', 'hindi pdf ocr', 'english pdf ocr'], status: 'available'},
      {name: 'Image to Text (OCR)', description: 'Extract editable English or Hindi text from images locally in your browser.', slug: 'image-ocr', aliases: ['ocr', 'photo to text', 'jpg to text', 'image text extractor', 'hindi ocr', 'english ocr'], status: 'available'},
      {name:'PDF Redaction',description:'Cover selected PDF page areas in a new rasterized PDF with permanent pixel-level redaction marks.',slug:'pdf-redaction',aliases:['black out pdf text','redact pdf online','hide pdf information'],status:'available'},
      {name:'Compare PDF Files',description:'Compare extractable text in two PDF files page by page and review changes.',slug:'pdf-compare',aliases:['pdf diff','compare two pdfs','pdf comparison tool','find pdf differences'],status:'available'},
      {name:'Visual PDF Comparison',description:'Compare rendered PDF pages pixel by pixel to highlight visual changes in text, images and layout.',slug:'pdf-visual-compare',aliases:['visual pdf diff','pdf image compare','compare pdf appearance','pdf pixel difference'],status:'available'},
    ],
  },
  {
    name: 'Image Tools', description: 'Resize, compress and convert images.', icon: 'Image',
    tools: [
      {name: 'Image Compressor', description: 'Make image files smaller while balancing quality.', slug: 'image-compressor', aliases: ['compress photo'], status: 'available'},
      {name: 'Image Resizer', description: 'Resize images to custom dimensions.', slug: 'image-resizer', aliases: [], status: 'available'},
      {name: 'Compress to 20KB', description: 'Try to prepare an image within a 20 KB target.', slug: 'compress-image-20kb', aliases: [], status: 'available'},
      {name: 'Compress to 50KB', description: 'Try to prepare an image within a 50 KB target.', slug: 'compress-image-50kb', aliases: [], status: 'available'},
      {name: 'Compress to 100KB', description: 'Try to prepare an image within a 100 KB target.', slug: 'compress-image-100kb', aliases: [], status: 'available'},
      {name: 'Passport Photo Print Sheet', description: 'Arrange multiple passport or ID photos on 4×6 inch or A4 paper.', slug: 'passport-photo-print-sheet', aliases: ['passport photo 4x6', 'passport photo sheet', 'photo print sheet'], status: 'available'},
      {name: 'Passport Photo Studio', description: 'Prepare standard ID photo crops and multi-copy print sheets with fixed pixel dimensions.', slug: 'passport-photo-studio', aliases: ['passport size photo maker', '35x45 photo', '2x2 photo', 'id photo maker'], status: 'available'},
      {name: 'Signature & Thumb Impression Studio', description: 'Resize signatures and thumb impressions, compress to file-size limits and export cleaned transparent signature PNGs.', slug: 'signature-thumb-studio', aliases: ['signature resizer', 'signature cleaner', 'thumb impression resizer', 'transparent signature', 'remove signature background'], status: 'available'},
      {name: 'Bulk Image Compressor', description: 'Compress or convert up to 20 images together and download a ZIP.', slug: 'bulk-image-tools', aliases: ['batch image compressor', 'bulk photo compressor', 'compress multiple images'], status: 'available'},
      {name: 'JPG, PNG & WebP Converter', description: 'Convert one or more images between JPG, PNG and WebP formats.', slug: 'image-format-converter', aliases: ['image converter', 'jpg to png', 'png to jpg', 'webp converter', 'convert image format'], status: 'available'},
      {name: 'Image Cropper', description: 'Crop images to freeform, square, portrait, landscape and ID-photo aspect ratios.', slug: 'image-cropper', aliases: ['crop photo', 'crop picture', 'online photo cropper'], status: 'available'},
      {name:'JPG to PNG',description:'Convert JPG images to PNG locally in your browser.',slug:'jpg-to-png',aliases:['jpeg to png'],status:'available'},
      {name:'PNG to JPG',description:'Convert PNG images to JPG locally in your browser.',slug:'png-to-jpg',aliases:['png to jpeg'],status:'available'},
      {name:'JPG to WebP',description:'Convert JPG images to WebP locally in your browser.',slug:'jpg-to-webp',aliases:['jpeg to webp'],status:'available'},
      {name: 'Image Metadata Remover', description: 'Remove common EXIF, GPS, camera and comment metadata by re-encoding an image locally.', slug: 'image-metadata-remover', aliases: ['remove exif', 'remove gps from photo', 'strip image metadata', 'photo privacy', 'remove camera data'], status: 'available'},
    ],
  },
  {
    name: 'Text & Writing', description: 'Small text utilities for everyday work.', icon: 'Type',
    tools: [
      {name: 'Word Counter', description: 'Count words, characters and paragraphs.', slug: 'word-counter', aliases: [], status: 'available'},
      {name:'Character Counter',description:'Count characters, words, lines and paragraphs.',slug:'character-counter',aliases:['letter counter'],status:'available'},
      {name: 'Text Case Converter', description: 'Change text to upper, lower or title case.', slug: 'text-case-converter', aliases: [], status: 'available'},
      {name:'Duplicate Line Remover',description:'Remove repeated lines while preserving first occurrence and order.',slug:'duplicate-line-remover',aliases:['remove duplicate text lines'],status:'available'},
      {name:'Text Sorter',description:'Sort text lines alphabetically, numerically or by length.',slug:'text-sorter',aliases:['sort lines online'],status:'available'},
      {name:'SRT to TXT',description:'Extract dialogue from SubRip subtitle text into a TXT file.',slug:'srt-to-txt',aliases:['srt subtitle to text'],status:'available'},
      {name:'VTT to SRT',description:'Convert WebVTT captions to numbered SRT subtitles.',slug:'vtt-to-srt',aliases:['webvtt to srt'],status:'available'},
    ],
  },
  {
    name: 'Developer Tools', description: 'Format, inspect and encode data locally.', icon: 'Code2',
    tools: [
      {name: 'JSON Formatter', description: 'Format and validate JSON data.', slug: 'json-formatter', aliases: ['json beautifier', 'json validator'], status: 'available'},
      {name: 'HTML Formatter', description: 'Format HTML markup with consistent indentation and readable structure.', slug: 'html-formatter', aliases: ['html beautifier', 'pretty html'], status: 'available'},
      {name: 'CSS Minifier', description: 'Minify CSS code with a standards-aware compiler.', slug: 'css-minifier', aliases: ['compress css'], status: 'available'},
      {name: 'JavaScript Minifier', description: 'Minify JavaScript code with a standards-aware compiler.', slug: 'javascript-minifier', aliases: ['js minifier', 'compress javascript'], status: 'available'},
      {name: 'Base64 Encoder / Decoder', description: 'Encode text to Base64 or decode Base64 to readable text.', slug: 'base64', aliases: ['base64 encode', 'base64 decode'], status: 'available'},
      {name: 'URL Encoder / Decoder', description: 'Encode or decode URL components and complete URI strings.', slug: 'url-encoder-decoder', aliases: ['url encode', 'url decode', 'percent encoding'], status: 'available'},
      {name:'JWT Decoder',description:'Decode JSON Web Token header and payload locally without signature verification.',slug:'jwt-decoder',aliases:['json web token decoder'],status:'available'},
      {name: 'UUID Generator', description: 'Generate random version 4 UUID identifiers locally.', slug: 'uuid-generator', aliases: ['guid generator', 'random uuid', 'uuid v4'], status: 'available'},
      {name:'Regex Tester',description:'Test JavaScript regular expressions and inspect matches and capture groups.',slug:'regex-tester',aliases:['regular expression tester'],status:'available'},
    ],
  },
  {
    name: 'Calculators & Converters', description: 'Quick calculations and useful conversions.', icon: 'Calculator',
    tools: [
      {name: 'Percentage Calculator', description: 'Calculate a percentage of a number or percentage change.', slug: 'percentage-calculator', aliases: ['percentage increase', 'percentage decrease'], status: 'available'},
      {name: 'Age Calculator', description: 'Calculate age in years, months and days on a selected date.', slug: 'age-calculator', aliases: ['date of birth calculator'], status: 'available'},
      {name: 'Unit Converter', description: 'Convert length, weight, volume, area, speed, temperature and digital storage.', slug: 'unit-converter', aliases: ['measurement converter'], status: 'available'},
      {name:'Currency Converter',description:'Convert supported currencies with dated reference rates from Frankfurter.',slug:'currency-converter',aliases:['exchange rate calculator','usd to inr','forex converter'],status:'available'},
      {name: 'GST Calculator', description: 'Calculate GST-inclusive and GST-exclusive amounts with a tax breakdown.', slug: 'gst-calculator', aliases: ['gst inclusive', 'gst exclusive', 'cgst sgst calculator'], status: 'available'},
      {name: 'India Salary Calculator', description: 'Estimate monthly take-home from fixed pay, entered tax and deductions.', slug: 'salary-calculator', aliases: ['ctc calculator', 'in hand salary', 'salary in hand'], status: 'available'},
      {name: 'Job Offer Comparison', description: 'Compare two compensation packages using fixed pay, variable pay and deductions.', slug: 'offer-comparison', aliases: ['compare job offers', 'salary package comparison'], status: 'available'},
      {name: 'Meeting Time Calculator', description: 'Convert a meeting date and time between common time zones.', slug: 'meeting-time-calculator', aliases: ['time zone converter', 'timezone meeting planner'], status: 'available'},
    ],
  },
  {
    name: 'Productivity', description: 'Simple tools to help plan and focus.', icon: 'Clock3',
    tools: [
      {name: 'Pomodoro Timer', description: 'Work in focused intervals with breaks.', slug: 'pomodoro-timer', aliases: ['focus timer'], status: 'available'},
      {name:'Countdown Timer',description:'Set and run a custom browser countdown timer.',slug:'countdown-timer',aliases:['online countdown'],status:'available'},
      {name:'Stopwatch',description:'Measure elapsed time with start, pause and reset.',slug:'stopwatch',aliases:['online stopwatch'],status:'available'},
      {name:'Daily Planner',description:'Create and complete a daily task list saved on this device.',slug:'daily-planner',aliases:['daily to do list'],status:'available'},
      {name:'Habit Tracker',description:'Track daily habit check-ins in local browser storage.',slug:'habit-tracker',aliases:['daily habit tracker'],status:'available'},
      {name:'Random Number Generator',description:'Generate a cryptographically random integer in a chosen range.',slug:'random-number-generator',aliases:['random integer'],status:'available'},
    ],
  },
  {
    name: 'QR & Generators', description: 'Create useful codes and everyday values.', icon: 'QrCode',
    tools: [
      {name: 'QR Code Generator', description: 'Create and download QR codes for website links or plain text.', slug: 'qr-code-generator', aliases: ['make qr', 'qr maker', 'url to qr'], status: 'available'},
      {name: 'Bulk QR Code Generator', description: 'Create up to 100 QR codes from TXT or CSV and download them together as a ZIP.', slug: 'qr-batch-generator', aliases: ['batch qr generator', 'csv to qr', 'bulk qr codes'], status: 'available'},
      {name: 'Password Generator', description: 'Generate strong random passwords locally using cryptographic randomness.', slug: 'password-generator', aliases: ['random password', 'secure password'], status: 'available'},
      {name:'Color Picker',description:'Choose a color and copy HEX, RGB and HSL values.',slug:'color-picker',aliases:['hex color picker','rgb color picker'],status:'available'},
      {name:'Text to Speech',description:'Read text aloud using voices available on your device.',slug:'text-to-speech',aliases:['tts','online text reader'],status:'available'},
    ],
  },
  {
    name: 'Video & Captions', description: 'Work with media you own or are authorized to use.', icon: 'Clapperboard',
    tools: [
      {name:'Video Compressor',description:'Re-encode supported browser video as WebM with a selectable target bitrate.',slug:'video-compressor',aliases:['compress mp4','reduce video size','video size reducer'],status:'available'},
      {name:'Video to MP3',description:'Extract the audio track from a video and export MP3 locally in your browser.',slug:'video-to-mp3',aliases:['extract audio from video','mp4 to mp3','video audio extractor'],status:'available'},
      {name:'Video Metadata Viewer',description:'Inspect video duration, dimensions, file size and media type in your browser.',slug:'video-metadata-viewer',aliases:['video properties viewer'],status:'available'},
      restricted('YouTube Video Downloader', 'Unavailable while a compliant, approved method is not established.', 'youtube-downloader'),
      restricted('Instagram Reels Downloader', 'Direct downloading of arbitrary Instagram Reels is unavailable without an approved, compliant platform workflow. Use only content you own or are authorized to download.', 'instagram-reels-downloader', ['instagram downloader', 'reels video downloader']),
      restricted('YouTube Shorts Transcript', 'Shorts transcript extraction from platform URLs is unavailable without an authorized captions workflow. User-provided caption files can be supported separately.', 'youtube-shorts-transcript', ['youtube transcript', 'shorts captions', 'youtube shorts captions']),
    ],
  },
]