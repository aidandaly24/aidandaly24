#!/usr/bin/env bash
set -euo pipefail
out=$(realpath "${1:-out}")
capture() {
  local stem="$1" w="$2" h="$3" label="$4"
  printf '<!doctype html><style>body{margin:0;background:#0d1117}img{display:block;width:100%%}</style><img src="%s.svg">' "$stem" > "$out/test.html"
  google-chrome --headless --disable-gpu --hide-scrollbars --no-first-run --user-data-dir="$RUNNER_TEMP/preview-$label" --window-size="$w,$h" --virtual-time-budget=900 --screenshot="$out/$label.png" "file://$out/test.html" 2>"$RUNNER_TEMP/chrome.log" || { cat "$RUNNER_TEMP/chrome.log"; exit 1; }
  test "$(wc -c < "$out/$label.png")" -gt 3200
}
capture city 1584 704 full
capture city 360 160 mobile
capture night 1080 480 snow
capture day 1080 480 noon
capture twilight 1080 480 rain
rm "$out"/{test.html,night.svg,day.svg,twilight.svg}
