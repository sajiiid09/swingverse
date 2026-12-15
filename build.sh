#!/usr/bin/env bash
set -eu
cd swing.earthtojake.com/repaired
for file in index.html LICENSE assets/suit.bin assets/silkrunner.js assets/*woff2 assets/*.css; do test -s "$file"; done
for file in assets/*.js; do node --input-type=module --check < "$file"; done
