import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTTextureWebP, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { mergeDocuments, unpartition, dedup, prune } from '@gltf-transform/functions';
import fs from 'fs';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder, 'meshopt.encoder':MeshoptEncoder});
const R = '/workspace/grave-shift-3d/assets', T = '/workspace/gs3d-src/tiers';
for(const tier of ['hi','lo']){
  // props: one GLB, one scene per model (scene name = model name)
  // split into 2 balanced chunks (keeps each file < 6 MB for upload limits)
  const all = fs.readdirSync(`${T}/models/${tier}`).filter(f=>f.endsWith('.glb')).map(f=>({f, n:fs.statSync(`${T}/models/${tier}/${f}`).size})).sort((a,b)=>b.n-a.n);
  const chunks=[[],[]], tot=[0,0]; for(const e of all){ const i = tot[0]<=tot[1]?0:1; chunks[i].push(e.f); tot[i]+=e.n; }
  for(let ci=0; ci<2; ci++){ const files = chunks[ci].sort();
  const doc = new Document(); doc.createBuffer();
  for(const f of files){ const src = await io.read(`${T}/models/${tier}/${f}`); const map = mergeDocuments(doc, src);
    for(const s of src.getRoot().listScenes()){ const ns = map.get(s); ns.setName(f.replace('.glb','')); } }
  await doc.transform(unpartition(), dedup());
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method: EXTMeshoptCompression.EncoderMethod.QUANTIZE});
  doc.createExtension(EXTTextureWebP).setRequired(true);
  await io.write(`${R}/props-${tier}-${ci}.glb`, doc); }
  const files = all;
  // textures: one GLB of materials named after the Poly Haven set
  const td = new Document(); td.createBuffer(); td.createExtension(EXTTextureWebP).setRequired(true);
  const sets = [...new Set(fs.readdirSync(`${T}/tex/${tier}`).map(f=>f.replace(/_(diff|nor|arm)\.webp$/,'')))].sort();
  for(const s of sets){ const tex = k => td.createTexture(`${s}_${k}`).setImage(fs.readFileSync(`${T}/tex/${tier}/${s}_${k}.webp`)).setMimeType('image/webp');
    const arm = tex('arm');
    td.createMaterial(s).setBaseColorTexture(tex('diff')).setNormalTexture(tex('nor')).setOcclusionTexture(arm).setMetallicRoughnessTexture(arm).setMetallicFactor(1).setRoughnessFactor(1); }
  // pass-3 decals/textures (Jamal, CC0): material 'p3_<name>' with the image as base color (pre-flipped for glTF's flipY=false)
  for(const f of fs.readdirSync(`${T}/p3/${tier}`).sort()){ const n = f.replace('.webp','');
    td.createMaterial('p3_'+n).setBaseColorTexture(td.createTexture('p3_'+n).setImage(fs.readFileSync(`${T}/p3/${tier}/${f}`)).setMimeType('image/webp')); }
  await io.write(`${R}/tex-${tier}.glb`, td);
  console.log(tier, files.length, 'models,', sets.length, 'texture sets');
}
