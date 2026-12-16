#!/usr/bin/env bash
# Install this kit into a fresh project directory. Usage: bash tools/setup.sh ./my-short
set -Eeuo pipefail
KIT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="${1:?Usage: bash tools/setup.sh <project-directory>}"
mkdir -p "$DEST"
cp -R "$KIT/engine" "$DEST/"
cp -R "$KIT/tools" "$DEST/"
cp "$KIT/package.json" "$DEST/"
cp "$KIT/narration.txt" "$DEST/"
cd "$DEST"
npm install
npx playwright install chromium
mkdir -p web/lib work frames out
cp engine/roblox-main.js engine/roblox-style.js engine/roblox-story.js engine/index.html web/
cp node_modules/three/build/three.module.js web/lib/three.module.js
printf '\nProject ready at %s\n' "$DEST"
printf 'Edit narration.txt, then run: npm run render\n'
