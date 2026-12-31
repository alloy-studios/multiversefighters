#!/bin/sh
# Puts the game together: every file in src/, in order, into one index.html.
#   sh build.sh            writes index.html
#   sh build.sh out.html   writes somewhere else
set -e
cd "$(dirname "$0")/src"
out="${1:-../index.html}"
model() { printf '/*<MODEL>*/\n'; cat "$@"; printf '/*</MODEL>*/\n'; }
{
  cat 00_head.html
  # the parts the model workers also run
  model 01_core.js
  cat 02_skel.js 03_poses.js
  model 04_roster.js 10_gl.js 11_geo.js 12_rig.js 13_cloth.js
  cat 14_char.js
  model 15_body.js 16_fighters.js
  cat 17_stages.js 18_view.js 19_fx.js 20_fight.js 21_moves.js 23_combat.js 24_audio.js 25_life.js 26_load.js \
      30_cine.js 31_ults.js 33_guest_ults.js 32_ai.js 40_special.js 41_paths.js 42_controls.js 43_words.js 45_ui.js 22_guests.js 34_newyear.js 60_main.js 99_tail.html
} > "$out.tmp"
mv "$out.tmp" "$out"
