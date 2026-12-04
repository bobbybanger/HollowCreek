// GRAVE SHIFT 3D — identity cards (pass 3). Each customer is dressed on the CC0 Quaternius rigs to match
// the OBSERVE / cameraCaption text in data/customers3d.json: skin tone, hair, beard, clothes and patterns, hats, props.
// Body parts are the rigs' own materials: man = Shirt/Skin/Pants/Eyes/Socks/Hair, farmer = Brown(shirt)/LightBlue(overalls)/
// Beige(straw hat)/Red(hat band)/Brown2(boots)/Skin/Eyebrows/Eye, woman = a 32x32 palette in 6 bands
// (skin, brows/eyes, hair, top, bottom, shoes) that we repaint per customer.
import * as THREE from 'three';

export const PALLOR = 0xc9c6b8, MONSTER = 0x9aa892;

// pat: plaid | check | print | solid. hat: cap | mesh | fedora | hardhat | hunting | scarf | bonnet | bandana | straw (farmer's own)
export const ID = {
  'n1-c1-earl-hodge':      {m:'man', h:1.74, w:1.14, skin:0x5a3a28, hair:0x7a6c5c, beard:'full', beardCol:0x6a5a48, shirt:0x2f5a3a, pat:'plaid', patB:0x15251a, patC:0xc8c0a0, pants:0x3b4660, shoes:0x2a2018,
                            hat:{t:'mesh', col:0x2f4f3f, text:'EARL', grime:true}, ring:'L', fingers:0xb08a5a, tee:0xe8e4da},
  'n1-c2-diane-cole':      {m:'woman', h:1.66, skin:0x6e4630, hair:0x16100c, top:0xeeece4, bottom:0xeeece4, shoes:0x2a2420, brows:0x16100c, bun:true, badge:'COUNTY HOSP.', cardigan:0xc8b48c},
  'n1-c3-walter-hale':     {m:'man', h:1.80, w:0.9, skin:0xe2cdb8, hair:0x2a2622, shirt:0x3a3a3f, pants:0x3a3a3f, shoes:0x0e0e0e, hat:{t:'fedora', col:0x26231f}, tie:0x0c0c0c, dry:true},
  'n1-c4-ray-belcher':     {m:'farmer', h:1.80, w:1.0, skin:0x4a3022, shirt:0x26324a, overalls:0x3e5a80, strawCol:0x9a8450, bandCol:0x4a2a1a, boots:0x3a2a1a},
  'n1-c5-red-mooney':      {m:'man', h:1.86, w:1.22, skin:0xe0a888, hair:0x8a3a1e, beard:'full', beardCol:0x8a3a1e, shirt:0x8e3a26, pat:'plaid', patB:0x3a140e, patC:0xc89a6a, pants:0x34405a, shoes:0x2a2018,
                            hat:{t:'mesh', col:0x1f3c6a}, cb:true},
  'n2-c1-linda-voss':      {m:'woman', h:1.64, skin:0x8a5a3a, hair:0x15100c, top:0xd08a50, bottom:0xd08a50, pat:'print', patB:0xf0d8a0, shoes:0x6a4a3a, hat:{t:'scarf', col:0xd8b878}},
  'n2-c2-jimmy-peck':      {m:'man', h:1.72, w:0.86, skin:0x7a4e34, hair:0x120c08, shirt:0x4a6a9a, pants:0x3a4a70, shoes:0xd8d8d0},
  'n2-c3-curtis-hall':     {m:'man', h:1.80, w:0.95, skin:0xd8c2aa, hair:0x3a3026, shirt:0x5a5a32, pants:0x3a3a30, shoes:0x2a2418, hat:{t:'hardhat', col:0xd8b43a}, patch:0x8a7a5a},
  'n2-c4-fr-donnelly':     {m:'man', h:1.75, w:0.88, skin:0x6a4430, hair:0xbcbcb4, shirt:0x18181a, pants:0x18181a, shoes:0x0e0e0e, collar:'roman', glasses:true},
  'n2-c5-sol-reyes':       {m:'woman', h:1.68, skin:0xa87048, hair:0x2a1e14, top:0x5a5a3a, bottom:0x4a4a36, shoes:0x5a4a3a, hat:{t:'bandana', col:0x9a3a2a}, glasses:true},
  'n2-c6-hank-loomis':     {m:'man', h:1.80, w:1.16, skin:0xd8a888, hair:0x4a3a2a, beard:'stubble', beardCol:0x3a3026, shirt:0x6a4a2a, pants:0x3a3a3a, shoes:0x2a2018, hat:{t:'cap', col:0xc8b048}},
  'n3-c1-tom-briggs':      {m:'man', h:1.80, w:1.24, skin:0xe0987a, hair:0x5a4a3a, shirt:0xb8a040, pants:0x34405a, shoes:0x3a2a1a, hat:{t:'mesh', col:0x4a3a2a}, wet:true},
  'n3-c2-clara-whitlock':  {m:'woman', h:1.66, skin:0xd8d4c6, hair:0x15120f, top:0x9fb8b0, bottom:0x9fb8b0, pat:'print', patB:0xc8d8c8, shoes:0xd8d4c6, plastered:true},
  'n3-c3-peg-stover':      {m:'woman', h:1.66, skin:0x8e5e40, hair:0x1c1410, top:0x5a5a32, bottom:0x3a3a30, shoes:0x2a2418, patch:0x8a7a5a, underArm:'hardhat'},
  'n3-c4-andy-flynn':      {m:'man', h:1.70, w:0.84, skin:0x70452e, hair:0x120c08, shirt:0x4a6a9a, pants:0x34406a, shoes:0x8a8a80, wet:true},
  'n3-c5-vic-harlan':      {m:'man', h:1.84, w:1.0, skin:0x5e3c2a, hair:0x1c1410, shirt:0x5a4a30, pants:0x3a3a2a, shoes:0x2a2018, hat:{t:'hunting', col:0x8a2a20}, wet:true},
  'n3-c6-ruth-pembroke':   {m:'woman', h:1.54, skin:0x7a5038, hair:0xa8a8a2, top:0x9a7ab0, bottom:0x9a7ab0, shoes:0x3a3030, hat:{t:'bonnet', col:0xd8e4e4}, glasses:'thick'},
  'n3-c7-june-calder':     {m:'woman', h:1.64, skin:0xe0c8b4, hair:0x3a2a1a, top:0xa8502a, bottom:0xa8502a, shoes:0x3a2a20, hat:{t:'scarf', col:0x3a3030}, bundle:0xd8ccbc},
  'n4-c1-earl-hodge-mimic':{m:'man', h:1.74, w:1.14, skin:0x5a3a28, hair:0x7a6c5c, beard:'full', beardCol:0x6a5a48, shirt:0x2f5a3a, pat:'plaid', patB:0x15251a, patC:0xc8c0a0, pants:0x3b4660, shoes:0x2a2018,
                            hat:{t:'mesh', col:0x2f4f3f, text:'EARL', clean:true}, ring:'R', tee:0xe8e4da},
  'n4-c2-patty-shaw':      {m:'woman', h:1.65, skin:0x9a6a48, hair:0x1a120c, top:0xeae8e0, bottom:0xeae8e0, shoes:0xe0ded6, badge:'COUNTY HOSP.', cup:true, cardigan:0xb8a888},
  'n4-c3-dee-cho':         {m:'man', h:1.74, w:1.0, skin:0xd8b48c, hair:0x15120f, shirt:0x2a3038, pants:0x3a3a40, shoes:0x2a2418, hat:{t:'hardhat', col:0xe8c23d}, ring:'L'},
  'n4-c4-bud-lang':        {m:'man', h:1.78, w:1.1, skin:0x65412c, hair:0x2a2220, shirt:0x1c1c1e, pants:0x1c1c1e, shoes:0x0e0e0e, hat:{t:'fedora', col:0x2a2622}, tie:0x0c0c0c, program:true},
  'n4-c5-ellis-calhoun':   {m:'man', h:1.80, w:0.9, skin:0xe2d2c2, hair:0x15130f, shirt:0x121214, pants:0x121214, shoes:0x0a0a0a, umbrella:true, coat:true},
  'n4-c6-vivian-lyle':     {m:'woman', h:1.66, skin:0xdcd4c6, hair:0x7a5a3a, top:0xa8e0c8, bottom:0xa8e0c8, shoes:0xeae6dc, bun:true, tag:'VIVIAN'},
  'n4-c7-connie-alvarez':  {m:'woman', h:1.62, skin:0xb88060, hair:0x18120e, top:0x5a5a3a, bottom:0x3a4a6a, shoes:0x3a2a1a, hat:{t:'bandana', col:0x2a4a8a}, button:'PEACE', wet:true},
  'n5-c1-toby-meeks':      {m:'man', h:1.38, w:0.82, skin:0xe8c4a8, hair:0x8a4a2a, shirt:0x2a5a9a, pants:0x4a4a4a, shoes:0xd8d4cc, mask:0x5a8a3a, neckerchief:0xd8a030, wet:true},
  'n5-c2-helen-reeve':     {m:'woman', h:1.66, skin:0xd8d0c4, hair:0x4a3a2a, top:0x8a4a2a, bottom:0x8a4a2a, shoes:0x2a2420, hat:{t:'scarf', col:0x2a2826}},
  'n5-c3-roy-bell':        {m:'man', h:1.78, w:1.05, skin:0xe0b090, hair:0x5a4a3a, beard:'stubble', beardCol:0x4a3a2a, shirt:0x3a4048, pants:0x3a3a3a, shoes:0x2a2018, ring:'L', underArm:'hardhat', wet:true},
  'n5-c4-loyd-osterman':   {m:'man', h:1.77, w:1.06, skin:0xd8c2aa, hair:0x8a7a6a, shirt:0x6a4a30, pat:'check', patB:0x3a2818, patC:0xa8885a, pants:0x4a3a2a, shoes:0x2a1a10, collar:'wide'},
  'n5-c5-ivy-quinn':       {m:'woman', h:1.62, skin:0xe8dcd0, hair:0x3a2a1a, top:0xe8e0c8, bottom:0xd890a8, shoes:0xf0f0e8, letter:'R', ponytail:true, corsage:true},
  'n5-c6-the-gentleman':   {m:'man', h:1.92, w:0.95, skin:0xe0d4c8, hair:0x101010, shirt:0x0e0e10, pants:0x0e0e10, shoes:0x050505, hat:{t:'fedora', col:0x121212}, tie:0x3a0c0c, dry:true}
};

const C = (h)=>new THREE.Color(h);
// fluorescent pallor: humans pull toward #c9c6b8, monsters a step further toward #9aa892
export function skinTone(id, monster){ const c = C(id.skin||0xd8b090).lerp(C(PALLOR), monster ? 0.28 : 0.06); if(monster) c.lerp(C(MONSTER), 0.3); return c; }
export function handTone(id, monster){ const c = C(id.skin||0xd8b090).lerp(C(PALLOR), monster ? 0.5 : 0.1); if(monster) c.lerp(C(MONSTER), 0.45); return c; }

// object-space pattern on a skinned cloth material (bind pose, so the pattern sticks to the cloth)
export function patternize(mat, kind, a, b, cell, ax, up, uvBand){
  const K = {plaid:0, check:1, print:2}[kind]; if(K===undefined) return;
  mat.onBeforeCompile = (sh)=>{
    Object.assign(sh.uniforms, {uPatB:{value:C(a)}, uPatC:{value:C(b)}, uCell:{value:cell}, uAx:{value:ax}, uUp:{value:up}});
    sh.vertexShader = 'uniform vec3 uAx; uniform vec3 uUp; varying vec2 vPat;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPat = vec2(dot(position,uAx), dot(position,uUp));');
    const band = uvBand ? `float inBand = step(${uvBand[0].toFixed(4)}, vMapUv.y) * step(vMapUv.y, ${uvBand[1].toFixed(4)});` : 'float inBand = 1.0;';
    sh.fragmentShader = 'uniform vec3 uPatB; uniform vec3 uPatC; uniform float uCell; varying vec2 vPat;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { ${band} vec2 q = vPat / uCell; vec3 col = diffuseColor.rgb;
        ${K===0 ? `float bx = step(0.6, fract(q.x)), by = step(0.6, fract(q.y)); float tx = step(0.93, fract(q.x+0.27)), ty = step(0.93, fract(q.y+0.27));
          col = mix(col, uPatB, 0.42*(bx+by)); col = mix(col, uPatC, 0.55*max(tx,ty));`
        : K===1 ? `float bx = step(0.5, fract(q.x*0.5)), by = step(0.5, fract(q.y*0.5)); col = mix(col, uPatB, 0.5*abs(bx-by)); col = mix(col, uPatC, 0.35*step(0.92, fract(q.x+0.5))*step(0.5,fract(q.y)));`
        : `vec2 g = fract(q*1.6 + vec2(0.0, floor(q.x*1.6)*0.5)) - 0.5; col = mix(col, uPatB, 0.7*(1.0-smoothstep(0.16,0.22,length(g))));`}
        diffuseColor.rgb = mix(diffuseColor.rgb, col, inBand); }`);
  };
  mat.customProgramCacheKey = ()=>'pat'+K+(uvBand?'b':'');
}

// woman palette: rows 0-5 skin, 6-10 brows/eyes, 11-16 hair, 17-22 top, 23-27 bottom, 28-31 shoes
export function womanTexture(id, skin){
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
  const hex = (col)=> '#' + (col instanceof THREE.Color ? col.getHexString() : C(col).getHexString());
  [[0,6,skin],[6,5,id.brows||0x221a14],[11,6,id.hair||0x3a2a1a],[17,6,id.top||0x888888],[23,5,id.bottom||0x555555],[28,4,id.shoes||0x2a2420]].forEach(([y,h,col])=>{ g.fillStyle = hex(col); g.fillRect(0,y,32,h); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t;
}

export function textTex(w, h, draw){ const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
