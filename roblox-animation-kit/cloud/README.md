# Cloud rendering (Android-friendly)

The GitHub Actions workflow now renders the sample short; it is no longer just an environment check.

1. Keep the repository private if it contains personal or licensed voice assets.
2. Upload the project while preserving `.github/workflows/render-short.yml` (or the current workflow filename `.github/workflows/cloud-render.yml`).
3. In GitHub, open **Actions** -> **Render Roblox-style short** -> **Run workflow**.
4. Download the `roblox-short-output` artifact after the run succeeds. It includes the vertical MP4 and a contact-sheet preview.

The cloud runner installs Node, Three.js, Playwright/Chromium, FFmpeg and eSpeak NG. It generates the sample narration from `narration.txt`, renders 30 fps frames, mixes audio, and encodes an MP4. The runner is temporary and subject to GitHub Actions usage limits.

For your own voice, add a `voice.wav` at the repository root (keep private) before running. If the workflow repository is public, do not commit personal voice recordings or private information.
