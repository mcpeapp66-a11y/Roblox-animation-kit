#!/usr/bin/env bash
# Encode an already-rendered frame sequence and mixed audio into a vertical MP4.
# Usage: bash tools/finish.sh [output.mp4] [frames-dir] [fps]
set -Eeuo pipefail
OUT="${1:-out/short.mp4}"; FRAMES="${2:-frames}"; FPS="${3:-30}"
mkdir -p "$(dirname "$OUT")"
test -f mix_raw.wav || { echo 'mix_raw.wav is missing; run the audio stage first.' >&2; exit 2; }
test -f "$FRAMES/f0000.jpg" || { echo "No frames found in $FRAMES" >&2; exit 2; }
ffmpeg -hide_banner -loglevel error -y -i mix_raw.wav -af "loudnorm=I=-16:TP=-1.5:LRA=7" -ar 48000 -ac 2 mix.wav
ffmpeg -hide_banner -loglevel error -y -framerate "$FPS" -i "$FRAMES/f%04d.jpg" -i mix.wav -map 0:v:0 -map 1:a:0 -c:v libx264 -preset veryfast -crf 19 -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,r_frame_rate -of compact "$OUT"
echo "Rendered $OUT"
