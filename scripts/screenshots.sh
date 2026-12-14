#!/usr/bin/env bash
# Régénère les captures de la fiche store (1280×800) à partir du PDF synthétique.
# Usage : pnpm build && scripts/screenshots.sh   (macOS, Google Chrome installé)
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
site="$root/.output/chrome-mv3"
out="$root/store/screenshots"
port=47613
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
profile="$(mktemp -d)"

cp "$root/tests/fixtures/bulletin-synthetique.pdf" "$site/_fixture.pdf"
sed "s#</body>#<script type=\"module\" src=\"/_shot.js\"></script></body>#" "$site/dev.html" > "$site/_harness.html"
cp "$root/scripts/screenshot-harness.js" "$site/_shot.js"
(cd "$site" && python3 -m http.server "$port" --bind 127.0.0.1 >/dev/null 2>&1) &
server=$!
trap 'kill "$server" 2>/dev/null; rm -rf "$profile" "$site/_fixture.pdf" "$site/_harness.html" "$site/_shot.js"' EXIT
sleep 1

mkdir -p "$out"
for shot in 1 2; do
  "$chrome" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --window-size=1280,800 --virtual-time-budget=8000 --user-data-dir="$profile" \
    --screenshot="$out/$shot.png" "http://127.0.0.1:$port/_harness.html?shot=$shot" >/dev/null 2>&1
done
