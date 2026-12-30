# Privacy, Security and Platform Compliance

This document defines launch-blocking rules for file processing, third-party integrations and user trust. It is an engineering checklist, not legal advice. Obtain qualified review for final privacy policy, terms and jurisdiction-specific obligations.

## 1. Privacy-by-design
- Process user files in the browser by default.
- Do not upload files just for convenience.
- State clearly when a feature sends data to a third party.
- Never send file contents, filenames, document text, image pixels, passwords, JWTs, transcripts or private URLs to analytics.
- Do not persist uploaded files in localStorage/IndexedDB unless a feature explicitly requires it and the user is told.
- Clear in-memory references and temporary outputs on reset/exit.
- Revoke Blob URLs when no longer needed.
- Avoid third-party scripts on tool pages unless documented.
- Use HTTPS in production.
- Provide contact and privacy information before collecting data.

## 2. Local/remote processing disclosure
Only display "processed locally" when the complete processing path is local. If a feature calls an API, uploads a file or sends content to a remote model, disclose this before the action.

Local disclosure example: "Your file is processed in this browser and is not uploaded by this tool."

Remote disclosure must identify provider, data sent, purpose, retention/deletion policy where known, costs/limits and consent requirements. Do not make absolute privacy claims that have not been verified.

## 3. File input security
Even client-only tools must defend against malformed or unexpectedly large files:
- Allowlist supported extensions/formats.
- Check file size and file count before reading.
- Treat MIME as a hint, not proof.
- Inspect file signatures where practical.
- Render filenames safely; never use them as filesystem paths.
- Bound processing time and memory.
- Handle corrupt, encrypted and unsupported files.
- Never execute uploaded content.
- Keep parser/codec dependencies updated.
- Test malformed inputs and fuzz representative parsers where practical.

For future server uploads: revalidate server-side; generate random storage names; isolate storage from web root; restrict content types/sizes; scan malware where appropriate; apply rate limits; use short retention and automatic deletion; do not log file contents/secrets; prevent path traversal, SSRF and resource-exhaustion attacks.

Reference: OWASP File Upload Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html

## 4. Passwords and tokens
- Generate passwords using Web Crypto secure randomness.
- Do not transmit, store or log generated passwords.
- Do not send user-provided passwords to analytics.
- JWT decoder is local inspection only; decoding does not validate signature, issuer, audience or expiry.
- Never imply a decoded token is trusted.
- Warn users before pasting production secrets.

## 5. YouTube requirements
YouTube developer policies prohibit API clients from enabling downloading/importing/backing up/storing copies of YouTube audiovisual content without prior written approval.

Official captions API:
- Caption track listing/downloading has permission constraints.
- captions.download requires the caller to have permission to edit the video's captions.
- It is not a general public-caption download endpoint.

Therefore:
- Do not build arbitrary YouTube video/Shorts downloading using undocumented endpoints, scraping or API workarounds.
- Do not bypass login, paywalls, DRM, rate limits or access controls.
- Do not advertise arbitrary public-video transcript extraction as an official YouTube API capability.
- Potential alternatives: user uploads media they own/control; user supplies exported SRT/VTT/text; authorized channel-owner OAuth workflow; third-party provider only after verifying rights, terms, permissions and data handling.
- Any alternative requires feature-specific review.

Sources:
- https://developers.google.com/youtube/terms/developer-policies/
- https://developers.google.com/youtube/data/guides/implementation/captions
- https://developers.google.com/youtube/data/reference/rest/v3/captions/download

## 6. Instagram requirements
A public Reel URL is not permission to download or redistribute media.
- Do not scrape consumer accounts or use undocumented endpoints.
- Do not bypass authentication, privacy settings, rate limits or platform controls.
- Use Meta documented APIs only within intended account, permission and product scope.
- Do not ship an Instagram downloader until a legitimate API/rights pathway is confirmed and reviewed.
- User-provided video conversion/compression can be considered independently.
- Keep downloader entries Restricted until approved; do not link broken or misleading forms.

Reference: https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api

## 7. Copyright and acceptable use
Users must have rights to process files they provide. Publish acceptable-use rules. Do not encourage infringement or redistribution of protected media. Provide a contact/takedown process if the site later hosts user content. Do not host converted outputs publicly by default.

## 8. Third-party APIs and AI review
Before integration, record exact use case; official permitted usage; data transmitted; processing location/retention; subprocessors where relevant; rate limits/pricing; authentication; errors/timeouts; user disclosure/consent; fallback and shutdown plan.

Never expose secret credentials in browser code or Vite-exposed variables. Use server-side secret storage when required.

## 9. Analytics and advertising
Analytics may record coarse events such as tool opened, action started/completed, operation type, error category, device class or broad size bucket.

Never include filenames, file bytes/content, document text, image data, private URLs/tokens, passwords, API keys, JWTs, transcript text or personally identifying form data.

Ads, if added:
- must not obscure tool controls;
- must not resemble upload/download buttons;
- must not create accidental clicks;
- must not delay or block tasks;
- must not be inserted deceptively into progress/results.
Review current ad network policies before integration.

## 10. Operational safeguards
Maintain dependencies; run vulnerability/secret checks; protect GitHub/deployment secrets; separate preview/production; rate-limit future paid APIs; set spend alerts/quotas; monitor errors without file contents; publish incident contact and reporting process.

## 11. Launch blockers
- [ ] Privacy policy reviewed and published.
- [ ] Terms and acceptable-use rules published.
- [ ] Contact method works.
- [ ] File limits documented.
- [ ] Local/remote disclosures accurate.
- [ ] No file content or sensitive input sent to analytics.
- [ ] Temporary data cleaned up.
- [ ] Third-party APIs reviewed.
- [ ] YouTube/Instagram downloader features remain restricted unless approved.
- [ ] Production secrets outside client bundles.
- [ ] HTTPS and secure headers configured.
- [ ] Dependency/build checks pass.


## Document Preparation Workspace: presets and signature cleanup
- Application presets must name the exact exam and cycle and link directly to the official notice. Do not imply that a previous cycle's requirements apply to a newer cycle.
- Record the date the official source was checked. Recheck each preset when a new notice is released; remove or mark stale presets rather than silently carrying them forward.
- Do not infer pixel dimensions unless the official notice provides them. If converting physical dimensions and DPI to pixels, label the result as an approximation and show the calculation basis.
- Signature background cleanup runs locally on the selected image. It derives alpha from pixel darkness, exports PNG, and can affect faint ink, paper texture or shadows. Always show a preview and require the user to inspect it before use.
- Never guarantee portal acceptance. File size, dimensions, format, signature legibility, photo framing and live-capture rules may all matter independently.
- Do not send source images or generated outputs to analytics or a server. Keep object URL cleanup and file size/pixel limits in place.


## Website traffic analytics
KeepToolkit integrates Vercel Web Analytics through `@vercel/analytics/react` for basic website traffic measurement. Enable collection in the Vercel project dashboard before expecting data. Do not attach user-entered text, filenames, document contents, generated passwords, or other tool inputs to analytics events. Review Vercel's current analytics privacy and data-processing documentation and publish an appropriate privacy notice before public launch. The generic React component does not provide automatic React Router SPA route attribution; do not represent route-level pageview reporting as implemented until a supported route-aware solution is added and tested.


PDF metadata removal clears common document information dictionary entries only. It does not guarantee removal of attachments, annotations, embedded files, custom metadata streams, revision history or every identifying trace. The interface must communicate this limitation clearly.


### PDF compression limitation
The current PDF compressor rasterizes each page and embeds a JPEG image. It is lossy and removes selectable/searchable text, links, forms, annotations, accessibility structure and vector content. The interface must state this before users process files. It must show actual size comparison and must not promise a reduction. The original file remains unchanged; processing occurs in the browser, with a 100-page limit.
