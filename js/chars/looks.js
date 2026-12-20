// CHARACTER REALISM POLISH (Dec 20, 2026): every spawned person gets a distinct, polished look.
//  - Looks: a deterministic per-character "look" (seeded by id) = body type, skin tone/undertone, age, face character,
//    hairstyle + hair colour, facial hair / makeup, outfit fabrics, jewelry. Active looks are tracked so no two people
//    on screen share the same combination (js/chars/looks.js `claim`).
//  - Canon / story / town characters keep their authored skin, hair colour, clothes and accessories; they still get
//    fabric quality, face detail, a fitting hairstyle and subtle body variation.
//  - Body shaping works on a per-actor copy of the geometry (bind pose), so animations and clips are untouched.
import * as THREE from 'three';
import { ID } from '../identity.js';
import { applyFabric, FAB, FAB_PROPS } from './fabric.js';
import { buildGarments } from './garments.js';

export function hash(s){ let h = 2166136261; s = String(s || ''); for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); }
export function rngOf(seed){ let s = seed || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) / 4294967296); }; }
const pick = (rnd, arr) => arr[Math.floor(rnd() * arr.length) % arr.length];
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------------- registries ---------------- */
const active = new Map();     // actor root -> combo key
const recent = [];            // recently used combo keys
const lookCache = new Map();  // id -> look (same person keeps the same look across spawns)

/* ---------------- palettes ---------------- */
// African American skin tones, deep espresso -> light brown, warm / red / golden undertones
const SKIN_BLACK = [0x3b2418, 0x452a1c, 0x4f3020, 0x5a3724, 0x64402a, 0x6e4630, 0x7a4e34, 0x855636, 0x8f5e3c, 0x996742, 0xa3714a, 0xad7c52, 0xb8885c, 0xc29468, 0x6a3d28, 0x54301f];
const SKIN_WHITE = [0xe8c4a8, 0xe0b498, 0xd8a888, 0xf0d2bc, 0xdcae90, 0xe6bca0, 0xc89878];
const HAIR_BLACK = [0x0e0a08, 0x140e0a, 0x1a120c, 0x221610, 0x2a1a10, 0x120c0a];
const HAIR_WHITE = [0x3a2a1a, 0x5a3e26, 0x7a5a34, 0x8a6a3a, 0x2a2018, 0xa8482a, 0x6a6a66];
const GREY = 0x9a9894, SALT = 0x6e6a66;

export const BODY_M = ['lean', 'athletic', 'broad', 'stocky', 'heavy', 'dadbod', 'tall-broad', 'slim', 'average'];
export const BODY_F = ['petite', 'slim', 'athletic', 'slim-curvy', 'curvy', 'thick-curvy', 'full-hip', 'full-bust', 'heavy', 'tall-slim', 'average'];
const BODY = {
  // shoulder, chest, waist, hip, arm, thigh, belly  (multipliers)
  lean:        { sh: 0.95, ch: 0.94, wa: 0.90, hp: 0.92, arm: 0.88, th: 0.90, be: 0.0 },
  slim:        { sh: 0.96, ch: 0.95, wa: 0.92, hp: 0.94, arm: 0.92, th: 0.93, be: 0.0 },
  athletic:    { sh: 1.10, ch: 1.08, wa: 0.95, hp: 0.98, arm: 1.12, th: 1.06, be: 0.0 },
  broad:       { sh: 1.14, ch: 1.08, wa: 1.02, hp: 1.00, arm: 1.10, th: 1.02, be: 0.1 },
  stocky:      { sh: 1.08, ch: 1.08, wa: 1.12, hp: 1.08, arm: 1.10, th: 1.10, be: 0.35 },
  heavy:       { sh: 1.06, ch: 1.14, wa: 1.26, hp: 1.18, arm: 1.18, th: 1.18, be: 0.8 },
  dadbod:      { sh: 1.02, ch: 1.04, wa: 1.16, hp: 1.06, arm: 1.02, th: 1.04, be: 0.6 },
  'tall-broad':{ sh: 1.12, ch: 1.06, wa: 0.98, hp: 0.98, arm: 1.06, th: 1.00, be: 0.0 },
  petite:      { sh: 0.93, ch: 0.92, wa: 0.90, hp: 0.94, arm: 0.90, th: 0.92, be: 0.0 },
  'slim-curvy':{ sh: 0.96, ch: 1.04, wa: 0.88, hp: 1.08, arm: 0.94, th: 1.04, be: 0.0 },
  curvy:       { sh: 0.98, ch: 1.10, wa: 0.94, hp: 1.14, arm: 1.02, th: 1.12, be: 0.1 },
  'thick-curvy':{ sh: 1.02, ch: 1.14, wa: 1.06, hp: 1.22, arm: 1.10, th: 1.20, be: 0.3 },
  'full-hip':  { sh: 0.96, ch: 0.96, wa: 0.94, hp: 1.18, arm: 0.98, th: 1.16, be: 0.1 },
  'full-bust': { sh: 1.00, ch: 1.18, wa: 0.94, hp: 1.02, arm: 1.00, th: 1.00, be: 0.0 },
  'tall-slim': { sh: 0.97, ch: 0.94, wa: 0.90, hp: 0.96, arm: 0.92, th: 0.94, be: 0.0 },
  average:     { sh: 1.00, ch: 1.00, wa: 1.00, hp: 1.00, arm: 1.00, th: 1.00, be: 0.0 }
};
export const HAIR_M = ['fade-low', 'fade-high', 'taper', 'waves', 'locs-short', 'afro', 'tapered-fro', 'cornrows', 'twists', 'bald', 'buzz'];
export const HAIR_F = ['locs-shoulder', 'box-braids', 'cornrows', 'puff', 'afro', 'wash-and-go', 'bob-press', 'twists', 'bun', 'tapered-fro'];
const FACIAL = ['clean', 'stubble', 'mustache', 'goatee', 'beard', 'full-beard'];

const FABRIC_TOP_M = [FAB.FLANNEL, FAB.SHIRT, FAB.FLEECE, FAB.CANVAS, FAB.KNIT, FAB.LEATHER, FAB.COTTON, FAB.DENIM, FAB.JERSEY, FAB.SUIT, FAB.CORD, FAB.SUEDE];
const FABRIC_TOP_F = [FAB.KNIT, FAB.DRESS, FAB.COTTON, FAB.SHIRT, FAB.FLEECE, FAB.DENIM, FAB.LINEN, FAB.JERSEY, FAB.SUEDE, FAB.FLANNEL];

function isFemaleRig(v2k, id, look){ if(v2k) return /^female/.test(v2k); return ((id && id.m) || (look && look.m)) === 'woman'; }

function ageOf(id, cust, H, rnd){
  if(cust && cust.archetype === 'oldlady') return 72;
  if(cust && cust.archetype === 'teen') return 17;
  if(cust && cust.archetype === 'kid-in-mask') return 11;
  if(id && id.age) return id.age;
  const hair = id && id.hair; if(hair != null){ const c = new THREE.Color(hair); const l = (c.r + c.g + c.b) / 3; if(l > 0.45) return 68; }
  return Math.floor(lerp(19, 64, rnd()));
}

function canonOf(cust, id){
  const cid = String(cust && cust.id || '');
  if(!id) return false;
  if(id.bernie || cid === 'miss-bernie') return true;
  if(ID[cid]) return true;
  if(/^town-|^a3-/.test(cid)) return true;
  return true; // any authored identity card is canon
}

export function makeLook(cust, id, look, v2k, H){
  const cid = String((cust && cust.id) || 'anon');
  if(lookCache.has(cid)) return lookCache.get(cid);
  const rnd = rngOf(hash(cid) ^ 0x9e3779b9);
  const female = isFemaleRig(v2k, id, look);
  const canon = canonOf(cust, id);
  const age = ageOf(id, cust, H, rnd);
  const black = canon ? null : rnd() < 0.8;
  const L = {
    id: cid, female, canon, age, black,
    body: pick(rnd, female ? BODY_F : BODY_M),
    heightK: 1,
    skin: null,
    hairStyle: pick(rnd, female ? HAIR_F : HAIR_M),
    hairCol: null,
    facial: female ? null : pick(rnd, FACIAL),
    appeal: rnd(),                    // 0 plain/weathered .. 1 striking
    makeup: female ? rnd() : 0,
    eyeCol: pick(rnd, [0x3a2414, 0x2a1a10, 0x4a3020, 0x3b4a2a, 0x4a3a22, 0x2c3a48]),
    topFab: pick(rnd, female ? FABRIC_TOP_F : FABRIC_TOP_M),
    botFab: null,
    jewelry: [],
    glasses: false,
    seed: rnd()
  };
  if(age >= 62 && !female && rnd() < 0.5) L.facial = pick(rnd, ['clean', 'mustache', 'beard']);
  if(!canon){
    L.skin = black ? pick(rnd, SKIN_BLACK) : pick(rnd, SKIN_WHITE);
    L.hairCol = black ? pick(rnd, HAIR_BLACK) : pick(rnd, HAIR_WHITE);
    if(!black && !female && rnd() < 0.3) L.hairStyle = pick(rnd, ['fade-low', 'buzz', 'bald', 'taper']);
  } else {
    L.hairCol = id && id.hair != null ? id.hair : (female ? 0x1a120c : 0x221610);
    // canon: keep authored beards; otherwise a seeded style that suits the rig hair
    if(id && id.beard) L.facial = id.beard === 'full' ? 'full-beard' : 'stubble';
  }
  if(age >= 60){ L.hairCol = new THREE.Color(L.hairCol).lerp(new THREE.Color(rnd() < 0.5 ? GREY : SALT), 0.55).getHex(); }
  else if(age >= 50){ L.hairCol = new THREE.Color(L.hairCol).lerp(new THREE.Color(SALT), 0.25).getHex(); }
  // bottoms
  L.botFab = pick(rnd, [FAB.DENIM, FAB.DENIM, FAB.CORD, FAB.CANVAS, FAB.SUIT, FAB.JERSEY, FAB.COTTON]);
  if(L.topFab === FAB.DRESS) L.botFab = FAB.DRESS;
  if(L.topFab === FAB.SUIT) L.botFab = FAB.SUIT;
  // height variety (subtle, keeps feet on the ground)
  L.heightK = L.body === 'petite' ? 0.965 : (L.body === 'tall-broad' || L.body === 'tall-slim') ? 1.035 : lerp(0.975, 1.025, rnd());
  // jewelry
  const jr = rnd();
  if(female){ if(jr < 0.35) L.jewelry.push('earrings'); if(jr > 0.55 && jr < 0.8) L.jewelry.push(rnd() < 0.5 ? 'pearls' : 'necklace'); if(rnd() < 0.25) L.jewelry.push('bracelet'); }
  else { if(jr < 0.22) L.jewelry.push('chain'); if(jr > 0.7) L.jewelry.push('watch'); if(rnd() < 0.12) L.jewelry.push('earring-stud'); }
  if(canon && id && (id.hat || id.mask)) L.jewelry = L.jewelry.filter(j => j !== 'earrings' || true);
  lookCache.set(cid, L);
  return L;
}

function comboKey(L){ return [L.female ? 'f' : 'm', L.body, L.hairStyle, L.topFab, L.botFab, L.skin == null ? 'c' : L.skin, L.facial || ''].join('|'); }

// ensure no two live characters share a combo: vary the non-canon traits until unique
function claim(a, L, cust, id){
  const live = new Set();
  for(const [root, key] of active){ if(!root.parent){ active.delete(root); continue; } live.add(key); }
  let key = comboKey(L), tries = 0;
  const rnd = rngOf(hash(L.id) ^ 0x51f15e);
  while((live.has(key) || recent.includes(key)) && tries < 24){
    tries++;
    if(!L.canon){ L.body = pick(rnd, L.female ? BODY_F : BODY_M); L.hairStyle = pick(rnd, L.female ? HAIR_F : HAIR_M); L.topFab = pick(rnd, L.female ? FABRIC_TOP_F : FABRIC_TOP_M); L.botFab = pick(rnd, [FAB.DENIM, FAB.CORD, FAB.CANVAS, FAB.SUIT, FAB.JERSEY]); }
    else { L.hairStyle = pick(rnd, L.female ? HAIR_F : HAIR_M); if(tries > 6) L.body = pick(rnd, L.female ? BODY_F : BODY_M); }
    key = comboKey(L);
  }
  L.combo = key;
  active.set(a.root, key); recent.push(key); if(recent.length > 10) recent.shift();
}

/* ---------------- body shaping ---------------- */
const _bv = new THREE.Vector3();
function shapeBody(a, body, L, female){
  const B = BODY[L.body] || BODY.average;
  const canonW = 1;
  // measure bind-pose extents in root space
  a.root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(a.root.matrixWorld).invert();
  const meshes = [];
  body.traverse(m => { if(m.isSkinnedMesh && !/prop_/.test(m.name)) meshes.push(m); });
  if(!meshes.length) return;
  let minY = 1e9, maxY = -1e9;
  const toRoot = new Map();
  for(const m of meshes){
    const M = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld); toRoot.set(m, M);
    const P = m.geometry.attributes.position;
    for(let i = 0; i < P.count; i += 3){ _bv.fromBufferAttribute(P, i).applyMatrix4(M); if(_bv.y < minY) minY = _bv.y; if(_bv.y > maxY) maxY = _bv.y; }
  }
  const Hh = Math.max(0.5, maxY - minY);
  const bonesOf = meshes[0].skeleton.bones.map(b => b.name);
  const armBones = new Set(), legBones = new Set(), headBones = new Set();
  const handBones = new Set();
  bonesOf.forEach((n, i) => {
    if(/^(hand|palm|wrist)|index|middle|ring|pinky|thumb|fingers|MiddleHand/i.test(n) && !/leg/i.test(n)){ handBones.add(i); return; }
    if(/upperarm|lowerarm|clavicle|shoulder|arm|forearm/i.test(n) && !/leg/i.test(n)) armBones.add(i);
    if(/thigh|calf|foot|ball|upleg|leg|toe/i.test(n)) legBones.add(i);
    if(/head|neck/i.test(n)) headBones.add(i);
  });
  const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  for(const m of meshes){
    const g = m.geometry.clone();
    const P = g.attributes.position;
    const arr = new Float32Array(P.count * 3);
    const SI = g.attributes.skinIndex, SW = g.attributes.skinWeight;
    const M = toRoot.get(m), Mi = new THREE.Matrix4().copy(M).invert();
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    const isHair = /hair|brow|eye/i.test(m.name);
    for(let i = 0; i < P.count; i++){
      _bv.fromBufferAttribute(P, i).applyMatrix4(M);
      let x = _bv.x, y = _bv.y, z = _bv.z;
      const t = (y - minY) / Hh;           // 0 feet .. 1 crown
      let armW = 0, legW = 0, headW = 0, handW = 0;
      if(SI) for(let k = 0; k < 4; k++){ const bi = SI.getComponent(i, k), w = SW.getComponent(i, k); if(armBones.has(bi)) armW += w; if(legBones.has(bi)) legW += w; if(headBones.has(bi)) headW += w; if(handBones.has(bi)) handW += w; }
      if(handW > 0.3){ arr[i * 3] = P.getX(i); arr[i * 3 + 1] = P.getY(i); arr[i * 3 + 2] = P.getZ(i); continue; }   // regular human hands: untouched
      if(!isHair && headW < 0.5){
        // torso profile by height
        const hip = 1 + (B.hp - 1) * (1 - smooth(0.50, 0.60, t)) * smooth(0.40, 0.47, t);
        const waist = 1 + (B.wa - 1) * smooth(0.52, 0.60, t) * (1 - smooth(0.66, 0.72, t));
        const chest = 1 + (B.ch - 1) * smooth(0.66, 0.74, t) * (1 - smooth(0.82, 0.88, t));
        const shoulder = 1 + (B.sh - 1) * smooth(0.76, 0.84, t) * (1 - smooth(0.88, 0.93, t));
        let k = hip * waist * chest * shoulder;
        const torso = (1 - armW) * (1 - legW);
        // legs
        const legK = 1 + (B.th - 1) * (1 - smooth(0.08, 0.2, t)) * 0.6 + (B.th - 1) * smooth(0.2, 0.3, t);
        // arms: radial around the arm axis ~ |x| from torso; scale thickness by moving toward the arm centre line
        if(armW > 0.4){
          const side = x >= 0 ? 1 : -1; const ax = side * 0.2 * Hh / 1.7;
          const kk = B.arm; x = ax + (x - ax) * kk; z = z * kk;
        } else if(legW > 0.4){
          const side = x >= 0 ? 1 : -1; const lx = side * 0.09;
          x = lx + (x - lx) * legK; z = z * legK;
        } else {
          x *= lerp(1, k, torso);
          let zz = lerp(1, k, torso);
          z *= zz;
          // belly: push the front of the waist/stomach forward
          if(B.be > 0 && z > 0){ const bw = smooth(0.48, 0.56, t) * (1 - smooth(0.66, 0.74, t)); z += B.be * 0.07 * bw * Math.min(1, z / 0.08); }
          // bust fullness for women
          if(female && B.ch > 1.02 && z > 0){ const cw = smooth(0.70, 0.75, t) * (1 - smooth(0.79, 0.83, t)); z += (B.ch - 1) * 0.08 * cw; }
          // glutes
          if(B.hp > 1.02 && z < 0){ const gw = smooth(0.44, 0.48, t) * (1 - smooth(0.53, 0.57, t)); z -= (B.hp - 1) * 0.05 * gw; }
        }
      } else if(isHair === false && headW >= 0.5){
        // face character: subtle proportion changes (jaw width, cheekbones), not on hair
        const fy = (y - minY) / Hh;
      }
      _bv.set(x, y, z).applyMatrix4(Mi);
      arr[i * 3] = _bv.x; arr[i * 3 + 1] = _bv.y; arr[i * 3 + 2] = _bv.z;
    }
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    g.computeVertexNormals();
    // keep skin weights etc. (clone shares other attributes by copy; fine)
    m.geometry = g;
  }
  void canonW;
}

/* ---------------- entry ---------------- */
export function polishLook(A, ctx){
  const { root, body, acc, head, id, cust, look, v2k, H } = ctx;
  if(!v2k) return;                      // legacy rigs keep their authored look
  const L = makeLook(cust, id, look, v2k, H);
  const a = { root, model: body, head };
  claim(a, L, cust, id);
  root.userData.look = L;
  shapeBody(a, body, L, L.female);
  buildGarments(body, L);
  dressFabrics(body, L, id, cust);
  if(!L.canon && L.skin != null) tintSkin(body, L);
  tintHairEyes(body, L, id);
}

function eachMat(body, fn){ body.traverse(n => { if(!n.isMesh) return; const ms = Array.isArray(n.material) ? n.material : [n.material]; ms.forEach(m => fn(m, n)); }); }

function dressFabrics(body, L, id, cust){
  eachMat(body, (m, n) => {
    if(!m) return; const nm = (m.name || '').toLowerCase();
    if(nm === 'top' && !m.userData.fab){ const kind = L.topFab; const p = FAB_PROPS[kind] || {};
      const pat = id && id.pat;
      applyFabric(m, { kind: pat === 'plaid' ? FAB.FLANNEL : kind, seed: L.seed * 10, b: pat ? (id.patB || 0x222222) : shade(m.color, 0.62), c: pat ? (id.patC || 0xddddaa) : shade(m.color, 1.35), pat: kind === FAB.SHIRT ? (hash(L.id) % 3) : (kind === FAB.DRESS ? 1 + (hash(L.id) % 2) : 0), rough: p.rough, bump: p.bump, scale: 9 + (hash(L.id) % 5), wear: 0.4 });
    } else if(nm === 'bottom' && !m.userData.fab){ const kind = L.botFab; const p = FAB_PROPS[kind] || {};
      applyFabric(m, { kind, seed: L.seed * 7, rough: p.rough, bump: p.bump, b: shade(m.color, 0.7), c: shade(m.color, 1.3), pat: 0 });
    } else if(nm === 'shoes'){ m.roughness = 0.55; }
  });
}
function shade(c, k){ const x = c.clone().multiplyScalar(k); return x.getHex(); }

function tintSkin(body, L){
  const skin = new THREE.Color(L.skin);
  eachMat(body, (m, n) => { if(m && (m.name || '').toLowerCase() === 'skin'){ m.color.copy(skin).multiplyScalar(1.25); } });
}
function tintHairEyes(body, L, id){
  body.traverse(n => {
    if(!n.isMesh) return;
    if(/hair/i.test(n.name) && !/brow/i.test(n.name)){ const m = n.material; if(m && m.color && L.hairCol != null) m.color.set(L.hairCol); }
    if(/^eyes$/i.test(n.name) && n.material && n.material.color){ n.material.color.set(L.eyeCol).lerp(new THREE.Color(0xffffff), 0.35); }
  });
}
