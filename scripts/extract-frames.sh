#!/usr/bin/env bash
# Turn a video into WebP frames for the scroll-scrubbed hero.
#   npm run frames                      (uses the first .mp4 in source/)
#   npm run frames -- source/clip.mp4
#   STEP=1 npm run frames               (keep every frame; default keeps every 2nd)
# Writes public/frames/manifest.json so the code picks up the frame count automatically.
set -euo pipefail
VIDEO="${1:-source/film.mp4}"
[ -n "$VIDEO" ] || { echo "Put a video in source/ first (e.g. source/hero.mp4)"; exit 1; }
OUT="public/frames"
STEP="${STEP:-2}"
mkdir -p "$OUT/desktop" "$OUT/mobile"

ffmpeg -v error -y -i "$VIDEO" -an -vf "select='not(mod(n\,$STEP))',scale=1280:-2" -vsync vfr -c:v libwebp -quality 88 -compression_level 5 "$OUT/desktop/f_%04d.webp"
ffmpeg -v error -y -i "$VIDEO" -an -vf "select='not(mod(n\,$STEP))',scale=1280:-2" -vsync vfr -c:v libwebp -quality 78 -compression_level 5 "$OUT/mobile/f_%04d.webp"
ffmpeg -v error -y -i "$VIDEO" -frames:v 1 -vf "scale=1280:-2" -c:v libwebp -quality 85 public/poster.webp

COUNT=$(ls "$OUT/desktop" | wc -l | tr -d ' ')
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VIDEO" 2>/dev/null || echo 0)
printf '{ "count": %s, "seconds": %s }\n' "$COUNT" "${DUR:-0}" > "$OUT/manifest.json"
echo "Extracted $COUNT frames from $VIDEO → $OUT (manifest written)"
