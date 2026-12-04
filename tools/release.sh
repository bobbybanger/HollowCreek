#!/bin/bash
# Build a flat, bundled copy for static hosting: /workspace/grave-shift-3d-release
set -e
SRC=/workspace/grave-shift-3d; OUT=/workspace/grave-shift-3d-release
rm -rf $OUT; mkdir -p $OUT/assets $OUT/data
cd $SRC
/workspace/gs3d-src/node_modules/.bin/esbuild js/main.js --bundle --format=esm --minify --target=es2020 \
  --alias:three/addons=./vendor/three/examples/jsm --alias:three=./vendor/three/build/three.module.js --outfile=$OUT/app.js --log-level=warning
cat js/v1-data.js >> /dev/null
{ sed 's|url("noise.png")|url("assets/noise.png")|; s|url(../assets/fonts/|url(assets/fonts/|g' assets/palette.css css/fonts.css css/gs2k.css; cat css/styles.css css/loading.css; } > $OUT/app.css
python3 - "$SRC" "$OUT" <<'PY'
import sys,re
src,out=sys.argv[1:3]
h=open(src+'/index.html').read()
h=re.sub(r'<link href="css/fonts.css" rel="stylesheet">\s*<link rel="stylesheet" href="assets/palette.css">\s*<link rel="stylesheet" href="css/styles.css">\s*<link rel="stylesheet" href="css/loading.css">\s*(<link rel="stylesheet" href="css/gs2k.css">)?','<link rel="stylesheet" href="app.css">',h)
h=re.sub(r'<script type="importmap">.*?</script>\s*','',h,flags=re.S)
h=h.replace('<script src="js/v1-data.js"></script>','<script>'+open(src+'/js/v1-data.js').read()+'</script>')
h=h.replace('<script type="module" src="js/main.js"></script>','<script type="module" src="app.js"></script>')
open(out+'/index.html','w').write(h)
PY
cp data/customers3d.json data/chores.json data/store-layout.json data/npc-life.json data/monsters.json $OUT/data/
mkdir -p $OUT/assets/fonts; cp assets/fonts/*.woff2 $OUT/assets/fonts/
cp assets/favicon.svg assets/logo.svg assets/logo-broken.svg assets/logo-emissive.webp assets/noise.png assets/props-*.glb assets/tex-*.glb $OUT/assets/
mkdir -p $OUT/assets/chars $OUT/assets/env; cp assets/chars/*.glb $OUT/assets/chars/; cp assets/env/*.hdr $OUT/assets/env/
cp CREDITS.md README.md $OUT/ 2>/dev/null || true; cp assets/LICENSE-pass3.txt $OUT/assets/
mkdir -p $OUT/vendor/three/examples/jsm/libs/basis
cp vendor/three/examples/jsm/libs/basis/* $OUT/vendor/three/examples/jsm/libs/basis/
echo "release: $(find $OUT -type f | wc -l) files, $(du -sh $OUT | cut -f1)"
