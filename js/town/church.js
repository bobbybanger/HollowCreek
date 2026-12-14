// Act II M5: Mt. Zion A.M.E. on homecoming Sunday, October 30, 2005. One zone at x = 320 (CX): the gravel lot, the
// lawn with the covered-dish tables, the front steps, the vestibule and the full sanctuary (pews, pulpit, choir loft,
// tall frosted windows, the organ). Static geometry is one vertex-coloured merged mesh plus one canvas-atlas mesh; the
// choir and the congregation are one instanced draw each (choir.js). No lights are added.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Merge, plane, bakeCar } from './mainstreet.js';
import { buildChoir, buildCongregation } from './choir.js';

export const CX = 320;
const X = (x) => CX + x;
const R = (x, y, w, h) => [x / 1024, 1 - (y + h) / 1024, (x + w) / 1024, 1 - y / 1024];
const UV = { sign: R(0, 0, 1024, 256), window: R(0, 256, 256, 512), hymn: R(256, 256, 256, 256), banner: R(512, 256, 512, 128), program: R(256, 512, 256, 256), welcome: R(512, 384, 512, 128), fan: R(512, 512, 256, 256) };

function atlasTex(world){
  return world.canvasTex(1024, 1024, (g) => {
    // church sign on the lawn
    g.fillStyle = '#f2ede0'; g.fillRect(0, 0, 1024, 256); g.strokeStyle = '#2b1e12'; g.lineWidth = 12; g.strokeRect(6, 6, 1012, 244);
    g.fillStyle = '#2b1e12'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 72px Georgia, serif'; g.fillText('MT. ZION A.M.E. CHURCH', 512, 58);
    g.font = 'bold 30px Georgia, serif'; g.fillText('EST. 1867', 512, 104);
    g.font = 'italic 38px Georgia, serif'; g.fillText('Rev. Samuel Odom, Pastor', 512, 150);
    g.font = 'bold 42px "Courier New", monospace'; g.fillText('HOMECOMING SUNDAY · 11 AM', 512, 206);
    // tall frosted window: amber field, coloured border panes, arched head painted in
    const wx = 0, wy = 256, ww = 256, wh = 512;
    g.fillStyle = '#3a2a1a'; g.fillRect(wx, wy, ww, wh);
    const gr = g.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, '#f6e6b8'); gr.addColorStop(1, '#e2c27a');
    g.fillStyle = gr; g.beginPath(); g.moveTo(wx + 22, wy + wh - 16); g.lineTo(wx + 22, wy + 120); g.arc(wx + 128, wy + 120, 106, Math.PI, 0); g.lineTo(wx + 234, wy + wh - 16); g.closePath(); g.fill();
    const panes = ['#6a2a6a', '#2a4a8a', '#8a2a22', '#2a6a4a', '#b8862a'];
    for (let i = 0; i < 10; i++){ g.fillStyle = panes[i % 5]; g.globalAlpha = 0.75; g.fillRect(wx + 22, wy + 140 + i * 36, 22, 30); g.fillRect(wx + 212, wy + 140 + i * 36, 22, 30); }
    g.globalAlpha = 1; g.strokeStyle = '#3a2a1a'; g.lineWidth = 5;
    for (let i = 1; i < 6; i++){ g.beginPath(); g.moveTo(wx + 22, wy + 120 + i * 64); g.lineTo(wx + 234, wy + 120 + i * 64); g.stroke(); }
    g.beginPath(); g.moveTo(wx + 128, wy + 16); g.lineTo(wx + 128, wy + wh - 16); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(wx + 128, wy + 120, 60, 0, Math.PI * 2); g.fill();
    // hymn board
    g.fillStyle = '#3a2414'; g.fillRect(256, 256, 256, 256); g.fillStyle = '#efe6cf'; g.font = 'bold 30px Georgia, serif'; g.fillText('HYMNS', 384, 290);
    g.font = 'bold 52px Georgia, serif'; ['214', '87', '336'].forEach((n, i) => g.fillText(n, 384, 352 + i * 56));
    // banner over the choir
    g.fillStyle = '#5a1420'; g.fillRect(512, 256, 512, 128); g.fillStyle = '#e8c86a'; g.font = 'bold italic 54px Georgia, serif'; g.fillText('Welcome Home', 768, 322);
    // program cover
    g.fillStyle = '#f4efe2'; g.fillRect(256, 512, 256, 256); g.fillStyle = '#2b1e12'; g.font = 'bold 26px Georgia, serif'; g.fillText('MT. ZION A.M.E.', 384, 560);
    g.font = 'italic 24px Georgia, serif'; g.fillText('Homecoming', 384, 600); g.fillText('October 30, 2005', 384, 632);
    g.strokeStyle = '#2b1e12'; g.lineWidth = 3; g.beginPath(); g.moveTo(384, 660); g.lineTo(384, 730); g.moveTo(360, 682); g.lineTo(408, 682); g.stroke();
    // vestibule welcome card
    g.fillStyle = '#1f3c6a'; g.fillRect(512, 384, 512, 128); g.fillStyle = '#f4eedc'; g.font = 'bold 46px Georgia, serif'; g.fillText('HOMECOMING 2005', 768, 450);
    // funeral-home hand fan
    g.fillStyle = '#e8d8b0'; g.beginPath(); g.arc(640, 640, 110, 0, Math.PI * 2); g.fill(); g.fillStyle = '#2a4a6a'; g.font = 'bold 22px Georgia, serif'; g.fillText('PEACE IN', 640, 620); g.fillText('THE VALLEY', 640, 650);
  });
}

export function buildChurch(world, traffic, opt = {}){
  const g = new THREE.Group(); g.name = 'mtzion'; g.userData.act2Keep = true; g.visible = false;
  const cols = [];
  const M = new Merge();
  const box = (w, h, d, c, x, y, z, ry) => M.box(w, h, d, c, X(x), y, z, ry);
  const solid = (w, h, d, c, x, y, z) => { M.box(w, h, d, c, X(x), y, z); cols.push({ x0: X(x) - w / 2, x1: X(x) + w / 2, z0: z - d / 2, z1: z + d / 2 }); };
  const wall = (x0, x1, z0, z1) => cols.push({ x0: X(x0), x1: X(x1), z0, z1 });
  const cyl = (rt, rb, h, c, x, y, z, seg = 12) => M.add(new THREE.CylinderGeometry(rt, rb, h, seg), c, X(x), y, z);
  const WHITE = 0xf1eee6, LINE = 0xc9c4b8, ROOF = 0x3a3a3e, WOOD = 0x6a4428, PEW = 0x7a4a26, RED = 0x7a1e26, GOLD = 0xc8a050, TRIM = 0x2a3a4a;

  // ground: frosty grass, gravel lot, a walk to the steps
  M.add(new THREE.PlaneGeometry(40, 48), 0x56653e, X(0), -0.01, 6, 0, -Math.PI / 2);
  M.add(new THREE.PlaneGeometry(20, 11), 0x8a8478, X(-1), 0.0, -9.5, 0, -Math.PI / 2);
  M.add(new THREE.PlaneGeometry(2.4, 4), 0xa8a296, X(0), 0.004, -2.6, 0, -Math.PI / 2);
  // frost: pale streaks on the lawn edge
  for (let i = 0; i < 18; i++) M.add(new THREE.PlaneGeometry(1.6 + (i % 3), 0.5), 0xd8ded8, X(-15 + (i * 7.3) % 30), 0.003, -14 + (i * 5.1) % 40, 0, -Math.PI / 2);

  // building shell: x -6..6, z 0..22, walls 5 m. Front door gap x -1..1, vestibule partition at z 3 (gap x -1.1..1.1)
  const H = 5;
  solid(5.0, H, 0.25, WHITE, -3.5, H / 2, 0); solid(5.0, H, 0.25, WHITE, 3.5, H / 2, 0); box(2.0, H - 2.6, 0.25, WHITE, 0, 2.6 + (H - 2.6) / 2, 0);
  solid(0.25, H, 22, WHITE, -6, H / 2, 11); solid(0.25, H, 22, WHITE, 6, H / 2, 11); solid(12.25, H, 0.25, WHITE, 0, H / 2, 22);
  // clapboard lines outside (front + sides)
  for (let y = 0.25; y < H; y += 0.22){ box(12.3, 0.025, 0.02, LINE, 0, y, -0.14); box(0.02, 0.025, 22.2, LINE, -6.14, y, 11); box(0.02, 0.025, 22.2, LINE, 6.14, y, 11); }
  // inside: cream plaster above a dark wainscot
  box(11.7, 1.0, 0.02, WOOD, 0, 0.5, 21.86); box(0.02, 1.0, 21.6, WOOD, -5.86, 0.5, 11); box(0.02, 1.0, 21.6, WOOD, 5.86, 0.5, 11);
  box(11.7, 0.06, 0.04, 0x3a2414, 0, 1.02, 21.85); box(0.04, 0.06, 21.6, 0x3a2414, -5.85, 1.02, 11); box(0.04, 0.06, 21.6, 0x3a2414, 5.85, 1.02, 11);
  // floor: wood boards; carpet runner up the aisle
  M.add(new THREE.PlaneGeometry(11.7, 21.7), 0x8a6238, X(0), 0.005, 11, 0, -Math.PI / 2);
  M.add(new THREE.PlaneGeometry(1.6, 12.4), 0x7a1e26, X(0), 0.008, 9.4, 0, -Math.PI / 2);
  // ceiling + beams, gable roof outside
  box(12, 0.12, 22, 0xe8e2d2, 0, H + 0.05, 11);
  for (let z = 3.5; z < 22; z += 3) box(11.8, 0.22, 0.2, 0x5a3a20, 0, H - 0.12, z);
  const roofA = 0.46, rl = 6.9;
  // gable roof: two slabs tilted about their centres
  {
    const mk = (s) => { const geo = new THREE.BoxGeometry(rl, 0.18, 23); geo.rotateZ(s * roofA); geo.translate(X(-s * 3.2), H + 1.55, 11); return geo; };
    [mk(1), mk(-1)].forEach(geo => M.add(geo, ROOF, 0, 0, 0)); }
  // gable triangles front and back (white)
  [0, 22].forEach(z => { const tri = new THREE.BufferGeometry(); const v = new Float32Array([X(-6.1), H, z, X(6.1), H, z, X(0), H + 3.0, z]); tri.setAttribute('position', new THREE.BufferAttribute(v, 3)); tri.computeVertexNormals(); const t2 = tri.clone(); t2.index = null; const pos = t2.attributes.position.array; [pos[3], pos[4], pos[5], pos[6], pos[7], pos[8]] = [pos[6], pos[7], pos[8], pos[3], pos[4], pos[5]]; t2.computeVertexNormals(); M.add(tri, WHITE, 0, 0, z === 0 ? -0.13 : 0.13); M.add(t2, WHITE, 0, 0, z === 0 ? -0.13 : 0.13); });
  // steeple over the door: tower, louvred belfry, pyramid roof, cross
  box(2.8, 4.2, 2.8, WHITE, 0, H + 2.1, 1.6); box(2.9, 0.15, 2.9, TRIM, 0, H + 4.25, 1.6);
  for (let i = -1; i <= 1; i += 2){ box(1.4, 1.2, 0.05, 0x2a2a2a, 0, H + 3.2, 1.6 + i * 1.42); box(0.05, 1.2, 1.4, 0x2a2a2a, i * 1.42, H + 3.2, 1.6); }
  M.add(new THREE.ConeGeometry(2.1, 3.2, 4), ROOF, X(0), H + 5.9, 1.6, Math.PI / 4);
  box(0.12, 1.1, 0.12, GOLD, 0, H + 8.0, 1.6); box(0.6, 0.12, 0.12, GOLD, 0, H + 8.2, 1.6);
  // front steps (low, walkable), rails, door frame, both front doors swung open
  box(4.0, 0.08, 1.9, 0xb8b4ac, 0, 0.04, -0.95); box(3.2, 0.14, 1.1, 0xc4c0b8, 0, 0.07, -0.45);
  [-1.9, 1.9].forEach(x => { box(0.05, 0.9, 0.05, 0x2a2a2a, x, 0.5, -1.7); box(0.05, 0.05, 1.8, 0x2a2a2a, x, 0.95, -0.85); cols.push({ x0: X(x) - 0.05, x1: X(x) + 0.05, z0: -1.9, z1: 0 }); });
  box(2.3, 0.18, 0.32, TRIM, 0, 2.7, -0.05); box(0.16, 2.7, 0.32, TRIM, -1.08, 1.35, -0.05); box(0.16, 2.7, 0.32, TRIM, 1.08, 1.35, -0.05);
  box(0.98, 2.5, 0.07, 0x7a2a22, -1.45, 1.25, 0.45, -1.35); box(0.98, 2.5, 0.07, 0x7a2a22, 1.45, 1.25, 0.45, 1.35);
  // vestibule: partition with inner doors ajar, program table, coat rack, hymn-board
  solid(4.9, H, 0.18, WHITE, -3.55, H / 2, 3); solid(4.9, H, 0.18, WHITE, 3.55, H / 2, 3); box(2.2, H - 2.5, 0.18, WHITE, 0, 2.5 + (H - 2.5) / 2, 3);
  box(0.95, 2.4, 0.06, 0x8a5a30, -1.2, 1.2, 3.45, -0.6); box(0.95, 2.4, 0.06, 0x8a5a30, 1.2, 1.2, 3.45, 0.6);
  solid(1.4, 0.78, 0.6, WOOD, -3.6, 0.39, 1.5); box(1.5, 0.04, 0.7, 0xe8e2d0, -3.6, 0.8, 1.5);
  for (let i = 0; i < 6; i++) box(0.22, 0.02, 0.3, 0xf4efe2, -4.0 + i * 0.16, 0.83 + (i % 2) * 0.01, 1.5);
  solid(0.12, 1.8, 0.12, 0x3a2a1a, 4.6, 0.9, 1.2); box(0.6, 0.04, 0.04, 0x3a2a1a, 4.6, 1.75, 1.2);
  // pews: 10 rows each side of the aisle
  const pewRows = [];
  for (let i = 0; i < 10; i++){
    const z = 5.0 + i * 1.0; pewRows.push(z);
    [-1, 1].forEach(s => {
      const cx = s * 3.25, w = 4.2;
      box(w, 0.07, 0.44, PEW, cx, 0.45, z); box(w, 0.42, 0.42, 0x5a3418, cx, 0.21, z - 0.02);
      box(w, 0.48, 0.05, PEW, cx, 0.74, z - 0.25); box(w, 0.04, 0.09, 0x5a3418, cx, 0.99, z - 0.25);
      box(0.06, 0.98, 0.55, 0x5a3418, cx - s * w / 2, 0.49, z - 0.05); box(0.06, 0.98, 0.55, 0x5a3418, cx + s * w / 2, 0.49, z - 0.05);
      box(w - 0.3, 0.05, 0.08, 0x3a2010, cx, 0.62, z - 0.31);   // hymnal rack on the back of the pew
      for (let k = 0; k < 4; k++) box(0.14, 0.2, 0.05, 0x1e2a44, cx - 1.4 + k * 0.95, 0.72, z - 0.31);
      cols.push({ x0: X(cx) - w / 2 - 0.04, x1: X(cx) + w / 2 + 0.04, z0: z - 0.3, z1: z + 0.24 });
    });
  }
  // the front: communion table, altar rail, raised platform with pulpit, organ, piano, choir loft
  solid(1.6, 0.8, 0.7, WOOD, 0, 0.4, 15.1); box(1.7, 0.03, 0.8, 0xf2eee2, 0, 0.82, 15.1); cyl(0.05, 0.08, 0.3, GOLD, -0.4, 0.98, 15.1); cyl(0.05, 0.08, 0.3, GOLD, 0.4, 0.98, 15.1);
  box(4.2, 0.08, 0.12, WOOD, -3.1, 0.75, 15.75); box(4.2, 0.08, 0.12, WOOD, 3.1, 0.75, 15.75);
  for (let x = -5.1; x <= 5.1; x += 0.5) if (Math.abs(x) > 1.0) box(0.05, 0.72, 0.05, WOOD, x, 0.38, 15.75);
  box(4.2, 0.12, 0.35, RED, -3.1, 0.12, 15.55); box(4.2, 0.12, 0.35, RED, 3.1, 0.12, 15.55);
  wall(-6, 6, 15.45, 22);
  box(11.7, 0.45, 6.0, 0x5a3418, 0, 0.225, 18.95); M.add(new THREE.PlaneGeometry(11.6, 5.9), RED, X(0), 0.455, 18.95, 0, -Math.PI / 2);
  box(1.3, 1.15, 0.7, 0x4a2a14, 0, 0.45 + 0.575, 16.6); box(1.45, 0.06, 0.8, 0x3a2010, 0, 0.45 + 1.18, 16.55); box(0.9, 0.5, 0.02, GOLD, 0, 0.45 + 0.6, 16.24);
  [[-1.8], [1.8]].forEach(([x]) => { box(0.62, 0.95, 0.6, RED, x, 0.45 + 0.48, 17.3); box(0.62, 0.55, 0.12, RED, x, 0.45 + 1.15, 17.55); });
  box(1.5, 1.1, 0.7, 0x2a1810, -4.6, 0.45 + 0.55, 17.2); box(1.5, 0.06, 0.4, 0xe8e2d0, -4.6, 0.45 + 0.85, 16.95); box(1.0, 0.45, 0.4, 0x3a2414, -4.6, 0.45 + 0.23, 16.5);
  box(1.6, 1.15, 0.6, 0x141010, 4.5, 0.45 + 0.58, 17.4); box(1.6, 0.04, 0.3, 0xf2eee2, 4.5, 0.45 + 0.8, 17.0);
  // choir loft: two risers behind a panelled rail
  box(7.2, 0.4, 1.2, 0x5a3418, 0, 0.45 + 0.2, 19.3); box(7.2, 0.8, 1.6, 0x5a3418, 0, 0.45 + 0.4, 20.7);
  box(7.4, 0.95, 0.1, WOOD, 0, 0.45 + 0.48, 18.6); box(7.4, 0.06, 0.18, 0x3a2010, 0, 0.45 + 0.98, 18.6); box(7.0, 0.6, 0.02, RED, 0, 0.45 + 0.5, 18.54);
  box(7.4, 3.0, 0.1, RED, 0, 0.45 + 2.6, 21.8);   // curtain behind the choir
  box(0.22, 1.7, 0.08, GOLD, 0, 3.9, 21.7); box(1.0, 0.22, 0.08, GOLD, 0, 4.25, 21.7);
  // hanging lamps (emissive look only)
  for (let z = 5.5; z <= 14.5; z += 3) [-3, 3].forEach(x => { cyl(0.01, 0.01, 0.8, 0x2a2a2a, x, H - 0.4, z, 5); cyl(0.18, 0.28, 0.3, 0xfff2d0, x, H - 0.95, z); });
  // window sills
  const winZ = [5.5, 8.5, 11.5, 14.5, 18.5];
  winZ.forEach(z => [-1, 1].forEach(s => box(0.18, 0.05, 1.3, WOOD, s * 5.82, 1.15, z)));

  // the lawn east of the church: three covered-dish tables, folding chairs, the dishes
  const TX = 9.6, tables = [3.2, 6.0, 8.8];
  tables.forEach((z, ti) => {
    solid(0.85, 0.74, 2.4, 0xf2eee6, TX, 0.37, z); box(0.92, 0.03, 2.5, 0xf6f2ea, TX, 0.75, z);
    for (let k = 0; k < 6; k++){
      const dz = z - 0.95 + k * 0.38, kind = (k + ti) % 4;
      if (kind === 0) box(0.32, 0.07, 0.24, 0xb8bcc0, TX, 0.8, dz);            // foil pan
      else if (kind === 1) cyl(0.13, 0.11, 0.14, 0x7a3a22, TX, 0.84, dz);      // pot
      else if (kind === 2){ cyl(0.15, 0.15, 0.03, 0xf4f0e6, TX, 0.78, dz); cyl(0.12, 0.12, 0.08, 0xd8a050, TX, 0.83, dz); }   // pound cake
      else cyl(0.06, 0.06, 0.22, 0xe8d8a0, TX, 0.88, dz, 8);                    // tea pitcher
    }
    [-1, 1].forEach(s => [-0.7, 0.7].forEach(dz => { box(0.42, 0.04, 0.4, 0x8a8a86, TX + s * 0.85, 0.45, z + dz); box(0.42, 0.42, 0.03, 0x8a8a86, TX + s * 1.05, 0.68, z + dz); }));
  });
  // Mother Ruth's folding chair on the steps (her bag is a separate mesh), the lawn sign, a cedar row, the lot fence
  box(0.44, 0.04, 0.42, 0x8a8a86, 2.6, 0.45, -0.95); box(0.44, 0.44, 0.03, 0x8a8a86, 2.6, 0.7, -0.72);
  for (const [lx, lz] of [[2.4, -1.14], [2.8, -1.14], [2.4, -0.76], [2.8, -0.76]]) box(0.025, 0.45, 0.025, 0x6a6a66, lx, 0.225, lz);
  cols.push({ x0: X(2.3), x1: X(2.9), z0: -1.55, z1: -0.68 });
  box(3.8, 1.05, 0.06, 0x2b1e12, -5.0, 1.55, -4.2);
  solid(0.12, 1.3, 0.12, WOOD, -6.8, 0.65, -4.2); solid(0.12, 1.3, 0.12, WOOD, -3.2, 0.65, -4.2);
  for (let i = 0; i < 14; i++){ const x = -17 + (i % 7) * 5.3 + (i > 6 ? 2.6 : 0), z = i > 6 ? 28 : -16.6 + (i % 2); M.add(new THREE.ConeGeometry(1.4, 5.5, 7), 0x23361f, X(x), 2.75, z); }
  for (let z = -14; z <= 26; z += 5){ M.add(new THREE.ConeGeometry(1.3, 5.0, 7), 0x23361f, X(-17), 2.5, z); M.add(new THREE.ConeGeometry(1.3, 5.0, 7), 0x23361f, X(16), 2.5, z + 2.5); }
  wall(-18, -15.5, -17, 30); wall(14.5, 18, -17, 30); wall(-18, 18, 26.5, 30);
  wall(-18, -1.6, -17.2, -16.4); wall(1.6, 18, -17.2, -16.4);   // the lane back to town stays open (x -1.6..1.6)

  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });
  const merged = M.mesh(mat); merged.receiveShadow = true; merged.castShadow = false; g.add(merged);

  // textured planes: lawn sign, windows (inside and out), hymn board, banner, welcome card
  const tex = atlasTex(world); tex.anisotropy = 4;
  const tg = [];
  tg.push(plane(3.6, 0.9, UV.sign, X(-5.0), 1.55, -4.245, Math.PI));   // faces the lot
  tg.push(plane(3.6, 0.9, UV.sign, X(-5.0), 1.55, -4.155, 0));
  winZ.forEach(z => [-1, 1].forEach(s => { tg.push(plane(1.1, 2.6, UV.window, X(s * 5.86), 2.55, z, -s * Math.PI / 2)); tg.push(plane(1.1, 2.6, UV.window, X(s * 6.14), 2.55, z, s * Math.PI / 2)); }));
  [-3.5, 3.5].forEach(x => { tg.push(plane(1.0, 2.2, UV.window, X(x), 2.4, -0.14, Math.PI)); tg.push(plane(1.0, 2.2, UV.window, X(x), 2.4, 0.14, 0)); });
  tg.push(plane(0.8, 0.8, UV.hymn, X(-5.84), 2.3, 14.6, Math.PI / 2));
  tg.push(plane(3.4, 0.85, UV.banner, X(0), 3.25, 21.72, Math.PI));
  tg.push(plane(1.8, 0.45, UV.welcome, X(0), 2.75, 2.88, Math.PI));
  tg.push(plane(0.5, 0.5, UV.program, X(-3.6), 1.3, 1.82, Math.PI));
  const tmat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.18, side: THREE.FrontSide });
  const tmesh = new THREE.Mesh(mergeGeometries(tg, false), tmat); tmesh.matrixAutoUpdate = false; g.add(tmesh);
  // Ruth's bag: the older register, in a cloth bag at her feet (shown only while she sits)
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.16), new THREE.MeshStandardMaterial({ color: 0x5a4a6a, roughness: 0.95 }));
  bag.position.set(X(2.98), 0.14, -1.25); bag.visible = false; bag.name = 'ruth-bag'; g.add(bag);

  // one parked car in the lot (the 1170 homecoming remote is on its radio)
  let car = null;
  if (traffic && traffic.models && traffic.models['sedan-2000s']){
    const C = traffic.build('sedan-2000s', { lights: false, variant: 'clean', color: 0x2a3a5a });
    if (C){ bakeCar(C, !opt.low); C.g.position.set(X(-5.5), 0, -10.5); C.g.rotation.y = Math.PI / 2; g.add(C.g); cols.push({ x0: X(-5.5) - C.hd, x1: X(-5.5) + C.hd, z0: -10.5 - C.hw, z1: -10.5 + C.hw }); car = C; }
  }

  // choir: two rows of seven on the risers, facing the congregation (-z)
  const cs = [];
  for (let i = 0; i < 7; i++){ cs.push([X(-2.55 + i * 0.85), 0.85, 19.25, Math.PI]); cs.push([X(-2.15 + i * 0.85 - (i === 6 ? 0.2 : 0)), 1.25, 20.5, Math.PI]); }
  const choir = buildChoir(cs.slice(0, 14));
  g.add(choir.mesh);
  // congregation: seated in the pews facing the pulpit (+z), with gaps; the aisle seat in row 5 right stays free for you
  const ps = [];
  pewRows.forEach((z, ri) => [-1, 1].forEach(s => {
    const n = ri < 7 ? 4 : 2;
    for (let k = 0; k < n; k++){
      const x = s * (1.45 + k * 0.95 + ((ri + k) % 3) * 0.08);
      if (s > 0 && ri === 4 && k === 0) continue;
      if ((ri * 7 + k * 3 + (s > 0 ? 1 : 0)) % 5 === 0) continue;
      ps.push([X(x), 0, z + 0.02, 0]);
    }
  }));
  const cong = buildCongregation(ps);
  g.add(cong.mesh);

  world.scene.add(g);
  const V = (x, y, z) => new THREE.Vector3(X(x), y, z);
  return {
    group: g, colliders: cols, choir, cong, bag, car, pewRows,
    spots: {
      spawn: V(0, 0, -15.2),
      exit: V(0, 1.1, -16.0),
      program: V(-3.6, 0.9, 1.5),
      seat: V(1.45, 0.9, 9.0),             // aisle seat, row 5 right
      seatEye: [X(1.45), 1.12, 9.05],
      pulpitLook: [X(0), 1.7, 17.5],
      tables: V(TX - 0.9, 0.9, 6.0),        // sit at the middle table (Earl's)
      sign: V(-5.0, 1.5, -4.4),
      carRadio: car ? V(-5.5, 1.1, -10.5) : null,
      lotRadio: [X(-5.5), 1.1, -10.5],
      choirAt: [X(0), 1.6, 19.8]
    }
  };
}
