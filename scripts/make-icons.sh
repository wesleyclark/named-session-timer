#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

rsvg-convert -w 1024 -h 1024 assets/icon.svg -o build/icon.png
rsvg-convert -w 512 -h 512 assets/icon.svg -o resources/icon.png
rsvg-convert -w 256 -h 256 assets/tray.svg -o resources/tray.png
echo "Icons generated."