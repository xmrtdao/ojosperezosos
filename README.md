# OjosPerezosos

An experimental browser demo for local image text recognition and simple interactive visual activities. It is **not a medical device, diagnostic tool, or amblyopia treatment program**.

> **Health and safety:** The activities do not measure visual acuity, identify an amblyopic eye, track gaze, or provide clinical recommendations. The split-style visuals do not send different images to each eye and are not dichoptic therapy. Consult an eye-care professional about vision concerns; stop if an activity causes discomfort.

## What works in this demo

- **Image text reading:** Upload an image or take a camera snapshot, then run English OCR in the browser using Tesseract.js. Copy or listen to the recognized text. OCR can make mistakes; do not rely on it for medication, health, safety, or treatment decisions.
- **Visual practice:** Try orientation, shape-search, and line-alignment activities, answer prompts, and receive immediate task feedback.
- **Local history:** Session duration, answers, and selected preferences are saved in the current browser's local storage. Review recent sessions, export a CSV, or clear local history.

Scene description and object detection are intentionally unavailable because no real vision model is connected. Eye tracking, calibration, clinical metrics, clinician accounts, cloud sync, and the Supabase functions are not connected to these pages. No simulated camera analysis or fabricated AI output is presented as a result.

## Run locally

Requires Python 3. Start the static demo server from the repository root:

```bash
python3 -m http.server 3000 --bind 127.0.0.1 --directory demo
```

Then open <http://localhost:3000/> for the image demo or <http://localhost:3000/therapy.html> for visual practice. For the camera, use localhost or another secure HTTPS origin and explicitly grant permission. Camera access is optional.

Run the practice-calculation regression tests with `npm test` (Node.js 18 or newer).

The OCR engine and English language data are downloaded from public CDNs on first use. The selected image is processed in the browser and this page does not upload it to an app server. A browser may contact those CDNs to download OCR code and language data. If that network access fails, OCR is unavailable; uploading an image for preview still works.

## Privacy

Practice summaries and settings are stored in local browser storage, not in a user account or remote database. Anyone with access to the same browser profile may be able to see them. Use **Clear history** on shared devices. Do not enter a patient's identity or sensitive health information. Images are held in browser memory for preview and OCR and are cleared when the page closes or the image is cleared.

## Repository contents

- `demo/index.html` — camera/upload preview and browser OCR interface.
- `demo/therapy.html` — interactive visual-practice activities and local session history.
- `demo/manus-routes.json` — stable routes for the Webdev preview.
- `supabase/` — experimental schema and Edge Function source retained from the original repository; the demo pages do not call them. They need independent security, authentication, and deployment review before any use with real users or health-related records.
- `vision/` and `deploy/` — original auxiliary prototype files, not part of the browser demo runtime.

## License

MIT. See [LICENSE](LICENSE).
