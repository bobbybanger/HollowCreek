// MONSTER TRUE-FORM OVERHAUL (Dec 20, 2026): every creature reveal swaps the human disguise for a completely separate,
// sculpted monster model. The human locks and convulses, the torso splits, the true form claws its way out, and the
// empty human shell crumples and dissolves. Forms are procedural geometry (no downloads), share a handful of cached
// organic PBR materials (procedural albedo / roughness / normal from canvas noise: wet sinew, cracked hide, bark, bone).
// Lore guardrails: nothing here depicts the enslaved dead; The Haint is a shape the Hollow itself makes (mist + branches);
// no names or imagery from living sacred traditions.
import * as THREE from 'three';

// creature id -> form family
export const FORM = {
  'borrowed-face': 'splitjaw', 'second-shift': 'gaunt', 'one-in-the-glass': 'drowned', 'company-smile': 'splitjaw',
  'the-tally': 'crawler', 'book-keeper': 'husk', 'toll-man': 'gaunt', 'creep-up': 'crawler', 'mockingbird': 'moth',
  'skipping-record': 'jerky', 'haint': 'haint', 'slipped-skin': 'husk', 'stone-still': 'void', 'yard-dog': 'stalker',
  'old-clock': 'centipede', 'porch-whisper': 'tendril', 'creek-chill': 'drowned', 'crooked-man': 'crooked',
  'long-shadow': 'void', 'name-taker': 'splitjaw', 'lost-lamb': 'lamb', 'static-man': 'static', 'somebodys-cousin': 'crooked',
  'barefoot-pilgrim': 'gaunt', 'drowned-hitcher': 'drowned', 'sweet-tooth': 'splitjaw', 'between-the-lights': 'moth'
};

/* ---------------- procedural organic materials (cached) ---------------- */
const MATS = new Map();
function noiseCanvas(size, base, amp, freq, seed, tint){
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const img = g.createImageData(size, size); let s = seed || 1;
  const rnd = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
  const grid = new Float32Array((freq + 1) * (freq + 1)); for(let i = 0; i < grid.length; i++) grid[i] = rnd();
  const smp = (x, y, f) => { const gx = x / size * f, gy = y / size * f; const x0 = Math.floor(gx), y0 = Math.floor(gy); const tx = gx - x0, ty = gy - y0;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty); const i = (yy, xx) => grid[(yy % (f + 1)) * (f + 1) + (xx % (f + 1))];
    return (i(y0, x0) * (1 - sx) + i(y0, x0 + 1) * sx) * (1 - sy) + (i(y0 + 1, x0) * (1 - sx) + i(y0 + 1, x0 + 1) * sx) * sy; };
  for(let y = 0; y < size; y++) for(let x = 0; x < size; x++){
    let n = smp(x, y, freq) * 0.55 + smp(x, y, freq * 2) * 0.3 + smp(x, y, freq * 4) * 0.15;
    const v = base + (n - 0.5) * amp; const k = (y * size + x) * 4;
    img.data[k] = Math.max(0, Math.min(255, v * tint[0])); img.data[k + 1] = Math.max(0, Math.min(255, v * tint[1])); img.data[k + 2] = Math.max(0, Math.min(255, v * tint[2])); img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}
function normalFrom(canvas, strength){
  const size = canvas.width, src = canvas.getContext('2d').getImageData(0, 0, size, size).data;
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); const out = g.createImageData(size, size);
  const h = (x, y) => src[(((y + size) % size) * size + ((x + size) % size)) * 4] / 255;
  for(let y = 0; y < size; y++) for(let x = 0; x < size; x++){
    const dx = (h(x + 1, y) - h(x - 1, y)) * strength, dy = (h(x, y + 1) - h(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1); const k = (y * size + x) * 4;
    out.data[k] = (-dx / l * 0.5 + 0.5) * 255; out.data[k + 1] = (-dy / l * 0.5 + 0.5) * 255; out.data[k + 2] = (1 / l * 0.5 + 0.5) * 255; out.data[k + 3] = 255;
  }
  g.putImageData(out, 0, 0); return c;
}
// kind: sinew | hide | bark | bone | wet | ash | shadow
export function organicMaterial(kind){
  if(MATS.has(kind)) return MATS.get(kind);
  const P = {
    sinew:  { base: 168, amp: 110, freq: 6, tint: [1.0, 0.55, 0.48], rough: 0.38, nrm: 5, seed: 11 },
    hide:   { base: 156, amp: 90, freq: 5, tint: [0.95, 0.86, 0.72], rough: 0.82, nrm: 6, seed: 23 },
    bark:   { base: 142, amp: 120, freq: 3, tint: [0.9, 0.78, 0.62], rough: 0.95, nrm: 9, seed: 37 },
    bone:   { base: 205, amp: 50, freq: 8, tint: [1.0, 0.95, 0.82], rough: 0.6, nrm: 3, seed: 41 },
    wet:    { base: 136, amp: 80, freq: 5, tint: [0.7, 0.85, 0.9], rough: 0.18, nrm: 4, seed: 53 },
    ash:    { base: 160, amp: 70, freq: 7, tint: [0.92, 0.9, 0.88], rough: 0.98, nrm: 4, seed: 67 },
    shadow: { base: 84, amp: 26, freq: 5, tint: [0.9, 0.9, 1.0], rough: 0.9, nrm: 3, seed: 71 },
    rag:    { base: 140, amp: 60, freq: 9, tint: [0.85, 0.8, 0.72], rough: 0.97, nrm: 3, seed: 83 }
  }[kind] || { base: 100, amp: 80, freq: 6, tint: [1, 1, 1], rough: 0.8, nrm: 4, seed: 5 };
  const alb = noiseCanvas(256, P.base, P.amp, P.freq, P.seed, P.tint);
  // cracks / veins
  const g = alb.getContext('2d'); let s = P.seed * 7 + 3; const rnd = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
  g.strokeStyle = kind === 'sinew' ? 'rgba(60,8,8,0.55)' : 'rgba(8,6,5,0.5)'; g.lineWidth = kind === 'bark' ? 2.2 : 1.1;
  for(let i = 0; i < (kind === 'bark' ? 26 : 18); i++){ g.beginPath(); let x = rnd() * 256, y = rnd() * 256; g.moveTo(x, y);
    for(let k = 0; k < 6; k++){ x += (rnd() - 0.5) * (kind === 'bark' ? 10 : 40); y += (rnd() - 0.2) * 40; g.lineTo(x, y); } g.stroke(); }
  const map = new THREE.CanvasTexture(alb); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace;
  const nrm = new THREE.CanvasTexture(normalFrom(alb, P.nrm)); nrm.wrapS = nrm.wrapT = THREE.RepeatWrapping;
  const m = new THREE.MeshStandardMaterial({ map, normalMap: nrm, roughnessMap: nrm, roughness: P.rough, metalness: 0.0, normalScale: new THREE.Vector2(1.9, 1.9) });
  m.name = 'trueform-' + kind;
  // rim contrast: a faint grazing-angle sheen so sinew / hide / bark detail reads in the dark store instead of crushing to black
  const rimCol = kind === 'wet' ? 0x6f8f9a : kind === 'sinew' ? 0x8a3a30 : kind === 'shadow' ? 0x4a4a66 : 0x6a5a48;
  m.onBeforeCompile = (sh) => { sh.uniforms.uTfRim = { value: new THREE.Color(rimCol) };
    sh.fragmentShader = 'uniform vec3 uTfRim;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
      '{ float tfF = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.2); outgoingLight += uTfRim * tfF * (1.15 + 0.7 * texture2D(normalMap, vNormalMapUv).r); outgoingLight *= 0.86 + 0.28 * dot(texture2D(normalMap, vNormalMapUv).rgb, vec3(0.333)); }\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'trueform-rim';
  // self-glow is NOT multiplied by the (dark) albedo map any more: a flat mid-dark emissive keeps flesh / bark / bone readable in the dim store
  m.emissive = new THREE.Color(kind === 'shadow' ? 0x5a5a7a : kind === 'sinew' ? 0xb0705f : kind === 'bone' ? 0xb0a890 : kind === 'wet' ? 0x7f9aa4 : 0xa08c74); m.emissiveIntensity = kind === 'shadow' ? 0.3 : 0.4; m.emissiveMap = null;
  if(m.color) m.color.setScalar(kind === 'shadow' ? 1.25 : 1.12);
  MATS.set(kind, m);
  return m;
}
const eyeMat = (col, glow) => { const k = 'eye' + col + glow; if(MATS.has(k)) return MATS.get(k);
  const m = new THREE.MeshStandardMaterial({ color: glow ? col : 0x050505, emissive: glow ? col : 0x000000, emissiveIntensity: glow ? 2.2 : 0, roughness: glow ? 0.3 : 0.08 }); MATS.set(k, m); return m; };
const toothMat = () => organicMaterial('bone');

/* ---------------- geometry helpers ---------------- */
const GEO = new Map();
function geo(key, make){ if(!GEO.has(key)) GEO.set(key, make()); return GEO.get(key); }
function mesh(g, m, px = 0, py = 0, pz = 0){ const o = new THREE.Mesh(g, m); o.position.set(px, py, pz); o.castShadow = true; return o; }
const sph = (r, w = 12, h = 9) => geo('s' + r + '_' + w + '_' + h, () => new THREE.SphereGeometry(r, w, h));
const cap = (r, l) => geo('c' + r + '_' + l, () => new THREE.CapsuleGeometry(r, l, 4, 10));
const cone = (r, l) => geo('k' + r + '_' + l, () => new THREE.ConeGeometry(r, l, 7));
const cyl = (r0, r1, l) => geo('y' + r0 + '_' + r1 + '_' + l, () => new THREE.CylinderGeometry(r0, r1, l, 8));

// displace a sphere into an organic lump (deterministic)
function lump(r, seed, amt = 0.18, stretch = [1, 1, 1]){
  const key = 'l' + r + '_' + seed + '_' + amt + '_' + stretch.join(',');
  return geo(key, () => { const g = new THREE.SphereGeometry(r, 16, 12); const P = g.attributes.position;
    for(let i = 0; i < P.count; i++){ const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      const n = Math.sin(x * 23 + seed) * Math.sin(y * 19 - seed * 0.7) * Math.sin(z * 27 + seed * 1.3) + 0.5 * Math.sin(x * 47 - y * 31 + seed);
      const k = 1 + n * amt; P.setXYZ(i, x * k * stretch[0], y * k * stretch[1], z * k * stretch[2]); }
    g.computeVertexNormals(); return g; });
}
function eyes(parent, n, r, spread, y, z, col, glow){
  for(let i = 0; i < n; i++){ const e = mesh(sph(r, 10, 8), eyeMat(col, glow)); const off = n === 1 ? 0 : (i / (n - 1) - 0.5) * spread;
    e.position.set(off, y + (n > 2 && i % 2 ? r * 1.6 : 0), z); parent.add(e); }
}
function teeth(parent, count, y, z, width, len, down = true){
  for(let i = 0; i < count; i++){ const t = mesh(cone(len * 0.22, len), toothMat()); t.position.set((i / (count - 1) - 0.5) * width, y, z); if(down) t.rotation.x = Math.PI; parent.add(t); }
}
function clawHand(mat, len = 0.22, claws = 4){
  const g = new THREE.Group(); const palm = mesh(lump(0.045, 3, 0.2, [1.2, 0.7, 1.4]), mat); g.add(palm);
  for(let i = 0; i < claws; i++){ const c = mesh(cone(0.012, len), toothMat()); c.position.set((i - (claws - 1) / 2) * 0.028, -len * 0.45, 0.03); c.rotation.x = Math.PI * 0.92; g.add(c); }
  return g;
}

/* ---------------- form builders (origin at feet, facing +Z) ---------------- */
function humanoidBase(skin, o = {}){
  const g = new THREE.Group(); const H = o.h || 2.1;
  const hips = mesh(lump(0.16, 5, 0.15, [1.1, 0.8, 0.9]), skin); hips.position.y = H * 0.48; g.add(hips);
  const torso = mesh(lump(0.2, 9, 0.16, [o.tw || 0.9, 1.35, 0.7]), skin); torso.position.set(0, H * 0.66, o.hunch ? -0.06 : 0); torso.rotation.x = o.hunch ? 0.45 : 0.12; g.add(torso);
  // ribs showing through
  if(o.ribs) for(let i = 0; i < 5; i++){ const rb = mesh(geo('rib', () => new THREE.TorusGeometry(0.15, 0.012, 5, 14, Math.PI)), organicMaterial('bone')); rb.position.set(0, H * 0.6 + i * 0.045, 0.07); rb.rotation.set(Math.PI / 2, 0, 0); rb.scale.set(1 - i * 0.04, 0.7, 1); g.add(rb); }
  const neck = mesh(cyl(0.045, 0.06, o.neck || 0.22), skin); neck.position.set(0, H * 0.82 + (o.neck || 0.22) * 0.3, o.hunch ? 0.1 : 0.03); neck.rotation.x = o.hunch ? 0.8 : 0.2; g.add(neck);
  const head = new THREE.Group(); head.position.set(0, H * 0.84 + (o.neck || 0.22) * 0.8, o.hunch ? 0.2 : 0.08); g.add(head);
  const skull = mesh(lump(0.12, 13, 0.14, [0.85, 1.25, 1.0]), o.headMat || skin); head.add(skull);
  // continuous organic core: pelvis -> belly -> ribcage -> neck -> shoulders (no gaps between segments)
  const tw = o.tw || 0.9, hz = o.hunch ? -0.06 : 0;
  const belly = mesh(lump(0.16, 15, 0.12, [tw * 1.05, 1.3, 0.85]), skin); belly.position.set(0, H * 0.565, hz * 0.5); g.add(belly);
  const column = mesh(geo('core' + tw, () => new THREE.CylinderGeometry(0.15 * tw + 0.02, 0.14 * tw, H * 0.3, 14)), skin); column.scale.z = 0.78; column.position.set(0, H * 0.65, hz * 0.5); column.rotation.x = o.hunch ? 0.3 : 0.08; g.add(column);
  const spineCore = mesh(cap(0.08, H * 0.24), skin); spineCore.position.set(0, H * 0.6, hz * 0.4 - 0.03); g.add(spineCore);
  const chestCore = mesh(lump(0.17, 17, 0.12, [tw * 1.25, 0.8, 0.75]), skin); chestCore.position.set(0, H * 0.745, hz + (o.hunch ? 0.05 : 0)); chestCore.rotation.x = o.hunch ? 0.45 : 0.12; g.add(chestCore);
  const neckBase = mesh(lump(0.085, 18, 0.15, [1.1, 1.2, 1.0]), skin); neckBase.position.set(0, H * 0.8, o.hunch ? 0.06 : 0.01); g.add(neckBase);
  const neckFill = mesh(cap(0.06, (o.neck || 0.22) * 0.7), skin); neckFill.position.copy(neck.position); neckFill.rotation.x = neck.rotation.x; g.add(neckFill);
  const neckTop = mesh(lump(0.08, 19, 0.12, [1.0, 1.1, 1.0]), skin); neckTop.position.set(0, H * 0.84 + (o.neck || 0.22) * 0.55, o.hunch ? 0.16 : 0.06); g.add(neckTop);
  for(const s of [-1, 1]){ const sh = mesh(lump(0.075, 20 + s, 0.18, [1.25, 0.9, 1.0]), skin); sh.position.set(s * tw * 0.2, H * 0.765, o.hunch ? 0.02 : 0); g.add(sh);
    const trap = mesh(cap(0.04, tw * 0.16), skin); trap.position.set(s * tw * 0.11, H * 0.785, o.hunch ? 0.03 : 0.0); trap.rotation.z = Math.PI / 2 - s * 0.25; g.add(trap); }
  // sinew straps along the spine and collarbones
  const sinew = organicMaterial('sinew');
  for(let i = 0; i < 3; i++){ const st = mesh(cap(0.012, H * 0.16), sinew); st.position.set((i - 1) * 0.045, H * 0.66, hz - 0.12); st.rotation.x = o.hunch ? -0.4 : -0.1; g.add(st); }
  const limbs = {};
  for(const s of [-1, 1]){
    const arm = new THREE.Group(); arm.position.set(s * (o.tw || 0.9) * 0.2, H * 0.76, o.hunch ? 0.02 : 0); g.add(arm);
    const joint = mesh(lump(0.052, 7 + s, 0.15), skin); arm.add(joint);
    const ua = mesh(cap(0.04, (o.arm || 0.42) * 0.5), skin); ua.position.y = -(o.arm || 0.42) * 0.28; arm.add(ua);
    const la = new THREE.Group(); la.position.y = -(o.arm || 0.42) * 0.55; arm.add(la);
    const elbow = mesh(lump(0.04, 9 + s, 0.15), skin); la.add(elbow);
    const lf = mesh(cap(0.032, (o.arm || 0.42) * 0.55), skin); lf.position.y = -(o.arm || 0.42) * 0.3; la.add(lf);
    const hand = clawHand(skin, o.claw || 0.2); hand.position.y = -(o.arm || 0.42) * 0.62; la.add(hand);
    arm.rotation.z = s * 0.12; limbs[s < 0 ? 'armL' : 'armR'] = arm;
    const leg = new THREE.Group(); leg.position.set(s * 0.09, H * 0.47, 0); g.add(leg);
    const hipJ = mesh(lump(0.07, 11 + s, 0.15), skin); hipJ.position.y = 0.01; leg.add(hipJ);
    const knee = mesh(lump(0.05, 12 + s, 0.15), skin); knee.position.y = -H * 0.22; leg.add(knee);
    const th = mesh(cap(0.055, H * 0.2), skin); th.position.y = -H * 0.11; leg.add(th);
    const sh = mesh(cap(0.042, H * 0.2), skin); sh.position.set(0, -H * 0.33, o.backKnee ? -0.05 : 0.0); leg.add(sh);
    const ft = mesh(lump(0.06, 4, 0.2, [0.8, 0.45, 1.8]), skin); ft.position.set(0, -H * 0.46, 0.05); leg.add(ft);
    limbs[s < 0 ? 'legL' : 'legR'] = leg;
  }
  // tattered remnants of the human clothes
  if(o.rags !== false){ const rag = organicMaterial('rag'); for(let i = 0; i < 5; i++){ const r = mesh(geo('ragp', () => new THREE.PlaneGeometry(0.09, 0.26)), rag); r.material.side = THREE.DoubleSide;
      const an = i / 5 * Math.PI * 2; r.position.set(Math.sin(an) * 0.17, H * 0.5 - 0.05 - (i % 2) * 0.05, Math.cos(an) * 0.13); r.rotation.set(0.1 * (i % 3), an, 0.15 * ((i % 2) ? 1 : -1)); g.add(r); } }
  g.userData = { head, limbs, H, kind: 'humanoid' };
  return g;
}

const BUILDERS = {
  splitjaw(o){ const m = organicMaterial(o.skin || 'hide'); const g = humanoidBase(m, { h: 2.15, arm: 0.62, claw: 0.26, hunch: true, ribs: true });
    const head = g.userData.head; const jawL = mesh(lump(0.07, 2, 0.2, [0.7, 1.4, 1.1]), m), jawR = jawL.clone();
    jawL.position.set(-0.05, -0.08, 0.08); jawR.position.set(0.05, -0.08, 0.08); jawL.rotation.z = 0.35; jawR.rotation.z = -0.35; head.add(jawL, jawR);
    teeth(head, 7, -0.02, 0.12, 0.13, 0.05, true); teeth(head, 6, -0.12, 0.12, 0.11, 0.045, false);
    eyes(head, 2, 0.022, 0.1, 0.05, 0.1, o.eye || 0xd8c070, true); return g; },
  gaunt(o){ const m = organicMaterial(o.skin || 'ash'); const g = humanoidBase(m, { h: 2.45, arm: 0.85, claw: 0.3, tw: 0.7, neck: 0.34, ribs: true });
    const head = g.userData.head; eyes(head, o.eyes || 2, 0.02, 0.09, 0.04, 0.105, 0xa8d8ff, true);
    const mouth = mesh(lump(0.05, 8, 0.3, [0.6, 1.6, 0.4]), organicMaterial('shadow')); mouth.position.set(0, -0.06, 0.1); head.add(mouth); teeth(head, 6, -0.03, 0.12, 0.07, 0.04); return g; },
  crooked(o){ const m = organicMaterial('hide'); const g = humanoidBase(m, { h: 2.2, arm: 0.7, claw: 0.24, hunch: true, backKnee: true });
    g.userData.limbs.armL.scale.y = 1.35; g.userData.limbs.legR.rotation.z = 0.25; g.rotation.z = 0.08;
    const head = g.userData.head; head.rotation.z = 0.5; eyes(head, 3, 0.018, 0.12, 0.04, 0.1, 0xfff0c0, true); teeth(head, 8, -0.05, 0.11, 0.12, 0.035); return g; },
  jerky(o){ const g = BUILDERS.gaunt({ skin: 'shadow', eyes: 0 }); const head = g.userData.head; const band = mesh(geo('band', () => new THREE.BoxGeometry(0.2, 0.035, 0.02)), organicMaterial('static' in organicMaterial ? 'rag' : 'rag'));
    band.position.set(0, 0.04, 0.11); head.add(band); return g; },
  drowned(o){ const m = organicMaterial('wet'); const g = humanoidBase(m, { h: 1.95, arm: 0.6, claw: 0.18, hunch: true });
    const head = g.userData.head; eyes(head, 2, 0.026, 0.1, 0.04, 0.1, 0x0a0a0a, false);
    const jaw = mesh(lump(0.07, 6, 0.2, [1.1, 0.6, 1.0]), m); jaw.position.set(0, -0.12, 0.06); head.add(jaw); teeth(head, 9, -0.07, 0.12, 0.12, 0.03);
    for(let i = 0; i < 6; i++){ const weed = mesh(cap(0.008, 0.3 + (i % 3) * 0.1), organicMaterial('bark')); weed.position.set((i - 2.5) * 0.04, -0.1, -0.08); weed.rotation.x = 0.3; head.add(weed); }
    return g; },
  husk(o){ const m = organicMaterial('ash'); const g = humanoidBase(m, { h: 2.0, arm: 0.66, claw: 0.22, hunch: true, ribs: true });
    const head = g.userData.head; const hole = mesh(lump(0.06, 1, 0.2, [1.2, 0.8, 0.3]), organicMaterial('shadow')); hole.position.set(0, 0.03, 0.1); head.add(hole); return g; },
  crawler(){ // arachnid: low body, 8 jointed legs, cluster of eyes
    const m = organicMaterial('hide'); const g = new THREE.Group();
    const abd = mesh(lump(0.34, 21, 0.2, [1.0, 0.75, 1.25]), m); abd.position.set(0, 0.42, -0.32); g.add(abd);
    const ceph = mesh(lump(0.22, 22, 0.18, [1.1, 0.7, 1.0]), m); ceph.position.set(0, 0.36, 0.2); g.add(ceph);
    eyes(ceph, 6, 0.028, 0.2, 0.08, 0.16, 0xe8f0a0, true);
    for(const s of [-1, 1]){ const f = mesh(cone(0.025, 0.18), toothMat()); f.position.set(s * 0.06, -0.08, 0.2); f.rotation.x = Math.PI * 0.8; ceph.add(f); }
    const legs = [];
    for(let i = 0; i < 4; i++) for(const s of [-1, 1]){ const leg = new THREE.Group(); leg.position.set(s * 0.18, 0.38, 0.18 - i * 0.16); g.add(leg);
      const up = mesh(cap(0.028, 0.34), m); up.rotation.z = s * 1.15; up.position.set(s * 0.2, 0.12, 0); leg.add(up);
      const lo = mesh(cap(0.02, 0.42), m); lo.position.set(s * 0.4, -0.05, 0); lo.rotation.z = s * 0.25; leg.add(lo);
      const tip = mesh(cone(0.018, 0.12), toothMat()); tip.position.set(s * 0.46, -0.3, 0); tip.rotation.z = Math.PI; leg.add(tip); legs.push(leg); }
    g.userData = { legs, kind: 'crawler', H: 0.8 }; return g; },
  stalker(){ // quadruped with backward knees
    const m = organicMaterial('hide'); const g = new THREE.Group();
    const body = mesh(lump(0.26, 31, 0.18, [0.8, 0.8, 1.9]), m); body.position.set(0, 0.78, 0); g.add(body);
    for(let i = 0; i < 7; i++){ const sp = mesh(cone(0.025, 0.16), organicMaterial('bone')); sp.position.set(0, 1.0, 0.4 - i * 0.13); sp.rotation.x = -0.3; g.add(sp); }
    const neck = mesh(cap(0.07, 0.3), m); neck.position.set(0, 0.86, 0.55); neck.rotation.x = 0.9; g.add(neck);
    const head = new THREE.Group(); head.position.set(0, 0.8, 0.82); g.add(head);
    head.add(mesh(lump(0.13, 32, 0.15, [0.8, 0.8, 1.5]), m));
    const jaw = mesh(lump(0.08, 33, 0.2, [0.8, 0.5, 1.6]), m); jaw.position.set(0, -0.09, 0.08); head.add(jaw); teeth(head, 8, -0.05, 0.2, 0.12, 0.05);
    eyes(head, 2, 0.025, 0.12, 0.05, 0.12, 0xffb040, true);
    const legs = [];
    for(const z of [0.32, -0.34]) for(const s of [-1, 1]){ const leg = new THREE.Group(); leg.position.set(s * 0.17, 0.74, z); g.add(leg);
      const up = mesh(cap(0.045, 0.28), m); up.position.y = -0.17; leg.add(up);
      const lo = mesh(cap(0.032, 0.3), m); lo.position.set(0, -0.46, z > 0 ? 0.08 : -0.1); lo.rotation.x = z > 0 ? -0.5 : 0.55; leg.add(lo);
      const paw = clawHand(m, 0.1, 3); paw.position.set(0, -0.66, 0.02); paw.rotation.x = -Math.PI / 2; leg.add(paw); legs.push(leg); }
    g.userData = { legs, head, kind: 'stalker', H: 1.1 }; return g; },
  haint(){ // what the Hollow itself makes: a towering shape of branch, mist and bark, antlered
    const m = organicMaterial('bark'); const g = new THREE.Group();
    const trunk = mesh(cyl(0.12, 0.26, 2.4), m); trunk.position.y = 1.3; g.add(trunk);
    const chest = mesh(lump(0.36, 41, 0.25, [1.1, 1.2, 0.8]), m); chest.position.y = 2.1; g.add(chest);
    const head = new THREE.Group(); head.position.y = 2.75; g.add(head); head.add(mesh(lump(0.17, 42, 0.3, [0.9, 1.3, 0.9]), m));
    eyes(head, 2, 0.03, 0.13, 0.03, 0.14, 0xcfe8ff, true);
    for(const s of [-1, 1]){ const a1 = mesh(cyl(0.012, 0.035, 0.9), m); a1.position.set(s * 0.16, 0.5, -0.02); a1.rotation.z = -s * 0.45; head.add(a1);
      for(let k = 0; k < 3; k++){ const br = mesh(cyl(0.006, 0.018, 0.36), m); br.position.set(s * (0.22 + k * 0.08), 0.5 + k * 0.2, 0); br.rotation.z = -s * (1.0 - k * 0.15); head.add(br); } }
    const limbs = {};
    for(const s of [-1, 1]){ const arm = new THREE.Group(); arm.position.set(s * 0.34, 2.35, 0); g.add(arm);
      const a = mesh(cyl(0.03, 0.07, 1.5), m); a.position.y = -0.75; arm.add(a);
      for(let k = 0; k < 3; k++){ const tw = mesh(cyl(0.006, 0.016, 0.4), m); tw.position.set(s * 0.08, -1.35 - k * 0.05, 0.05 * k); tw.rotation.z = s * (0.3 + k * 0.25); arm.add(tw); }
      arm.rotation.z = s * 0.25; limbs[s < 0 ? 'armL' : 'armR'] = arm;
      const leg = mesh(cyl(0.06, 0.12, 1.2), m); leg.position.set(s * 0.16, 0.6, 0); g.add(leg); }
    const mist = new THREE.Mesh(geo('mist', () => new THREE.SphereGeometry(0.9, 14, 10)), new THREE.MeshStandardMaterial({ color: 0x9fb4c4, transparent: true, opacity: 0.16, depthWrite: false, roughness: 1 }));
    mist.position.y = 1.4; mist.scale.set(1, 1.8, 1); g.add(mist);
    g.userData = { head, limbs, kind: 'haint', H: 3.2 }; return g; },
  void(){ // faceless tall void
    const m = organicMaterial('shadow'); const g = humanoidBase(m, { h: 2.9, arm: 1.05, claw: 0.34, tw: 0.75, neck: 0.3, rags: false });
    const head = g.userData.head; head.children.forEach(c => { c.scale.multiplyScalar(1.1); });
    return g; },
  tendril(){ const m = organicMaterial('wet'); const g = new THREE.Group();
    const core = mesh(lump(0.3, 51, 0.25, [1, 1.3, 1]), m); core.position.y = 1.1; g.add(core);
    eyes(core, 4, 0.035, 0.3, 0.08, 0.26, 0xb0ffd0, true);
    const mouth = mesh(geo('mo', () => new THREE.TorusGeometry(0.1, 0.03, 6, 14)), organicMaterial('sinew')); mouth.position.set(0, -0.1, 0.27); core.add(mouth); teeth(core, 10, -0.1, 0.3, 0.16, 0.04);
    const legs = [];
    for(let i = 0; i < 7; i++){ const an = i / 7 * Math.PI * 2; const t = new THREE.Group(); t.position.set(Math.sin(an) * 0.2, 1.0, Math.cos(an) * 0.2); g.add(t);
      let prev = t; for(let k = 0; k < 4; k++){ const seg = new THREE.Group(); seg.position.y = k ? -0.28 : 0; prev.add(seg); const c = mesh(cap(0.045 - k * 0.009, 0.24), m); c.position.y = -0.14; seg.add(c); seg.rotation.x = (k === 0 ? 1.1 : -0.35) * Math.cos(an); seg.rotation.z = (k === 0 ? -1.1 : 0.35) * Math.sin(an); prev = seg; }
      legs.push(t); }
    g.userData = { legs, kind: 'tendril', H: 1.6 }; return g; },
  centipede(){ const m = organicMaterial('hide'); const g = new THREE.Group(); const segs = [];
    for(let i = 0; i < 9; i++){ const s = mesh(lump(0.17 - i * 0.008, 60 + i, 0.15, [1.1, 0.7, 0.9]), m); s.position.set(0, 0.95 - i * 0.07, 0.3 - i * 0.2); g.add(s); segs.push(s);
      for(const sd of [-1, 1]){ const lg = mesh(cap(0.014, 0.26), m); lg.position.set(sd * 0.26, -0.08, 0); lg.rotation.z = sd * 1.2; s.add(lg); } }
    const head = segs[0]; eyes(head, 4, 0.025, 0.16, 0.05, 0.13, 0xffe0a0, true);
    for(const sd of [-1, 1]){ const md = mesh(cone(0.02, 0.2), toothMat()); md.position.set(sd * 0.07, -0.04, 0.16); md.rotation.x = Math.PI / 2; md.rotation.z = sd * 0.5; head.add(md); }
    // reared up: front segments lifted
    segs.forEach((s, i) => { if(i < 4) s.position.y += (4 - i) * 0.16; });
    g.userData = { segs, kind: 'centipede', H: 1.7 }; return g; },
  moth(){ const m = organicMaterial('ash'); const g = humanoidBase(m, { h: 2.2, arm: 0.7, claw: 0.2, tw: 0.7 });
    const head = g.userData.head; eyes(head, 2, 0.055, 0.13, 0.04, 0.08, 0x201008, false);
    for(const e of head.children.filter(c => c.material && c.material.emissive)) void e;
    for(const s of [-1, 1]){ const w = mesh(geo('wing', () => new THREE.CircleGeometry(0.55, 16, 0, Math.PI)), organicMaterial('rag')); w.material.side = THREE.DoubleSide;
      w.position.set(s * 0.1, 1.55, -0.16); w.rotation.set(0, s * 0.6, s > 0 ? 0.2 : Math.PI - 0.2); w.scale.set(1.1, 1.5, 1); g.add(w); (g.userData.wings = g.userData.wings || []).push(w);
      const an = mesh(cyl(0.004, 0.008, 0.4), m); an.position.set(s * 0.05, 0.25, 0.02); an.rotation.z = -s * 0.5; head.add(an); }
    g.userData.kind = 'moth'; return g; },
  static(){ const g = BUILDERS.gaunt({ skin: 'shadow', eyes: 0 });
    const shell = new THREE.Mesh(geo('stat', () => new THREE.SphereGeometry(1, 12, 8)), new THREE.MeshBasicMaterial({ color: 0x8fb0c8, transparent: true, opacity: 0.12, depthWrite: false, wireframe: true }));
    shell.position.y = 1.3; shell.scale.set(0.55, 1.35, 0.45); g.add(shell); g.userData.shell = shell; return g; },
  lamb(){ // small, pale, quiet: no gore
    const m = organicMaterial('ash'); const g = new THREE.Group();
    const body = mesh(lump(0.26, 71, 0.22, [1, 0.9, 1.3]), m); body.position.y = 0.55; g.add(body);
    const head = new THREE.Group(); head.position.set(0, 0.78, 0.3); g.add(head); head.add(mesh(lump(0.13, 72, 0.15, [0.9, 1, 1.1]), m));
    eyes(head, 2, 0.03, 0.1, 0.02, 0.1, 0x000000, false);
    const legs = []; for(const z of [0.16, -0.18]) for(const s of [-1, 1]){ const l = mesh(cap(0.035, 0.3), m); l.position.set(s * 0.12, 0.22, z); g.add(l); legs.push(l); }
    g.userData = { head, legs, kind: 'lamb', H: 0.9 }; return g; }
};

export function buildTrueForm(creatureId){
  const fam = FORM[creatureId] || 'gaunt';
  const g = (BUILDERS[fam] || BUILDERS.gaunt)({});
  g.name = 'trueform-' + fam; g.userData.family = fam; g.userData.creature = creatureId;
  g.traverse(n => { if(n.isMesh){ n.castShadow = true; n.frustumCulled = false; } });
  return g;
}

/* ---------------- emergence choreography ---------------- */
// total ~4.2 s: 0-1.1 convulsion + split, 1.1-2.8 clawing out, 2.8-4.2 shell crumples and dissolves
export const EMERGE = { split: 1.1, out: 2.8, total: 4.2 };
const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

export function beginEmergence(scene, a, creatureId){
  const form = buildTrueForm(creatureId);
  const holder = new THREE.Group(); holder.name = 'trueform-holder';
  holder.position.copy(a.root.position); holder.rotation.y = a.root.rotation.y;
  holder.add(form); scene.add(holder);
  form.scale.setScalar(0.01); form.position.set(0, 0.9, -0.05);
  // dark burst particles from the chest / shoulders
  const N = 36, pos = new Float32Array(N * 3), vel = [];
  for(let i = 0; i < N; i++){ pos[i * 3] = 0; pos[i * 3 + 1] = 1.25; pos[i * 3 + 2] = 0.1; const an = Math.random() * Math.PI * 2, sp = 0.6 + Math.random() * 1.4;
    vel.push(Math.cos(an) * sp, 0.6 + Math.random() * 1.6, Math.sin(an) * sp * 0.8 + 0.4); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x0a0606, size: 0.09, transparent: true, opacity: 0.9, depthWrite: false }));
  pts.visible = false; holder.add(pts);
  // remember shell materials
  const shellMats = [];
  a.model && a.model.traverse(n => { if(n.isMesh && n.material && !Array.isArray(n.material)) shellMats.push(n.material); });
  return { form, holder, pts, vel, a, shellMats, base: a.root.position.clone(), yaw: a.root.rotation.y, modelY0: a.model ? a.model.position.y : 0, modelS0: a.model ? a.model.scale.clone() : null, burst: false };
}

export function tickEmergence(E, t, dt){
  const a = E.a, form = E.form;
  E.holder.position.x = E.base.x; E.holder.position.z = E.base.z;
  if(t < EMERGE.split){
    // phase 1: lock, shudder, arch, head snap
    const k = t / EMERGE.split;
    const sh = Math.sin(t * 55) * 0.025 * k;
    a.root.position.set(E.base.x + sh, E.base.y, E.base.z + Math.sin(t * 47) * 0.015 * k);
    if(a.model){ a.model.rotation.x = -0.35 * ease((k - 0.3) / 0.7); }
    if(a.head) a.head.rotation.z = Math.sin(t * 30) * 0.35 * k;
    for(const m of E.shellMats){ if(m.emissive) m.emissive.setRGB(0.25 * k, 0.02 * k, 0.02 * k); }
    if(k > 0.75){ E.pts.visible = true; }
  }
  if(t >= EMERGE.split * 0.75){
    E.pts.visible = true;
    const P = E.pts.geometry.attributes.position; const age = t - EMERGE.split * 0.75;
    for(let i = 0; i < E.vel.length / 3; i++){ P.setXYZ(i, E.vel[i * 3] * age * 0.6, 1.25 + E.vel[i * 3 + 1] * age - 2.2 * age * age, E.vel[i * 3 + 2] * age * 0.6); }
    P.needsUpdate = true; E.pts.material.opacity = Math.max(0, 0.9 - age * 0.6);
  }
  if(t >= EMERGE.split){
    // phase 2: the monster thrusts out of the chest, braces, pulls free; the human folds down like a shed shell
    const k = ease((t - EMERGE.split) / (EMERGE.out - EMERGE.split));
    const full = form.userData.H > 2.6 ? 1.0 : 1.0;
    form.scale.setScalar(Math.max(0.01, (0.35 + 0.65 * k) * full));
    form.position.set(0, 0.9 * (1 - k) + 0.0, -0.05 + 0.45 * k);
    const jerk = Math.sin(t * 22) * 0.06 * (1 - k);
    form.rotation.x = -0.6 * (1 - k) + jerk;
    const L = form.userData.limbs;
    if(L){ if(L.armL) L.armL.rotation.x = -1.6 * (1 - k) + Math.sin(t * 17) * 0.2 * (1 - k); if(L.armR) L.armR.rotation.x = -1.3 * (1 - k) + Math.cos(t * 15) * 0.2 * (1 - k); }
    if(form.userData.legs && Array.isArray(form.userData.legs)) form.userData.legs.forEach((lg, i) => { lg.rotation.y = Math.sin(t * 14 + i) * 0.3 * (1 - k); });
    if(a.model){
      a.model.rotation.x = -0.35 + 1.25 * k;          // pitches forward and down
      a.model.position.y = E.modelY0 - 0.15 * k;
      a.model.scale.copy(E.modelS0).multiplyScalar(1 - 0.08 * k);
    }
    a.root.position.copy(E.base);
  }
  if(t >= EMERGE.out){
    // phase 3: shell crumples and dissolves; only the monster remains
    const k = ease((t - EMERGE.out) / (EMERGE.total - EMERGE.out));
    if(a.model){
      a.model.rotation.x = 0.9 + 0.55 * k;
      a.model.position.y = E.modelY0 - 0.15 - 0.25 * k;
      a.model.scale.set(E.modelS0.x * (0.92 + 0.25 * k), E.modelS0.y * (0.92 - 0.8 * k), E.modelS0.z * (0.92 + 0.2 * k));
      for(const m of E.shellMats){ if(!m.userData.tfShell){ m.userData.tfShell = true; m.transparent = true; } m.opacity = 1 - k; m.depthWrite = k < 0.5; }
      if(k >= 0.999) a.model.visible = false;
    }
    if(a.acc) a.acc.visible = k < 0.6;
    form.scale.setScalar(1); form.position.set(0, 0, 0.4 * (1 - k));
    form.rotation.x = 0;
    idleTrueForm(form, t);
  }
}

export function idleTrueForm(form, t){
  const u = form.userData;
  const br = Math.sin(t * 1.3);
  if(u.limbs){ if(u.limbs.armL) u.limbs.armL.rotation.x = Math.sin(t * 1.1) * 0.05; if(u.limbs.armR) u.limbs.armR.rotation.x = Math.sin(t * 1.1 + 1) * 0.05; }
  if(u.head) u.head.rotation.y = Math.sin(t * 0.6) * 0.25 + (Math.sin(t * 7.3) > 0.96 ? 0.3 : 0);
  if(u.legs && Array.isArray(u.legs)) u.legs.forEach((lg, i) => { lg.rotation.x = Math.sin(t * 2.2 + i * 0.8) * 0.06; });
  if(u.segs) u.segs.forEach((s, i) => { s.rotation.y = Math.sin(t * 2 + i * 0.5) * 0.12; });
  if(u.wings) u.wings.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * (0.6 + Math.sin(t * 3) * 0.25); });
  if(u.shell) u.shell.rotation.y = t * 2;
  form.scale.y = 1 + br * 0.012;
}

export function endEmergence(E){
  const a = E.a;
  if(a.model){ a.model.visible = false; }
  if(a.acc) a.acc.visible = false;
  a.root.position.copy(E.base);
  E.form.scale.setScalar(1); E.form.position.set(0, 0, 0); E.form.rotation.x = 0;
  E.pts.visible = false;
  a._trueForm = E;
}

export function updateTrueForms(list, t){
  for(const E of list){ if(!E.holder.parent) continue; E.holder.position.copy(E.a.root.position); E.holder.rotation.y = E.a.root.rotation.y; idleTrueForm(E.form, t); }
}
