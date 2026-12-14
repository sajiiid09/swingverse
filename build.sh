#!/usr/bin/env bash
set -euo pipefail
for file in package.json package-lock.json vite.config.js scripts/serve.mjs worker/index.js; do
  test -s "game/$file" || { echo "Missing game/$file. Supply a complete source project."; exit 1; }
done
if [ -s public-inputs/pack.bin ]; then
  mkdir -p game/out
  cp -R public-inputs/pack.bin public-inputs/people game/out/
fi
cd game
if [ ! -s out/pack.bin ] && [ ! -s out/scans/Carla.glb ]; then
  echo "Missing prepared pack or character models."
  exit 1
fi
sed -i.bak "s|https://swing.earthtojake.com|https://swing.sajiid.me|g" vite.config.js
npm ci
if [ ! -s out/pack.bin ]; then npm run pack; fi
test -d out/people
npm run sound
npm run build
test -s out/build/index.html
grep -q 'https://swing.sajiid.me' out/build/index.html
mkdir -p ../release/{out,scripts}
cp -R out/build ../release/out/
cp -R worker src package.json ../release/
cp scripts/serve.mjs ../release/scripts/
cp ../render.yaml ../release/
cp LICENSE* ../release/
cd ../release
node scripts/serve.mjs --build build &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
curl -fsS --retry 5 --retry-connrefused http://127.0.0.1:4173/ -o /dev/null
