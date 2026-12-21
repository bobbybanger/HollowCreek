
// WORLD DETAIL PASS (Dec 20, 2026): October 2005 rural Georgia Gas-N-Go lived-in detail for the store interior and the night exterior.
// Static decoration only: no colliders, interactables or gameplay objects.
// Budget: all new geometry is baked into ONE merged mesh per shared material, repeated props use InstancedMesh, and every
// label, sign, decal and product face comes from ONE shared procedural canvas atlas, so the pass costs < 12 draw calls per pass.
// Lighting is untouched: PR #29's dark night and lights-off interior are preserved.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const CELLS = {
  cig0:[0,0], cig1:[1,0], cig2:[2,0], cig3:[3,0], cig4:[4,0], cig5:[5,0], cig6:[6,0], cig7:[7,0],
  scratch:[0,1], receipt:[1,1], schedule:[2,1], cork:[3,1], flyerLost:[4,1], flyerChurch:[5,1], flyerSale:[6,1], flyerWanted:[7,1],
  priceRail:[0,2], talker:[1,2], aisle:[2,2], openNeon:[3,2], id25:[4,2], gaLottery:[5,2], promo:[6,2], heightStrip:[7,2],
  welcome:[0,3], iceChest:[1,3], lcd:[2,3], newsBox:[3,3], caution:[4,3], dirt:[5,3], frost:[6,3], coolerRack:[7,3],
  cup:[0,4], crack:[1,4], propane:[2,4], dumpster:[3,4], payphone:[4,4], lotterySign:[5,4], mat2:[6,4], parking:[7,4],
};
const N = 8;
function drawAtlas(low){
  const S = low ? 512 : 1024, C = S / N;
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d');
  g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, S, S);
  const cell = (name, fn) => { const [cx, cy] = CELLS[name]; g.save(); g.beginPath(); g.rect(cx * C, cy * C, C, C); g.clip(); g.translate(cx * C, cy * C); fn(C); g.restore(); };
  const txt = (s, x, y, px, col, font = 'Arial', align = 'center') => { g.fillStyle = col; g.font = 'bold ' + px + 'px ' + font; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); };
  const noise = (w, h, a, n = 300) => { for(let i = 0; i < n; i++){ const v = Math.random() < 0.5 ? 0 : 255; g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + a + ')'; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } };
  const cigCols = [['#c8202a', '#f4efe2', 'RED'], ['#1f4f9a', '#f4efe2', 'BLUE'], ['#e0b030', '#2b1e12', 'GOLD'], ['#2f7a45', '#f4efe2', 'MENTHOL'], ['#e8e4da', '#b0202a', 'LIGHT'], ['#3a2a22', '#d8b23a', 'FILTER'], ['#6a2a7a', '#f4efe2', 'SLIMS'], ['#d86a1f', '#fff4d8', 'KING']];
  cigCols.forEach(([bg, fg, nm], i) => cell('cig' + i, (C) => {
    g.fillStyle = bg; g.fillRect(0, 0, C, C);
    g.fillStyle = fg; g.fillRect(0, C * 0.12, C, C * 0.05);
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, 0, C * 0.12, C);
    txt(nm, C / 2, C * 0.42, C * 0.17, fg, 'Georgia');
    g.fillStyle = '#f2f2ee'; g.fillRect(C * 0.08, C * 0.72, C * 0.84, C * 0.2);
    txt('SURGEON GENERAL', C / 2, C * 0.79, C * 0.075, '#111'); txt('WARNING', C / 2, C * 0.87, C * 0.075, '#111');
  }));
  cell('scratch', (C) => { g.fillStyle = '#1b1b22'; g.fillRect(0, 0, C, C);
    const cols = ['#e8b830', '#d8402f', '#3a9a52', '#3a6ad8', '#c85aa8', '#e07a20'];
    for(let r = 0; r < 3; r++) for(let c = 0; c < 3; c++){ g.fillStyle = cols[(r * 3 + c) % cols.length]; g.fillRect(C * (0.06 + c * 0.31), C * (0.06 + r * 0.31), C * 0.27, C * 0.27);
      g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.arc(C * (0.195 + c * 0.31), C * (0.15 + r * 0.31), C * 0.05, 0, 7); g.fill();
      txt(['$1', '$5', '$2', '$10', '$3', '$20', '$1', '$5', '$2'][r * 3 + c], C * (0.195 + c * 0.31), C * (0.25 + r * 0.31), C * 0.07, '#1a1a1a'); } });
  cell('receipt', (C) => { g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, C, C); g.fillStyle = '#555'; for(let y = 0.1; y < 0.95; y += 0.07) g.fillRect(C * 0.15, C * y, C * (0.4 + Math.random() * 0.3), C * 0.02); });
  cell('schedule', (C) => { g.fillStyle = '#f6f3e8'; g.fillRect(0, 0, C, C); txt('SHIFT SCHEDULE', C / 2, C * 0.1, C * 0.09, '#222');
    g.strokeStyle = '#5577aa'; g.lineWidth = 1; for(let i = 1; i < 8; i++){ g.beginPath(); g.moveTo(0, C * i / 8); g.lineTo(C, C * i / 8); g.stroke(); g.beginPath(); g.moveTo(C * i / 8, C * 0.16); g.lineTo(C * i / 8, C); g.stroke(); }
    g.fillStyle = '#334'; for(let i = 0; i < 12; i++) g.fillRect(C * (0.15 + (i % 6) * 0.13), C * (0.25 + Math.floor(i / 6) * 0.25), C * 0.09, C * 0.03); });
  cell('cork', (C) => { g.fillStyle = '#b08452'; g.fillRect(0, 0, C, C); noise(C, C, 0.18, 900); });
  const flyer = (name, bg, fg, lines, font = 'Arial') => cell(name, (C) => { g.fillStyle = bg; g.fillRect(0, 0, C, C); g.strokeStyle = fg; g.lineWidth = C * 0.02; g.strokeRect(C * 0.04, C * 0.04, C * 0.92, C * 0.92);
    lines.forEach(([s, y, k]) => txt(s, C / 2, C * y, C * k, fg, font)); noise(C, C, 0.05, 80); });
  flyer('flyerLost', '#f3e7b8', '#2a2018', [['LOST DOG', 0.18, 0.15], ['brown hound', 0.45, 0.1], ['answers to', 0.58, 0.1], ['BISCUIT', 0.72, 0.12], ['555-0142', 0.88, 0.09]]);
  flyer('flyerChurch', '#e8eef4', '#243a5a', [['MT. ZION', 0.18, 0.15], ['HOMECOMING', 0.34, 0.11], ['SUNDAY OCT 23', 0.52, 0.1], ['dinner on', 0.68, 0.09], ['the grounds', 0.8, 0.09]], 'Georgia');
  flyer('flyerSale', '#f6d8d0', '#8a1a1e', [['YARD SALE', 0.2, 0.16], ['SAT 8 AM', 0.45, 0.12], ['HWY 9 &', 0.62, 0.1], ['CREEK RD', 0.75, 0.1]]);
  flyer('flyerWanted', '#efe3c8', '#2b1e12', [['HELP', 0.2, 0.2], ['WANTED', 0.4, 0.16], ['night shift', 0.62, 0.1], ['apply inside', 0.78, 0.09]]);
  cell('priceRail', (C) => { g.fillStyle = '#d8d2bc'; g.fillRect(0, 0, C, C); const P = ['$1.29', '2/$3', '99c', '$2.49', '$1.09', '3/$5', '$3.19', '79c'];
    for(let i = 0; i < 8; i++){ const x = C * i / 8; g.fillStyle = '#faf7ea'; g.fillRect(x + C * 0.006, C * 0.12, C * 0.11, C * 0.76); txt(P[i], x + C * 0.061, C * 0.5, C * 0.05, '#b0202a'); } });
  cell('talker', (C) => { g.fillStyle = '#f4d21f'; g.fillRect(0, 0, C, C); g.fillStyle = '#c8202a'; g.fillRect(0, 0, C, C * 0.3); txt('SALE', C / 2, C * 0.15, C * 0.2, '#fff'); txt('2 FOR', C / 2, C * 0.5, C * 0.18, '#8a1a1e'); txt('$3.00', C / 2, C * 0.76, C * 0.24, '#8a1a1e'); });
  cell('aisle', (C) => { g.fillStyle = '#1f3458'; g.fillRect(0, 0, C, C); g.fillStyle = '#c8372d'; g.fillRect(0, C * 0.8, C, C * 0.2); txt('CHIPS - SODA', C / 2, C * 0.35, C * 0.12, '#efe3c8', 'Georgia'); txt('SNACKS - OIL', C / 2, C * 0.6, C * 0.12, '#e8c23d', 'Georgia'); });
  cell('openNeon', (C) => { g.fillStyle = '#0a0a0c'; g.fillRect(0, 0, C, C); g.strokeStyle = '#3a3a40'; g.lineWidth = C * 0.06; g.strokeRect(C * 0.03, C * 0.03, C * 0.94, C * 0.94);
    g.shadowColor = '#ff3a2a'; g.shadowBlur = C * 0.12; txt('OPEN', C / 2, C * 0.52, C * 0.36, '#ff6a55', 'Georgia'); g.shadowBlur = 0; txt('OPEN', C / 2, C * 0.52, C * 0.36, '#ffd0c8', 'Georgia'); });
  cell('id25', (C) => { g.fillStyle = '#f4f0e4'; g.fillRect(0, 0, C, C); g.fillStyle = '#b0202a'; g.fillRect(0, 0, C, C * 0.12); g.fillRect(0, C * 0.88, C, C * 0.12); txt('WE ID', C / 2, C * 0.36, C * 0.2, '#1a1a1a'); txt('UNDER 25', C / 2, C * 0.64, C * 0.18, '#1a1a1a'); });
  cell('gaLottery', (C) => { g.fillStyle = '#0f5a3a'; g.fillRect(0, 0, C, C); g.fillStyle = '#e8c23d'; g.beginPath(); g.arc(C * 0.5, C * 0.38, C * 0.2, 0, 7); g.fill(); txt('GEORGIA', C / 2, C * 0.38, C * 0.09, '#0f5a3a', 'Georgia'); txt('LOTTERY', C / 2, C * 0.7, C * 0.16, '#f4efe2', 'Georgia'); txt('PLAY HERE', C / 2, C * 0.88, C * 0.09, '#e8c23d'); });
  cell('promo', (C) => { g.fillStyle = '#d8cdb0'; g.fillRect(0, 0, C, C); txt('FALL', C / 2, C * 0.25, C * 0.2, '#8a4a1a', 'Georgia'); txt('FOUNTAIN', C / 2, C * 0.5, C * 0.15, '#2f4a6a'); txt('DRINKS 79c', C / 2, C * 0.72, C * 0.14, '#8a1a1e'); noise(C, C, 0.08, 200); });
  cell('heightStrip', (C) => { g.fillStyle = '#f2efe4'; g.fillRect(0, 0, C, C); for(let i = 0; i <= 12; i++){ const y = C * (1 - i / 12); const ft = 4 + Math.floor(i / 2), inch = (i % 2) * 6;
      g.fillStyle = '#111'; g.fillRect(0, y, C * (i % 2 ? 0.25 : 0.45), Math.max(1, C * 0.012)); if(i % 2 === 0 && i < 12) txt(ft + "'" + inch + '"', C * 0.72, Math.max(C * 0.04, y - C * 0.04), C * 0.07, '#111'); } });
  cell('welcome', (C) => { g.fillStyle = '#2a2724'; g.fillRect(0, 0, C, C); noise(C, C, 0.12, 1200); g.strokeStyle = '#5a1418'; g.lineWidth = C * 0.05; g.strokeRect(C * 0.06, C * 0.06, C * 0.88, C * 0.88); txt('WELCOME', C / 2, C * 0.5, C * 0.16, '#7a6a55', 'Georgia'); });
  cell('iceChest', (C) => { g.fillStyle = '#e9eef2'; g.fillRect(0, 0, C, C); g.fillStyle = '#1f5f9a'; g.fillRect(0, 0, C, C * 0.18); g.fillRect(0, C * 0.82, C, C * 0.18); txt('ICE', C / 2, C * 0.5, C * 0.42, '#1f5f9a', 'Georgia'); noise(C, C, 0.08, 200); });
  cell('lcd', (C) => { g.fillStyle = '#0c1410'; g.fillRect(0, 0, C, C); g.fillStyle = '#1a2a20'; for(let i = 0; i < 3; i++) g.fillRect(C * 0.06, C * (0.08 + i * 0.3), C * 0.88, C * 0.24);
    txt('12.482 GAL', C * 0.9, C * 0.2, C * 0.13, '#7fe0a0', 'Courier New', 'right'); txt('$ 27.83', C * 0.9, C * 0.5, C * 0.15, '#7fe0a0', 'Courier New', 'right'); txt('$2.22 9/10', C * 0.9, C * 0.8, C * 0.12, '#7fe0a0', 'Courier New', 'right'); });
  cell('newsBox', (C) => { g.fillStyle = '#b3262a'; g.fillRect(0, 0, C, C); g.fillStyle = '#f4efe2'; g.fillRect(C * 0.1, C * 0.3, C * 0.8, C * 0.6); txt('HOLLOW CREEK', C / 2, C * 0.16, C * 0.12, '#f4efe2', 'Georgia'); txt('GAZETTE', C / 2, C * 0.4, C * 0.14, '#222', 'Georgia'); g.fillStyle = '#888'; for(let y = 0.52; y < 0.86; y += 0.06) g.fillRect(C * 0.16, C * y, C * 0.68, C * 0.02); });
  cell('caution', (C) => { for(let i = -2; i < 8; i++){ g.fillStyle = i % 2 ? '#1a1a1a' : '#e0b830'; g.save(); g.translate(C * i / 5, 0); g.transform(1, 0, -0.6, 1, 0, 0); g.fillRect(0, 0, C / 5, C); g.restore(); } });
  cell('dirt', (C) => { g.clearRect(0, 0, C, C); const gr = g.createRadialGradient(C / 2, C / 2, 0, C / 2, C / 2, C / 2); gr.addColorStop(0, 'rgba(40,32,24,0.75)'); gr.addColorStop(0.6, 'rgba(45,36,26,0.35)'); gr.addColorStop(1, 'rgba(45,36,26,0)'); g.fillStyle = gr; g.fillRect(0, 0, C, C); });
  cell('frost', (C) => { g.clearRect(0, 0, C, C); const edge = g.createLinearGradient(0, 0, 0, C); edge.addColorStop(0, 'rgba(225,240,250,0.55)'); edge.addColorStop(0.18, 'rgba(225,240,250,0.08)'); edge.addColorStop(0.85, 'rgba(225,240,250,0.05)'); edge.addColorStop(1, 'rgba(225,240,250,0.5)'); g.fillStyle = edge; g.fillRect(0, 0, C, C);
    for(let i = 0; i < 160; i++){ g.fillStyle = 'rgba(235,245,255,' + (0.1 + Math.random() * 0.3) + ')'; g.beginPath(); g.arc(Math.random() * C, Math.random() * C, 0.5 + Math.random() * 1.8, 0, 7); g.fill(); } });
  cell('coolerRack', (C) => { g.fillStyle = '#dfe6ea'; g.fillRect(0, 0, C, C); });
  cell('cup', (C) => { g.fillStyle = '#f2efe6'; g.fillRect(0, 0, C, C); });
  cell('crack', (C) => { g.clearRect(0, 0, C, C); g.strokeStyle = 'rgba(8,8,8,0.8)'; g.lineWidth = Math.max(1, C * 0.015); let x = C * 0.1, y = C * 0.5; g.beginPath(); g.moveTo(x, y);
    for(let i = 0; i < 9; i++){ x += C * 0.09; y += (Math.random() - 0.5) * C * 0.25; g.lineTo(x, y); if(i === 4){ g.lineTo(x + C * 0.08, y - C * 0.2); g.moveTo(x, y); } } g.stroke(); });
  cell('propane', (C) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, C, C); g.strokeStyle = '#9a9a92'; g.lineWidth = 1; for(let i = -8; i < 16; i++){ g.beginPath(); g.moveTo(C * i / 8, 0); g.lineTo(C * i / 8 + C, C); g.stroke(); g.beginPath(); g.moveTo(C * i / 8, 0); g.lineTo(C * i / 8 - C, C); g.stroke(); }
    g.fillStyle = '#e8e4d8'; g.fillRect(C * 0.15, C * 0.38, C * 0.7, C * 0.24); txt('PROPANE', C / 2, C * 0.5, C * 0.15, '#1f3c6a'); });
  cell('dumpster', (C) => { g.fillStyle = '#2f4a3a'; g.fillRect(0, 0, C, C); noise(C, C, 0.12, 500); txt('NO', C / 2, C * 0.35, C * 0.16, '#d8d0b8'); txt('DUMPING', C / 2, C * 0.6, C * 0.16, '#d8d0b8'); });
  cell('payphone', (C) => { g.fillStyle = '#b8bcc0'; g.fillRect(0, 0, C, C); g.fillStyle = '#2a2d30'; g.fillRect(C * 0.1, C * 0.08, C * 0.8, C * 0.3); for(let r = 0; r < 4; r++) for(let c = 0; c < 3; c++){ g.fillStyle = '#3a3d40'; g.fillRect(C * (0.3 + c * 0.14), C * (0.45 + r * 0.12), C * 0.1, C * 0.08); } });
  cell('lotterySign', (C) => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, C, C); txt('LOTTO', C / 2, C * 0.3, C * 0.2, '#0f5a3a', 'Georgia'); txt('JACKPOT', C / 2, C * 0.55, C * 0.13, '#b0202a'); txt('$4 MILLION', C / 2, C * 0.78, C * 0.15, '#1a1a1a'); });
  cell('mat2', (C) => { g.fillStyle = '#26221e'; g.fillRect(0, 0, C, C); noise(C, C, 0.1, 900); });
  cell('parking', (C) => { g.fillStyle = '#d8d2c2'; g.fillRect(0, 0, C, C); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = low ? 1 : 4; return t;
}

const _c = new THREE.Color(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
function M(x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0){ _e.set(rx, ry, rz, 'YXZ'); _q.setFromEuler(_e); return new THREE.Matrix4().compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz)); }

class Build {
  constructor(){ this.buckets = new Map(); this.inst = []; }
  put(bucket, geo, mtx, color){
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for(const k of Object.keys(g.attributes)) if(k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k);
    if(!g.attributes.normal) g.computeVertexNormals();
    if(!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(mtx);
    if(bucket === 'vc' || bucket === 'metal'){ const n = g.attributes.position.count, a = new Float32Array(n * 3); _c.set(color ?? 0xffffff); for(let i = 0; i < n; i++){ a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    else g.deleteAttribute('color');
    let arr = this.buckets.get(bucket); if(!arr) this.buckets.set(bucket, arr = []); arr.push(g);
  }
  box(bucket, w, h, d, x, y, z, color, ry = 0, rx = 0, rz = 0){ const g = new THREE.BoxGeometry(w, h, d); this.put(bucket, g, M(x, y, z, ry, 1, 1, 1, rx, rz), color); g.dispose(); }
  cyl(bucket, rt, rb, h, x, y, z, color, seg = 10, rx = 0, rz = 0){ const g = new THREE.CylinderGeometry(rt, rb, h, seg); this.put(bucket, g, M(x, y, z, 0, 1, 1, 1, rx, rz), color); g.dispose(); }
  decal(name, w, h, x, y, z, face = '+z', bucket = 'atlas', roll = 0){
    const g = new THREE.PlaneGeometry(w, h); const [cx, cy] = CELLS[name]; const uv = g.attributes.uv; const pad = 0.004;
    for(let i = 0; i < uv.count; i++) uv.setXY(i, (cx + pad + uv.getX(i) * (1 - 2 * pad)) / N, 1 - (cy + 1 - pad - uv.getY(i) * (1 - 2 * pad)) / N);
    const ry = face === '+x' ? Math.PI / 2 : face === '-x' ? -Math.PI / 2 : face === '-z' ? Math.PI : 0;
    const rx = face === '+y' ? -Math.PI / 2 : face === '-y' ? Math.PI / 2 : 0;
    this.put(bucket, g, M(x, y, z, ry, 1, 1, 1, rx, roll)); g.dispose();
  }
  instances(geo, list, bucket = 'leaf'){ this.inst.push({ geo, list, bucket }); }
}

export function buildWorldDetail(world){
  if(!world || world._detailBuilt) return null; world._detailBuilt = true;
  const S = world.scene, Q = world.Q || {}, low = Q.name === 'Low' || Q.models === 'lo';
  const atlas = drawAtlas(low);
  const B = new Build();
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const mats = {
    vc: std({ vertexColors: true, roughness: 0.7, metalness: 0.05 }),
    atlas: std({ map: atlas, roughness: 0.65, metalness: 0 }),
    metal: std({ vertexColors: true, roughness: 0.4, metalness: 0.7 }),
    decalA: std({ map: atlas, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    glass: std({ color: 0xdfeaf0, transparent: true, opacity: 0.22, roughness: 0.08, metalness: 0, depthWrite: false }),
  };

  /* ======================= STORE INTERIOR ======================= */
  // overhead cigarette / tobacco rack mounted above the back cabinet behind the counter (cabinet front face z = -2.80)
  B.box('vc', 3.3, 0.9, 0.04, -6.75, 2.56, -2.79, 0x3a2414);
  [2.18, 2.46, 2.74, 3.0].forEach(y => B.box('metal', 3.3, 0.02, 0.2, -6.75, y - 0.02, -2.68, 0x9a9488));
  [-8.4, -5.1].forEach(x => B.box('metal', 0.03, 0.92, 0.2, x, 2.56, -2.68, 0x6a665e));
  { const body = [0xc8202a, 0x1f4f9a, 0xe0b030, 0x2f7a45, 0xe8e4da, 0x3a2a22, 0x6a2a7a, 0xd86a1f];
    for(let r = 0; r < 3; r++){ const y = [2.18, 2.46, 2.74][r]; let x = -8.34; let k = r * 3;
      while(x < -5.2){ const w = 0.11 + (k % 3) * 0.01; B.box('vc', w, 0.24, 0.1, x + w / 2, y + 0.12, -2.69, body[k % 8]);
        B.decal('cig' + (k % 8), w, 0.24, x + w / 2, y + 0.12, -2.638, '+z'); x += w + 0.012; k++; } } }
  for(let i = 0; i < 9; i++) B.cyl('vc', 0.06, 0.06, 0.05, -8.2 + i * 0.36, 3.005, -2.69, [0x6a2a1a, 0x2a3a5a, 0x8a6a2a][i % 3], 10);
  // acrylic lottery scratch-off display on the counter
  B.box('glass', 0.5, 0.03, 0.34, -4.45, 1.015, -0.05);
  for(let r = 0; r < 3; r++) B.decal('scratch', 0.46, 0.1, -4.45, 1.031, -0.16 + r * 0.105, '+y');
  B.box('glass', 0.5, 0.16, 0.015, -4.45, 1.1, -0.215);
  // impulse trays: candy / gum / lighters by the register
  [[-3.75, 0], [-4.1, 1]].forEach(([x, i]) => { B.box('vc', 0.3, 0.04, 0.2, x, 1.02, 0.2, 0x222226);
    for(let k = 0; k < 4; k++) B.box('vc', 0.06, 0.07, 0.018, x - 0.1 + k * 0.066, 1.075, 0.2, i ? [0x3fae5a, 0xe0b030, 0xd84a3a, 0x3a6ad8][k] : [0x9a1f24, 0xd8a020, 0x2a6a3a, 0xc84a2a][k], 0, -0.2); });
  // receipt printer with paper roll beside the register
  B.box('vc', 0.16, 0.13, 0.2, -2.98, 1.065, -0.2, 0x2a2a2c); B.cyl('vc', 0.04, 0.04, 0.08, -2.98, 1.16, -0.22, 0xf2efe6, 12, 0, Math.PI / 2);
  B.decal('receipt', 0.07, 0.09, -2.98, 1.2, -0.12, '+z', 'atlas', -0.15);
  // employee clipboard / shift schedule on the back counter
  B.box('vc', 0.24, 0.008, 0.32, -6.2, 1.004, -0.3, 0x6a4a2a); B.decal('schedule', 0.21, 0.28, -6.2, 1.009, -0.29, '+y');
  B.box('metal', 0.08, 0.012, 0.03, -6.2, 1.012, -0.44, 0xb0b0a8);
  // coffee thermos
  B.cyl('vc', 0.055, 0.06, 0.26, -7.35, 1.13, -0.28, 0x2f4a3a, 12); B.cyl('vc', 0.045, 0.055, 0.04, -7.35, 1.28, -0.28, 0x1a1a1a, 12);
  // cork bulletin board with local flyers on the west wall (x = -9.4)
  B.box('vc', 0.03, 0.78, 1.2, -9.37, 1.75, -4.6, 0x5a3a1e);
  B.decal('cork', 1.12, 0.7, -9.353, 1.75, -4.6, '+x');
  [['flyerLost', -4.95, 1.9, 0.05], ['flyerChurch', -4.58, 1.66, -0.04], ['flyerSale', -4.25, 1.9, 0.03], ['flyerWanted', -4.9, 1.56, -0.06]].forEach(([n, z, y, r]) => B.decal(n, 0.26, 0.34, -9.35, y, z, '+x', 'atlas', r));
  // corner security mirror (convex) high in the north-east corner above the coolers
  { const g = new THREE.SphereGeometry(0.32, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.6); B.put('metal', g, M(9.9, 2.75, 2.45, 0, 1, 1, 1, Math.PI * 0.78, 0.6), 0xb8c4c8); g.dispose();
    const rr = new THREE.TorusGeometry(0.32, 0.018, 6, 20); B.put('vc', rr, M(9.9, 2.75, 2.45, 0, 1, 1, 1, Math.PI * 0.78 + Math.PI / 2, 0.6), 0x1a1a1a); rr.dispose(); }

  // aisles: price-tag rails with tiny price stickers, promo shelf talkers, hanging aisle signs
  const gond = [[1.24, 2.04], [3.28, 4.08], [5.32, 6.12], [7.36, 8.16]];
  gond.forEach(([x0, x1], gi) => {
    [0.15, 0.55, 0.95, 1.35].forEach(y => {
      B.decal('priceRail', 5.7, 0.034, x0 - 0.007, y + 0.042, -1.825, '-x');
      B.decal('priceRail', 5.7, 0.034, x1 + 0.007, y + 0.042, -1.825, '+x');
    });
    const xc = (x0 + x1) / 2;
    B.decal('talker', 0.1, 0.12, x0 - 0.012, 0.9, -3.6 + gi * 0.9, '-x'); B.decal('talker', 0.1, 0.12, x1 + 0.012, 1.3, -0.4 - gi * 0.7, '+x');
    B.decal('aisle', 0.62, 0.22, xc, 2.12, 1.1, '+z'); B.decal('aisle', 0.62, 0.22, xc, 2.12, 1.096, '-z');
  });
  // dense 2005 stock filler: instanced tinted boxes filling the sparse gondola faces (decorative, not inventory)
  { const bx = new THREE.BoxGeometry(1, 1, 1); bx.translate(0, 0.5, 0);
    const list = [];
    const kinds = [ [0.17, 0.24, 0.08, 0xd8a23a], [0.15, 0.2, 0.07, 0xc8372d], [0.12, 0.18, 0.06, 0x2f6b9a], [0.2, 0.26, 0.1, 0xe0b030], [0.1, 0.14, 0.08, 0x3a7a45], [0.22, 0.16, 0.12, 0xd86a1f] ];
    let sd2 = 777; const rr = () => { sd2 = (sd2 * 1664525 + 1013904223) >>> 0; return sd2 / 4294967296; };
    const fill = (fixed, dir, a0, a1, boards, depth) => {
      boards.forEach((by, bi) => { let a = a0 + 0.03; let k = bi;
        while(a < a1 - 0.12){ const kd = kinds[k % kinds.length]; const w = kd[0] * (0.85 + rr() * 0.3);
          const gap = rr() < 0.22 ? 0.05 + rr() * 0.08 : 0.006;
          const h = kd[1], d = Math.min(kd[2], depth * 0.6);
          const x = fixed + dir * (d / 2 + 0.03);
          list.push({ m: M(x, by + 0.026, a + w / 2, 0, d, h, w), c: kd[3] });
          a += w + gap; k++; } });
    };
    gond.forEach(([x0, x1]) => { fill(x0, 1, -4.7, 1.05, [0.15, 0.55, 0.95], 0.36); fill(x1, -1, -4.7, 1.05, [0.15, 0.55, 0.95], 0.36); });
    B.instances(bx, list, 'stock');
  }
  [0.15, 0.55, 0.95, 1.35].forEach(y => { B.decal('priceRail', 4.2, 0.034, 2.4, y + 0.042, -5.843, '+z'); B.decal('priceRail', 1.7, 0.034, 7.25, y + 0.042, -5.843, '+z'); });

  // coolers: wire racks + edge frost on the back glass coolers (3-door at x -2.2, 2-door at x -7.8)
  [[-3.3, -1.1], [-8.5, -7.1]].forEach(([a, b]) => { const c = (a + b) / 2, w = b - a;
    [0.5, 0.95, 1.4].forEach(y => { for(let k = 0; k < 5; k++) B.box('metal', w - 0.08, 0.006, 0.006, c, y, -5.78 + k * 0.07, 0xc8d0d4); });
    B.decal('frost', w - 0.1, 1.7, c, 1.1, -5.43, '+z', 'decalA'); });
  for(let i = 0; i < 4; i++) B.decal('frost', 1.5, 1.8, 9.035, 1.08, -5.7 + (6.8 / 4) * (i + 0.5), '-x', 'decalA');
  // ice cream chest freezer near the front windows
  B.box('vc', 1.2, 0.85, 0.66, 0.3, 0.425, 2.45, 0xe8e4da); B.box('vc', 1.22, 0.06, 0.68, 0.3, 0.88, 2.45, 0x2f5f8a);
  B.box('glass', 1.1, 0.01, 0.56, 0.3, 0.915, 2.45);
  B.decal('promo', 0.8, 0.3, 0.3, 0.5, 2.115, '-z');
  // fountain / coffee station extras: cup dispenser, lid stacks, napkin dispenser, creamer caddy
  B.box('metal', 0.34, 0.6, 0.16, -0.0, 1.26, 0.36, 0x9a9a92);
  for(let k = 0; k < 3; k++) B.cyl('vc', 0.045, 0.045, 0.34, -0.1 + k * 0.1, 1.25, 0.45, 0xf2efe6, 10);
  B.box('vc', 0.26, 0.42, 0.2, -1.95, 1.17, 0.8, 0x3a3a3c);
  [0, 1].forEach(i => B.cyl('vc', 0.05, 0.05, 0.12 + i * 0.04, -1.78 + i * 0.16, 1.02 + (0.12 + i * 0.04) / 2, 0.86, 0xf4f1e8, 12));
  B.box('metal', 0.16, 0.14, 0.12, -0.45, 1.03, 0.9, 0xb8b8b0);
  B.box('vc', 0.3, 0.05, 0.2, -0.78, 0.985, 0.88, 0x2a2420);
  [[-0.87, 0xf2efe6], [-0.78, 0xe8c8d8], [-0.69, 0xf4e7a0]].forEach(([x, col]) => B.cyl('vc', 0.035, 0.035, 0.08, x, 1.05, 0.88, col, 8));

  // architectural realism & wear
  [[-2.6, -2.2], [5.6, -2.0], [0.6, 1.2]].forEach(([x, z]) => { B.box('metal', 0.6, 0.02, 0.6, x, 3.075, z, 0xc8c4b8);
    for(let k = 0; k < 5; k++) B.box('vc', 0.5, 0.006, 0.03, x, 3.062, z - 0.2 + k * 0.1, 0x6a665e); });
  B.cyl('metal', 0.035, 0.035, 18, 0.5, 2.98, -5.9, 0x7a766c, 8, 0, Math.PI / 2);
  // window decals on the inside of the front glass (glass at z = 3.0; inside face ~2.9)
  B.box('vc', 0.5, 0.3, 0.02, -8.2, 1.85, 2.905, 0x0a0a0c);
  B.decal('openNeon', 0.46, 0.26, -8.2, 1.85, 2.893, '-z');
  B.decal('id25', 0.24, 0.3, 5.35, 1.7, 2.895, '-z');
  B.decal('gaLottery', 0.26, 0.26, 3.95, 1.7, 2.895, '-z');
  B.decal('promo', 0.36, 0.46, -6.1, 1.6, 2.895, '-z');
  B.decal('lotterySign', 0.3, 0.3, 2.5, 1.7, 2.895, '-z');
  B.decal('heightStrip', 0.07, 1.3, 3.93, 1.45, 2.895, '-z');
  // entrance welcome mat + tracked-in dirt
  B.decal('welcome', 1.3, 0.8, 4.6, 0.006, 2.35, '+y', 'decalA');
  B.decal('dirt', 1.8, 1.4, 4.6, 0.004, 1.7, '+y', 'decalA');
  B.decal('dirt', 1.2, 2.6, -5.2, 0.004, 0.9, '+y', 'decalA');

  /* ======================= EXTERIOR ======================= */
  [-7, 0, 7].forEach(x => [9.55, 14.85].forEach(z => { B.cyl('vc', 0.08, 0.085, 0.95, x, 0.16 + 0.475, z, 0xd8b020, 10); B.cyl('vc', 0.082, 0.082, 0.06, x, 1.0, z, 0x1a1a1a, 10); }));
  [-7, 0, 7].forEach(x => { B.cyl('vc', 0.26, 0.23, 0.85, x, 0.16 + 0.425, 13.75, 0x2e3438, 12); B.cyl('vc', 0.28, 0.28, 0.04, x, 1.03, 13.75, 0x1a1c1e, 12); });
  // canopy soffit light frames
  [[-7, 9.6], [-7, 14.8], [0, 9.6], [0, 14.8], [7, 9.6], [7, 14.8], [-3.5, 12.2], [3.5, 12.2]].forEach(([x, z]) => {
    B.box('metal', 1.34, 0.04, 0.05, x, 4.33, z - 0.28, 0x8a8680); B.box('metal', 1.34, 0.04, 0.05, x, 4.33, z + 0.28, 0x8a8680);
    B.box('metal', 0.05, 0.04, 0.6, x - 0.65, 4.33, z, 0x8a8680); B.box('metal', 0.05, 0.04, 0.6, x + 0.65, 4.33, z, 0x8a8680); });
  // storefront: outdoor ICE merchandiser, newspaper boxes, propane cage
  B.box('vc', 1.5, 1.25, 0.8, -8.3, 0.625, 3.75, 0xdfe6ea); B.box('vc', 1.54, 0.08, 0.84, -8.3, 1.28, 3.75, 0x1f5f9a);
  B.decal('iceChest', 1.1, 0.9, -8.3, 0.66, 4.155, '+z');
  [-6.9, -6.35].forEach((x, i) => { B.box('vc', 0.45, 0.8, 0.42, x, 0.4, 3.6, i ? 0x1f4f7a : 0xb3262a); B.decal('newsBox', 0.38, 0.5, x, 0.62, 3.815, '+z'); });
  B.box('metal', 1.1, 1.5, 0.7, 9.6, 0.75, 3.75, 0x8a8a82);
  B.decal('propane', 1.04, 1.4, 9.6, 0.75, 4.105, '+z', 'decalA');
  for(let k = 0; k < 3; k++) B.cyl('vc', 0.15, 0.15, 0.6, 9.25 + k * 0.34, 0.32, 3.75, 0xd8d4c8, 10);
  // weathered wall payphone on the east exterior wall (x ~ 10.75)
  B.box('vc', 0.2, 0.62, 0.3, 10.86, 1.4, 1.6, 0x8a8e92); B.decal('payphone', 0.24, 0.52, 10.965, 1.4, 1.6, '+x');
  B.box('vc', 0.08, 0.24, 0.1, 10.99, 1.42, 1.42, 0x1a1a1a);
  // dumpster sign + side bags
  B.decal('dumpster', 1.2, 0.7, -8.0, 0.66, -12.59, '+z');
  B.box('vc', 0.5, 0.4, 0.4, -6.7, 0.2, -13.4, 0x1c1e1a); B.box('vc', 0.4, 0.35, 0.45, -9.2, 0.18, -13.0, 0x22241f);
  // utility pole with transformer beside the lot + sagged service drop
  { const px = -17.5, pz = 18.5;
    B.cyl('vc', 0.14, 0.18, 9.5, px, 4.75, pz, 0x2e241a, 8);
    B.box('vc', 2.0, 0.12, 0.12, px, 8.9, pz, 0x2e241a); B.box('vc', 1.6, 0.1, 0.1, px, 8.3, pz, 0x2e241a);
    B.cyl('metal', 0.26, 0.26, 0.75, px + 0.32, 7.6, pz, 0x5a5e60, 12);
    for(let k = 0; k < 3; k++) B.cyl('vc', 0.04, 0.05, 0.18, px - 0.8 + k * 0.8, 9.05, pz, 0x3a4a4a, 6);
    const runs = [[[px, 8.9, pz], [-10.2, 4.9, 16.0]], [[px, 8.8, pz], [-9.7, 3.6, 3.2]]];
    runs.forEach(([a, b]) => { for(let k = 0; k < 14; k++){ const t0 = k / 14, t1 = (k + 1) / 14;
      const f = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.9, a[2] + (b[2] - a[2]) * t];
      const p0 = f(t0), p1 = f(t1); const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2], len = Math.hypot(dx, dy, dz);
      const g = new THREE.CylinderGeometry(0.012, 0.012, len, 4); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len)));
      g.translate((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2); B.put('vc', g, new THREE.Matrix4(), 0x0a0a0a); g.dispose(); } });
  }
  [[-12.5, 9.5, 0.4], [-4, 19, 1.2], [3.5, 5.2, 2.2], [13, 11, 0.2], [-2, 20.5, 1.7], [6, 17.5, 2.8], [-14, 16, 0.9]].forEach(([x, z, r]) => B.decal('crack', 1.8, 1.0, x, 0.011, z, '+y', 'decalA', r));
  // wooden fence posts + rails along the west edge
  for(let i = 0; i < 9; i++) B.box('vc', 0.12, 1.2, 0.12, -22.5, 0.6, -6 + i * 3.0, 0x3a2e22);
  for(let r = 0; r < 2; r++) B.box('vc', 0.04, 0.1, 24.2, -22.44, 0.45 + r * 0.45, 6, 0x3a2e22);
  [7.75, 10.95, 14.15].forEach(z => { B.decal('caution', 0.2, 1.5, -15.2, 0.122, z, '+y', 'atlas', Math.PI / 2); B.decal('caution', 0.2, 1.5, 15.7, 0.122, z, '+y', 'atlas', Math.PI / 2); });

  // instanced weeds / grass tufts and layered pine + oak treeline
  let sd = 99; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  { const tuft = new THREE.ConeGeometry(0.16, 0.42, 4, 1, true); tuft.translate(0, 0.21, 0);
    const list = [], spots = [];
    for(let i = 0; i < (low ? 70 : 130); i++){ const side = rnd() < 0.5 ? -1 : 1; spots.push([side * (17 + rnd() * 8), 2 + rnd() * 20]); }
    for(let i = 0; i < (low ? 40 : 80); i++) spots.push([-24 + rnd() * 48, -12.5 - rnd() * 4]);
    for(let i = 0; i < (low ? 30 : 60); i++) spots.push([-26 + rnd() * 52, 22.3 + rnd() * 1.2]);
    spots.forEach(([x, z]) => { for(let k = 0; k < 3; k++) list.push({ m: M(x + (rnd() - 0.5) * 0.3, 0, z + (rnd() - 0.5) * 0.3, rnd() * 3, 0.7 + rnd() * 0.8, 0.6 + rnd() * 0.9, 0.7 + rnd() * 0.8), c: [0x2a3318, 0x33381c, 0x242c16][k] }); });
    B.instances(tuft, list); }
  { const pine = new THREE.ConeGeometry(1.9, 7.5, 7); pine.translate(0, 4.6, 0);
    const oak = new THREE.IcosahedronGeometry(2.6, 1); oak.scale(1.15, 0.85, 1.1); oak.translate(0, 5.2, 0);
    const trunk = new THREE.CylinderGeometry(0.18, 0.28, 2.2, 5); trunk.translate(0, 1.1, 0);
    const P = [], O = [], T = [];
    const n = low ? 60 : 100;
    for(let i = 0; i < n; i++){
      const a = rnd() * Math.PI * 2, r = 30 + rnd() * 22; const x = Math.cos(a) * r * 1.35; let z = -8 + Math.sin(a) * r * 0.75;
      if(z > 20 && z < 33) z = 34 + rnd() * 12;
      if(z > -17 && z < 23 && Math.abs(x) < 27) continue;
      const s = 0.75 + rnd() * 0.7, ry = rnd() * 6;
      if(i % 3 === 2) O.push({ m: M(x, 0, z, ry, s, s * (0.9 + rnd() * 0.3), s), c: 0x0a0f09 });
      else { P.push({ m: M(x, 0, z, ry, s, s * (0.9 + rnd() * 0.4), s), c: i % 2 ? 0x070b06 : 0x090d07 }); P.push({ m: M(x, 3.0 * s, z, ry + 1, s * 0.75, s * 0.8, s * 0.75), c: 0x080c07 }); }
      T.push({ m: M(x, 0, z, ry, s, s, s), c: 0x0b0806 });
    }
    B.instances(pine, P); B.instances(oak, O); B.instances(trunk, T); }

  // moths / insects around the canopy lights (one Points draw)
  let moths = null;
  { const per = low ? 10 : 18, anchors = [[-7, 14.8], [0, 9.6], [7, 14.8], [3.5, 12.2]];
    const n = per * anchors.length, pos = new Float32Array(n * 3), seed = new Float32Array(n * 3);
    for(let i = 0; i < n; i++){ const a = anchors[Math.floor(i / per)]; pos.set([a[0], 4.1, a[1]], i * 3); seed.set([Math.random() * 6.28, 0.25 + Math.random() * 0.45, 1.5 + Math.random() * 3], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3));
    const mat = new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 aSeed; uniform float uTime; varying float vA; void main(){ vec3 p = position; float t = uTime * aSeed.z; p.x += cos(t + aSeed.x) * aSeed.y; p.z += sin(t * 1.3 + aSeed.x * 2.0) * aSeed.y; p.y += sin(t * 1.7 + aSeed.x) * 0.18; vA = 0.35 + 0.65 * step(0.5, fract(t * 0.37 + aSeed.x)); vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = 22.0 / max(1.0, -mv.z); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.1, length(d)); gl_FragColor = vec4(1.0, 0.86, 0.6, a * 0.55 * vA); }' });
    moths = new THREE.Points(geo, mat); moths.frustumCulled = false; moths.name = 'hc-moths';
  }

  const root = new THREE.Group(); root.name = 'hc-world-detail';
  let draws = 0;
  for(const [bucket, geos] of B.buckets){
    const merged = mergeGeometries(geos, false); geos.forEach(g => g.dispose()); if(!merged) continue;
    const mesh = new THREE.Mesh(merged, mats[bucket] || mats.vc); mesh.name = 'hc-detail-' + bucket;
    mesh.receiveShadow = true; mesh.castShadow = false; mesh.matrixAutoUpdate = false; mesh.updateMatrix();
    if(bucket === 'glass' || bucket === 'decalA') mesh.renderOrder = 2;
    root.add(mesh); draws++;
  }
  const leafMat = std({ color: 0xffffff, roughness: 1, metalness: 0 });
  const stockMat = std({ color: 0xffffff, roughness: 0.55, metalness: 0 });
  for(const { geo, list, bucket } of B.inst){
    if(!list.length) continue;
    const im = new THREE.InstancedMesh(geo, bucket === 'stock' ? stockMat : leafMat, list.length);
    list.forEach((it, i) => { im.setMatrixAt(i, it.m); im.setColorAt(i, _c.set(it.c ?? 0xffffff)); });
    im.instanceMatrix.needsUpdate = true; if(im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = false; im.receiveShadow = false; im.matrixAutoUpdate = false; im.updateMatrix(); im.computeBoundingSphere(); im.name = 'hc-detail-inst';
    root.add(im); draws++;
  }
  if(moths){ root.add(moths); draws++; }
  root.traverse(o => { o.layers.enable(1); o.layers.enable(2); o.layers.enable(5); });
  S.add(root);
  world.detail = { root, moths, draws, atlas };
  return world.detail;
}

export function tickWorldDetail(world, t){ const d = world && world.detail; if(d && d.moths) d.moths.material.uniforms.uTime.value = t; }

