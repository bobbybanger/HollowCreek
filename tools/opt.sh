set -e
cd /workspace/gs3d-src
for d in ph/models/*/; do m=$(basename $d)
  npx gltf-transform optimize $d/$m.gltf /workspace/grave-shift-3d/assets/models/hi/$m.glb --texture-compress webp --texture-size 1024 --compress meshopt --simplify false >/dev/null 2>&1 || echo FAIL hi $m
  npx gltf-transform optimize $d/$m.gltf /workspace/grave-shift-3d/assets/models/lo/$m.glb --texture-compress webp --texture-size 256 --compress meshopt --simplify true --simplify-ratio 0.5 >/dev/null 2>&1 || echo FAIL lo $m
  echo done $m
done
for c in man woman farmer; do npx gltf-transform optimize pp/$c.glb /workspace/grave-shift-3d/assets/chars/$c.glb --compress meshopt --texture-compress webp --simplify false >/dev/null 2>&1 || echo FAIL $c; done
for c in oldcar streetlight; do npx gltf-transform optimize pp/$c.glb /workspace/grave-shift-3d/assets/models/hi/$c.glb --compress meshopt --texture-compress webp --texture-size 1024 >/dev/null 2>&1 || echo FAIL $c; cp /workspace/grave-shift-3d/assets/models/hi/$c.glb /workspace/grave-shift-3d/assets/models/lo/$c.glb; done
node -e "
const sharp=require('sharp'),fs=require('fs'),path=require('path');
(async()=>{for(const t of fs.readdirSync('ph/textures')){for(const f of fs.readdirSync('ph/textures/'+t)){const src='ph/textures/'+t+'/'+f;const base=f.replace('_1k.jpg','');
 await sharp(src).resize(1024).webp({quality:82}).toFile('/workspace/grave-shift-3d/assets/tex/hi/'+base+'.webp');
 await sharp(src).resize(256).webp({quality:78}).toFile('/workspace/grave-shift-3d/assets/tex/lo/'+base+'.webp');}}console.log('tex done')})();"
echo ALLDONE
