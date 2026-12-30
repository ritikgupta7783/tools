# Third-party notices

KeepToolkit uses third-party open-source software. Review the exact package versions and license files before each production release.

## Media conversion (lazy-loaded)

- **Mediabunny** — package `mediabunny`; license: MPL-2.0. Project: https://github.com/Vanilagy/mediabunny
- **Mediabunny MP3 encoder** — package `@mediabunny/mp3-encoder`; license: MPL-2.0. Its bundled MP3 implementation uses LAME, which is licensed under LGPL terms. Project and license notes: https://github.com/Vanilagy/mediabunny/tree/main/packages/mp3-encoder
- The media packages are imported only when a user opens and starts the relevant conversion workflow. Keep the corresponding source/license notices available and review MPL/LGPL obligations, source-code availability and any changes before deployment.

## Existing browser utilities

- **PDF.js** — Apache-2.0; https://github.com/mozilla/pdf.js
- **pdf-lib** — MIT; https://github.com/Hopding/pdf-lib
- **Tesseract.js** — Apache-2.0; https://github.com/naptha/tesseract.js
- **JSZip** — MIT/GPL-3.0 dual license; https://github.com/Stuk/jszip
- **QRCode** — MIT; https://github.com/soldair/node-qrcode
- **esbuild-wasm** — MIT; https://github.com/evanw/esbuild

This list is an engineering notice, not legal advice or a complete license audit. Confirm every dependency's installed license and transitive notices from the exact lockfile before production release.
