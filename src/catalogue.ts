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

const planned = (name: string, description: string, slug: string, aliases: string[] = []): Tool =>
  ({ name, description, slug, aliases, status: 'planned' })

const restricted = (name: string, description: string, slug: string, aliases: string[] = []): Tool =>
  ({ name, description, slug, aliases, status: 'restricted' })

export const catalogue: ToolCategory[] = [
  {
    name: 'PDF & Documents', description: 'Prepare, organize and convert documents.', icon: 'FileText',
    tools: [
      {name: 'Document Preparation Workspace', description: 'Prepare application photos, signatures and thumb impressions with exam-cycle presets, custom dimensions and transparent signature background cleaning.', slug: 'document-preparation', aliases: ['photo signature resize', 'application photo', 'document image prep', 'signature background cleaner', 'exam photo resizer', 'thumb impression resize'], status: 'available'},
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
      planned('PDF Redaction', 'Permanently remove sensitive document content.', 'pdf-redaction'),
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
      planned('JPG to PNG', 'Convert JPG images to PNG.', 'jpg-to-png'),
      planned('PNG to JPG', 'Convert PNG images to JPG.', 'png-to-jpg'),
      planned('JPG to WebP', 'Convert JPG images to WebP.', 'jpg-to-webp'),
      {name: 'Image Metadata Remover', description: 'Remove common EXIF, GPS, camera and comment metadata by re-encoding an image locally.', slug: 'image-metadata-remover', aliases: ['remove exif', 'remove gps from photo', 'strip image metadata', 'photo privacy', 'remove camera data'], status: 'available'},
    ],
  },
  {
    name: 'Text & Writing', description: 'Small text utilities for everyday work.', icon: 'Type',
    tools: [
      {name: 'Word Counter', description: 'Count words, characters and paragraphs.', slug: 'word-counter', aliases: [], status: 'available'},
      planned('Character Counter', 'Count characters with and without spaces.', 'character-counter'),
      {name: 'Text Case Converter', description: 'Change text to upper, lower or title case.', slug: 'text-case-converter', aliases: [], status: 'available'},
      planned('Duplicate Line Remover', 'Remove repeated lines from text.', 'duplicate-line-remover'),
      planned('Text Sorter', 'Sort lines alphabetically or numerically.', 'text-sorter'),
      planned('SRT to TXT', 'Extract readable text from subtitle files.', 'srt-to-txt'),
      planned('VTT to SRT', 'Convert WebVTT subtitles into SRT format.', 'vtt-to-srt'),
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
      planned('JWT Decoder', 'Inspect JWT header and payload locally.', 'jwt-decoder'),
      {name: 'UUID Generator', description: 'Generate random version 4 UUID identifiers locally.', slug: 'uuid-generator', aliases: ['guid generator', 'random uuid', 'uuid v4'], status: 'available'},
      planned('Regex Tester', 'Test regular expressions against sample text.', 'regex-tester'),
    ],
  },
  {
    name: 'Calculators & Converters', description: 'Quick calculations and useful conversions.', icon: 'Calculator',
    tools: [
      {name: 'Percentage Calculator', description: 'Calculate a percentage of a number or percentage change.', slug: 'percentage-calculator', aliases: ['percentage increase', 'percentage decrease'], status: 'available'},
      {name: 'Age Calculator', description: 'Calculate age in years, months and days on a selected date.', slug: 'age-calculator', aliases: ['date of birth calculator'], status: 'available'},
      {name: 'Unit Converter', description: 'Convert length, weight, volume, area, speed, temperature and digital storage.', slug: 'unit-converter', aliases: ['measurement converter'], status: 'available'},
      planned('Currency Converter', 'Convert supported currencies using sourced rates.', 'currency-converter'),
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
      planned('Countdown Timer', 'Start a simple countdown.', 'countdown-timer'),
      planned('Stopwatch', 'Measure elapsed time.', 'stopwatch'),
      planned('Daily Planner', 'Organize tasks for the day.', 'daily-planner'),
      planned('Habit Tracker', 'Track daily habits on your device.', 'habit-tracker'),
      planned('Random Number Generator', 'Generate a number within a chosen range.', 'random-number-generator'),
    ],
  },
  {
    name: 'QR & Generators', description: 'Create useful codes and everyday values.', icon: 'QrCode',
    tools: [
      {name: 'QR Code Generator', description: 'Create and download QR codes for website links or plain text.', slug: 'qr-code-generator', aliases: ['make qr', 'qr maker', 'url to qr'], status: 'available'},
      {name: 'Password Generator', description: 'Generate strong random passwords locally using cryptographic randomness.', slug: 'password-generator', aliases: ['random password', 'secure password'], status: 'available'},
      planned('Color Picker', 'Choose a color and copy its values.', 'color-picker'),
      planned('Text to Speech', 'Read text aloud using browser voices.', 'text-to-speech'),
    ],
  },
  {
    name: 'Video & Captions', description: 'Work with media you own or are authorized to use.', icon: 'Clapperboard',
    tools: [
      planned('Video Compressor', 'Compress a video file you provide.', 'video-compressor'),
      planned('Video to MP3', 'Extract audio from an authorized video file.', 'video-to-mp3'),
      planned('Video Metadata Viewer', 'Inspect basic video file metadata.', 'video-metadata-viewer'),
      restricted('YouTube Video Downloader', 'Unavailable while a compliant, approved method is not established.', 'youtube-downloader'),
      restricted('Instagram Reels Downloader', 'Direct downloading of arbitrary Instagram Reels is unavailable without an approved, compliant platform workflow. Use only content you own or are authorized to download.', 'instagram-reels-downloader', ['instagram downloader', 'reels video downloader']),
      restricted('YouTube Shorts Transcript', 'Shorts transcript extraction from platform URLs is unavailable without an authorized captions workflow. User-provided caption files can be supported separately.', 'youtube-shorts-transcript', ['youtube transcript', 'shorts captions', 'youtube shorts captions']),
    ],
  },
]