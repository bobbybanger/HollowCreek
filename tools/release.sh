#!/bin/bash
# Build a flat, bundled copy for static hosting.
# Paths are relative to this repo. Output defaults to a sibling grave-shift-3d-release
# (the historical location) when that parent directory is writable, otherwise ./release.
# Override with RELEASE_OUT. esbuild is taken from ESBUILD, ./node_modules, or PATH, then npx.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT"
PARENT="$(cd "$ROOT/.." && pwd)"
if [ -n "${RELEASE_OUT:-}" ]; then
  OUT="$RELEASE_OUT"
elif [ -w "$PARENT" ]; then
  OUT="$PARENT/grave-shift-3d-release"
else
  OUT="$ROOT/release"
fi
rm -rf "$OUT"; mkdir -p "$OUT/assets" "$OUT/data"
cd "$SRC"
if [ -n "${ESBUILD:-}" ]; then
  ESBUILD_CMD=("$ESBUILD")
elif [ -x "$ROOT/node_modules/.bin/esbuild" ]; then
  ESBUILD_CMD=("$ROOT/node_modules/.bin/esbuild")
elif command -v esbuild >/dev/null 2>&1; then
  ESBUILD_CMD=("$(command -v esbuild)")
else
  ESBUILD_CMD=(npx --yes esbuild)
fi
"${ESBUILD_CMD[@]}" js/main.js --bundle --format=esm --minify --target=es2020 \
  --alias:three/addons=./vendor/three/examples/jsm --alias:three=./vendor/three/build/three.module.js --outfile="$OUT/app.js" --log-level=warning
cat js/v1-data.js >> /dev/null
{ sed 's|url("noise.png")|url("assets/noise.png")|; s|url(../assets/fonts/|url(assets/fonts/|g' assets/palette.css css/palette-2005.css css/fonts.css css/gs2k.css; cat css/styles.css css/loading.css css/hollow.css; } > $OUT/app.css
python3 - "$SRC" "$OUT" <<'PY'
import sys,re
src,out=sys.argv[1:3]
h=open(src+'/index.html').read()
h=re.sub(r'<link href="css/fonts.css" rel="stylesheet">\s*<link rel="stylesheet" href="assets/palette.css">\s*(<link rel="stylesheet" href="css/palette-2005.css">\s*)?<link rel="stylesheet" href="css/styles.css">\s*<link rel="stylesheet" href="css/loading.css">\s*(<link rel="stylesheet" href="css/gs2k.css">\s*)?(<link rel="stylesheet" href="css/hollow.css">)?','<link rel="stylesheet" href="app.css">',h)
h=re.sub(r'<script type="importmap">.*?</script>\s*','',h,flags=re.S)
h=h.replace('<script src="js/v1-data.js"></script>','<script>'+open(src+'/js/v1-data.js').read()+'</script>')
h=h.replace('<script type="module" src="js/main.js"></script>','<script type="module" src="app.js"></script>')
open(out+'/index.html','w').write(h)
PY
cp data/customers3d.json data/chores.json data/store-layout.json data/npc-life.json data/monsters.json data/vehicles.json data/waypoints-2000s.json data/story2.json data/story3.json data/town-npcs.json data/creatures.json data/tells.json $OUT/data/
# gated text (ACT2 section 7): unreviewed H-texts never ship; the game shows a neutral placeholder for them
python3 - "$OUT/data/town-npcs.json" <<'PY2'
import json,sys
p=sys.argv[1]; d=json.load(open(p))
for k,v in (d.get('history') or {}).items():
    if isinstance(v,dict) and v.get('reviewed') is not True: v['text']=''
json.dump(d,open(p,'w'),ensure_ascii=False,separators=(',',':'))
PY2
mkdir -p $OUT/assets/fonts; cp assets/fonts/*.woff2 $OUT/assets/fonts/
cp assets/favicon.svg assets/logo.svg assets/logo-broken.svg assets/logo-emissive.webp assets/noise.png assets/props-*.glb assets/tex-*.glb $OUT/assets/
mkdir -p $OUT/assets/audio/music; cp assets/audio/*.mp3 $OUT/assets/audio/; cp assets/audio/music/*.mp3 $OUT/assets/audio/music/
mkdir -p $OUT/assets/chars $OUT/assets/env; cp assets/chars/*.glb $OUT/assets/chars/; cp assets/env/*.hdr $OUT/assets/env/
cp CREDITS.md README.md $OUT/ 2>/dev/null || true; cp assets/LICENSE-pass3.txt $OUT/assets/
# assets-p2 (Jamal): 4 customer rigs, 2005 + modern cars (desktop + -mobile), 2005 textures
mkdir -p $OUT/assets/chars2k $OUT/assets/cars2k $OUT/assets/tex2k
cp assets/chars2k/{male-trucker,male-hoodie,male-clerk,female-tracksuit,female-denim,female-clerk}.glb $OUT/assets/chars2k/
cp assets/cars2k/*.glb $OUT/assets/cars2k/; cp assets/tex2k/{canopy-fascia-2005,price-sign-2005,pump-face-2005-premium,pump-face-2005-regular,store-sign-2005}.png $OUT/assets/tex2k/
mkdir -p $OUT/vendor/three/examples/jsm/libs/basis
cp vendor/three/examples/jsm/libs/basis/* $OUT/vendor/three/examples/jsm/libs/basis/
# era-2000s (Jamal): 22 props, 8 PBR sets, logo, posters (PNG only), DVRPost assets
mkdir -p $OUT/assets/era2k/props $OUT/assets/era2k/tex $OUT/assets/era2k/logo $OUT/assets/era2k/2d/posters $OUT/assets/era2k/dvr/vfx/dvr $OUT/assets/era2k/dvr/textures-2000s
cp assets/era2k/props/*.glb $OUT/assets/era2k/props/; cp assets/era2k/tex/*.jpg assets/era2k/tex/*.png $OUT/assets/era2k/tex/
cp assets/era2k/logo/logo-2005.png $OUT/assets/era2k/logo/; cp assets/era2k/2d/logo-broken-2005.png $OUT/assets/era2k/2d/
for f in poster-energy poster-lottery calendar-oct-2005 notice-cameras poster-help-wanted poster-hotfood notice-prepay notice-no-loitering poster-lost-dog notice-id price-rail-tobacco; do cp assets/era2k/2d/posters/$f.png $OUT/assets/era2k/2d/posters/; done
cp assets/era2k/dvr/vfx/dvr/frost_vignette.png $OUT/assets/era2k/dvr/vfx/dvr/; cp assets/era2k/dvr/textures-2000s/*.png $OUT/assets/era2k/dvr/textures-2000s/
mkdir -p $OUT/assets/monsters2k; cp assets/monsters2k/*.glb assets/monsters2k/name-badge-2005-template.png $OUT/assets/monsters2k/
echo "release: $(find $OUT -type f | wc -l) files, $(du -sh $OUT | cut -f1)"
