#!/usr/bin/env bash
# End-to-end sample render: narration -> voice -> frames -> vertical MP4.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
OUT="${1:-out/roblox-mystery-short.mp4}"
FRAMES="${FRAMES_DIR:-frames}"
DURATION="${DURATION:-18}"
FPS="${FPS:-30}"
mkdir -p web/lib "$FRAMES" "$(dirname "$OUT")" work out
cp engine/roblox-main.js engine/roblox-style.js engine/roblox-story.js engine/index.html web/
cp node_modules/three/build/three.module.js web/lib/three.module.js
if [[ ! -f voice.wav ]]; then
  if command -v espeak-ng >/dev/null 2>&1; then
    espeak-ng -v en-us -s 158 -p 48 -f narration.txt -w voice.wav
  elif command -v espeak >/dev/null 2>&1; then
    espeak -v en-us -s 158 -p 48 -f narration.txt -w voice.wav
  else
    echo "No TTS engine found. Install espeak-ng or place your own voice.wav in the project root." >&2; exit 2
  fi
fi
# A quiet original tonal bed sits under the narration; users can replace voice.wav or narration.txt.
ffmpeg -hide_banner -loglevel error -y -i voice.wav -f lavfi -i "sine=frequency=110:sample_rate=48000:duration=${DURATION}" \
  -filter_complex "[0:a]aresample=48000,apad,atrim=0:${DURATION},volume=1.0[v];[1:a]volume=0.055,afade=t=in:st=0:d=1,afade=t=out:st=$((DURATION-2)):d=2[m];[v][m]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=7[a]" \
  -map "[a]" -ac 2 -ar 48000 mix_raw.wav
WEB="$ROOT/web" node tools/render.mjs "$FRAMES" "0-$((DURATION*FPS-1))" 1 0.94
ffmpeg -hide_banner -loglevel error -y -framerate "$FPS" -i "$FRAMES/f%04d.jpg" -i mix_raw.wav \
  -map 0:v:0 -map 1:a:0 -c:v libx264 -preset veryfast -crf 19 -pix_fmt yuv420p -r "$FPS" \
  -c:a aac -b:a 160k -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,r_frame_rate -of compact "$OUT"
python3 tools/sheet.py "$FRAMES" "${OUT%.*}-contact-sheet.jpg" 5 || true
printf '\nRendered video: %s\n' "$OUT"
