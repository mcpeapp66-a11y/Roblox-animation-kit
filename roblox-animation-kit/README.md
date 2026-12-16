# Block Story Short Kit

An Android-friendly, cloud-renderable starter for original Roblox-inspired / block-avatar animated Shorts. The sample is an original mystery story with block characters, a glowing door, camera changes, simple character movement, offline narration and MP4 export. It uses Three.js in headless Chromium and FFmpeg; no paid animation editor or GPU is required.

## What is fixed in this version

- A separate Roblox-style renderer (`engine/roblox-main.js`) now actually uses the block-avatar rig in `engine/roblox-style.js`.
- The sample storyboard (`engine/roblox-story.js`) replaces the Roman soldier scene as the default render. The original Roman example remains in `example/soldier/` as a preserved reference.
- The setup no longer fetches an unrelated external TypeScript toon library. It installs pinned Three.js plus Playwright and copies the Three.js browser module into the render site.
- `tools/render.mjs` now validates frame ranges, serves files safely, waits for renderer readiness, and closes Chromium/server cleanly.
- `tools/render-short.sh` runs the full path: narration text -> free offline TTS -> audio bed -> frame sequence -> vertical MP4 -> contact sheet.
- GitHub Actions now renders and uploads an MP4 artifact instead of only checking whether Chromium is installed.

## Quick start on GitHub (works from an Android phone)

1. Keep this repository **private** if you add personal voiceovers or other private assets.
2. Upload/commit the project files while preserving the `.github/workflows/` folder.
3. Open **Actions** -> **Render Roblox-style short** -> **Run workflow**.
4. Wait for the run to finish, then download the `roblox-short-output` artifact. It contains the MP4 and a contact sheet preview.

The workflow uses a temporary GitHub-hosted runner. It does not require your Android phone to render the frames. GitHub usage limits and repository Actions availability still apply.

## Run locally / create another project

Requirements: Node.js 22+, npm, FFmpeg, Python 3 + Pillow, and (for free local narration) `espeak-ng`.

```bash
bash tools/setup.sh ./my-short
cd ./my-short
# Edit narration.txt, then:
npm run render
```

To use your own narration, place a WAV file named `voice.wav` in the project root before running. Delete `voice.wav` if you later edit `narration.txt` and want the offline voice regenerated. The default offline voice is functional but intentionally basic; a separately recorded or licensed voiceover will sound better.

## Customize the animation

- `engine/roblox-style.js`: avatar proportions, clothes colors, face and gait.
- `engine/roblox-story.js`: shot timings, camera positions, beat names and duration.
- `engine/roblox-main.js`: stage, props, lighting and character choreography.
- `narration.txt`: sample voice script.

The renderer is kept separate from the story and avatar rig so the art style can later be swapped for stickman or another original animation style without replacing the cloud-rendering pipeline.

## Honest limitations

This is a working starter pipeline, not a one-click AI story studio yet. The sample story and animation are authored in code; it does not automatically invent new plots or generate unlimited custom character assets. The default TTS is offline eSpeak NG. You can replace it with a recorded/licensed voiceover now; an AI script generator and higher-quality TTS provider can be added later. Rendering is CPU-based and a full short can take several minutes.

All characters, environments and props in the sample are original block-style assets. Do not use Roblox branding, game assets, music or other creators' footage unless you have permission.
