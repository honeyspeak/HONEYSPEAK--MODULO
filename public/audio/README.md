# HoneyBot — Honey Speak Audio Files

Place prerecorded `.mp3` files in `public/audio/en/` matching the paths listed in `public/audio/manifest.json`.

For example:
- `public/audio/en/q1_how_are_you.mp3`
- `public/audio/en/q1_example.mp3`
- `public/audio/en/fb_q1_positive.mp3`
- `public/audio/en/retry_try_again.mp3`

### Playback Priority
1. **Prerecorded MP3** from `manifest.json` (checked first).
2. **Offline Device Voice (Local TTS)** — used only when the browser reports a local offline English voice (`voice.localService === true`). Cloud/remote TTS voices are never used.
3. **Visual Speech Bubble + Local Chime** — when neither an MP3 nor an offline voice is available, HoneyBot displays the prompt clearly for parents to read aloud.
