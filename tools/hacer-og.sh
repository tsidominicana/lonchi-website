#!/usr/bin/env bash
# Renderiza tools/og.html a assets/og-image.jpg (1200×630) con Edge sin ventana.
# Requiere el sitio servido en http://127.0.0.1:8791/ (python -m http.server 8791 --directory .).
set -e
cd "$(dirname "$0")/.."
E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
TMP="$(cygpath -w "$PWD/tools/og.png")"
"$E" --headless=new --user-data-dir="$(cygpath -w "${TEMP:-/tmp}")\lonchi-og-edge" --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=3000 --screenshot="$TMP" "http://127.0.0.1:8791/tools/og.html" > tools/edge.log 2>&1 || true; rm -f tools/edge.log
test -f tools/og.png
python -c "from PIL import Image; Image.open(r'tools/og.png').convert('RGB').save('assets/og-image.jpg','JPEG',quality=88,optimize=True)"
rm tools/og.png
