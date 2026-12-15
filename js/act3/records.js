// Act III M3: the county clerk's records room, an annex behind the sheriff's office on Main Street.
// One room (8 x 6 m) at x = 460. Static geometry merged into one vertex-coloured mesh plus one canvas sheet
// (the 1853 map with the elevation line, the 1968 form, the ledger, the box of letters). No lights are added.
import * as THREE from 'three';
import { Merge, plane } from '../town/mainstreet.js';

export const RX = 460;
const X = (x) => RX + x;
const R = (x, y, w, h) => [x / 1024, 1 - (y + h) / 1024, (x + w) / 1024, 1 - y / 1024];
const UV = { map: R(0, 0, 512, 384), form: R(512, 0, 320, 400), ledger: R(0, 384, 512, 360), letters: R(512, 400, 320, 240), sign: R(832, 0, 192, 96), cal: R(0, 744, 200, 280) };

function wrap(g, text, x, y, maxW, lh, max = 99){
  const words = String(text).split(' '), lines = []; let cur = '';
  for (const w of words){ const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur){ lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  lines.slice(0, max).forEach((l, i) => g.fillText(l, x, y + i * lh));
  return Math.min(lines.length, max);
}

// h9: the approved H9 wording (null shows the neutral placeholder, as the release gate would)
export function recordsAtlas(world, h9){
  return world.canvasTex(1024, 1024, (g) => {
    // --- the 1853 map: the county, the mill road, the water, the line ---
    g.fillStyle = '#d9c9a3'; g.fillRect(0, 0, 512, 384);
    g.fillStyle = 'rgba(120,90,50,0.10)'; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % 512, (i * 61) % 384, 30, 2);
    g.strokeStyle = '#5a4428'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(40, 20); g.bezierCurveTo(120, 120, 80, 230, 170, 370); g.stroke();           // the mill road
    g.fillStyle = 'rgba(70,110,130,0.55)'; g.beginPath(); g.moveTo(330, 384); g.bezierCurveTo(300, 300, 380, 250, 360, 170); g.bezierCurveTo(420, 120, 400, 40, 470, 0); g.lineTo(512, 0); g.lineTo(512, 384); g.closePath(); g.fill();
    g.fillStyle = '#3a2a18'; g.font = 'italic 15px Georgia, serif'; g.textAlign = 'left';
    g.save(); g.translate(86, 120); g.rotate(0.9); g.fillText('Mill Road', 0, 0); g.restore();
    g.fillText('the water', 410, 300);
    // the elevation line
    g.strokeStyle = '#7a1e1a'; g.lineWidth = 2.5; g.setLineDash([9, 5]);
    g.beginPath(); g.moveTo(150, 10); g.bezierCurveTo(210, 110, 190, 220, 270, 380); g.stroke(); g.setLineDash([]);
    // marks: station (margin, above the line), old foundation (below, near the water)
    g.fillStyle = '#2a2018'; g.fillRect(118, 196, 12, 9); g.font = '13px Georgia, serif'; g.fillText('store, 1958', 60, 192);
    g.strokeStyle = '#2a2018'; g.lineWidth = 2; g.strokeRect(296, 262, 22, 16); g.fillText('old foundation', 262, 296);
    g.font = 'bold 15px Georgia, serif'; g.fillStyle = '#7a1e1a';
    g.save(); g.translate(226, 150); g.rotate(1.25); g.fillText('Below the line: no building. No digging. See 1853.', -70, 0); g.restore();
    g.fillStyle = '#3a2a18'; g.font = 'italic 14px Georgia, serif'; g.fillText('County survey, 1853', 16, 22);
    g.strokeStyle = '#6a5234'; g.lineWidth = 6; g.strokeRect(3, 3, 506, 378);

    // --- the 1968 form: NO ACTION, seventh line scratched ---
    g.fillStyle = '#ece6d2'; g.fillRect(512, 0, 320, 400);
    g.fillStyle = '#2a2620'; g.font = 'bold 15px "Courier New", monospace'; g.textAlign = 'center';
    g.fillText('COUNTY OF -- INCIDENT REPORT', 672, 26); g.font = '12px "Courier New", monospace'; g.fillText('OCTOBER 1968', 672, 44);
    g.textAlign = 'left'; g.font = '13px "Courier New", monospace';
    for (let i = 1; i <= 7; i++){
      const y = 80 + i * 30;
      g.fillText(i + '.', 526, y);
      if (i < 7){ g.fillStyle = '#3a3630'; g.fillRect(546, y - 8, 190 - (i % 3) * 30, 3); g.fillStyle = '#2a2620'; }
      else { g.fillStyle = '#2a2620'; g.fillRect(544, y - 6, 210, 6); g.fillRect(548, y - 10, 200, 3); }   // scratched out
      g.strokeStyle = '#b8b09a'; g.lineWidth = 1; g.beginPath(); g.moveTo(524, y + 6); g.lineTo(816, y + 6); g.stroke();
    }
    g.font = 'bold 14px "Courier New", monospace'; g.fillText('Disposition: NO ACTION.', 526, 326);
    g.fillText('Entries 1-7 (7 withheld).', 526, 346);
    g.fillStyle = '#8a1e1a'; g.font = 'bold 22px "Courier New", monospace'; g.save(); g.translate(600, 384); g.rotate(-0.08); g.fillText('NO ACTION', 0, 0); g.restore();

    // --- the 1853 ledger, open: H9 ---
    g.fillStyle = '#e6dcc0'; g.fillRect(0, 384, 512, 360);
    g.fillStyle = 'rgba(90,60,30,0.25)'; g.fillRect(252, 384, 8, 360);
    g.strokeStyle = '#4a3420'; g.lineWidth = 5; g.strokeRect(2, 386, 508, 356);
    g.fillStyle = '#2e2418'; g.font = 'italic 15px Georgia, serif'; g.textAlign = 'left';
    const text = h9 || 'An old county ledger, open to October 1853. The ink has gone brown. (an old family record)';
    g.font = 'italic 17px Georgia, serif';
    wrap(g, text, 22, 424, 216, 25, 12);
    // right page: the next page, blank but for a ruled margin
    g.strokeStyle = 'rgba(90,110,150,0.35)'; g.lineWidth = 1; for (let y = 420; y < 730; y += 24){ g.beginPath(); g.moveTo(276, y); g.lineTo(494, y); g.stroke(); }
    g.fillStyle = 'rgba(46,36,24,0.55)'; g.font = 'italic 14px Georgia, serif'; g.fillText('Line drawn at the old camp height.', 280, 712);

    // --- the box of letters ---
    g.fillStyle = '#b39a72'; g.fillRect(512, 400, 320, 240);
    for (let i = 0; i < 5; i++){ g.fillStyle = i % 2 ? '#efe8d6' : '#e6dcc4'; g.fillRect(530 + i * 8, 420 + i * 6, 200, 130); }
    g.fillStyle = '#3a3026'; g.font = '12px "Courier New", monospace'; g.fillText('ALBRIGHT, M.  1968-1974', 540, 470);
    g.fillStyle = '#8a1e1a'; g.font = 'bold 16px "Courier New", monospace'; g.save(); g.translate(560, 520); g.rotate(-0.15); g.fillText('NO REPLY', 0, 0); g.restore();
    g.fillStyle = '#5a4a38'; g.fillRect(760, 420, 56, 200);

    // --- door sign and calendar ---
    g.fillStyle = '#2a2620'; g.fillRect(832, 0, 192, 96); g.fillStyle = '#e8dcc0'; g.font = 'bold 20px Georgia, serif'; g.textAlign = 'center';
    g.fillText('COUNTY CLERK', 928, 40); g.font = '14px Georgia, serif'; g.fillText('RECORDS', 928, 66);
    g.fillStyle = '#f0ead8'; g.fillRect(0, 744, 200, 280); g.fillStyle = '#8a1e1a'; g.fillRect(0, 744, 200, 50);
    g.fillStyle = '#fff'; g.font = 'bold 22px Georgia, serif'; g.fillText('NOVEMBER', 100, 778);
    g.fillStyle = '#2a2620'; g.font = 'bold 120px Georgia, serif'; g.fillText('2', 100, 930);
    g.font = '16px Georgia, serif'; g.fillText('WEDNESDAY', 100, 990);
  });
}

export function buildRecords(world, h9){
  const g = new THREE.Group(); g.name = 'records'; g.userData.act2Keep = true; g.visible = false;
  const cols = [];
  const M = new Merge();
  const solid = (w, h, d, color, x, y, z) => { M.box(w, h, d, color, X(x), y, z); cols.push({ x0: X(x) - w / 2, x1: X(x) + w / 2, z0: z - d / 2, z1: z + d / 2 }); };
  const box = (w, h, d, c, x, y, z, ry) => M.box(w, h, d, c, X(x), y, z, ry);
  const OLIVE = 0x6f7458, CREAM = 0xd8cfb6, WOOD = 0x5e442c, DARK = 0x3a2c1e, STEEL = 0x6e7478;
  // floor: worn linoleum
  for (let ix = 0; ix < 16; ix++) for (let iz = 0; iz < 12; iz++)
    M.add(new THREE.PlaneGeometry(0.5, 0.5), (ix + iz) % 2 ? 0x8a8474 : 0x9a9482, X(-4 + 0.25 + ix * 0.5), 0.002, 0.25 + iz * 0.5, 0, -Math.PI / 2);
  box(8.4, 0.1, 6.4, 0xd8d2c2, 0, 3.0, 3.0);
  const wallRun = (w, d, x, z) => { box(w, 1.1, d, OLIVE, x, 0.55, z); box(w, 1.9, d, CREAM, x, 2.05, z); };
  wallRun(8.4, 0.2, 0, 6.1); wallRun(0.2, 6.4, -4.1, 3); wallRun(0.2, 6.4, 4.1, 3);
  wallRun(3.4, 0.2, -2.4, -0.1); wallRun(3.4, 0.2, 2.4, -0.1);   // front wall, door gap in the middle
  cols.push({ x0: X(-4.2), x1: X(4.2), z0: 5.9, z1: 6.3 }, { x0: X(-4.3), x1: X(-3.9), z0: -0.3, z1: 6.3 }, { x0: X(3.9), x1: X(4.3), z0: -0.3, z1: 6.3 },
    { x0: X(-4.2), x1: X(-0.75), z0: -0.3, z1: 0.1 }, { x0: X(0.75), x1: X(4.2), z0: -0.3, z1: 0.1 });
  // shelves of ledgers along the side walls
  for (const sx of [-3.75, 3.75]){
    box(0.5, 2.4, 4.6, DARK, sx, 1.2, 3.4);
    for (let sh = 0; sh < 4; sh++) for (let b = 0; b < 14; b++) box(0.12, 0.34, 0.26, [0x5a2a22, 0x2e3a4a, 0x4a3a22, 0x3a3a34][(sh + b) % 4], sx + (sx < 0 ? 0.22 : -0.22), 0.45 + sh * 0.55, 1.3 + b * 0.31);
  }
  cols.push({ x0: X(-4), x1: X(-3.4), z0: 1.1, z1: 5.7 }, { x0: X(3.4), x1: X(4), z0: 1.1, z1: 5.7 });
  // filing cabinets on the back wall
  for (let i = 0; i < 3; i++) solid(0.8, 1.5, 0.6, STEEL, -2.2 + i * 0.85, 0.75, 5.7);
  // the reading table in the middle
  solid(2.6, 0.08, 1.3, WOOD, 0, 0.78, 3.2);
  for (const [lx, lz] of [[-1.2, 2.65], [1.2, 2.65], [-1.2, 3.75], [1.2, 3.75]]) box(0.08, 0.76, 0.08, DARK, lx, 0.38, lz);
  // Judith's chair behind it, and a chair for Ray
  box(0.46, 0.06, 0.46, DARK, 0.1, 0.46, 4.35); box(0.46, 0.6, 0.06, DARK, 0.1, 0.78, 4.56);
  box(0.46, 0.06, 0.46, DARK, 2.0, 0.46, 3.2);
  const merged = M.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); merged.receiveShadow = true; g.add(merged);

  const tex = recordsAtlas(world, h9);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
  const put = (w, h, uv, x, y, z, flat, ry = 0) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const a = geo.attributes.uv; for (let k = 0; k < a.count; k++) a.setXY(k, a.getX(k) ? uv[2] : uv[0], a.getY(k) ? uv[3] : uv[1]);
    if (flat) geo.rotateX(-Math.PI / 2); else geo.rotateY(ry);
    geo.translate(X(x), y, z);
    const m = new THREE.Mesh(geo, mat); g.add(m); return m;
  };
  put(1.25, 0.92, UV.map, -0.55, 0.826, 3.15, true);            // the map, flat on the table
  put(0.5, 0.62, UV.form, 0.62, 0.826, 3.0, true);              // the 1968 form
  const ledger = put(1.1, 0.78, UV.ledger, 0.0, 0.835, 3.25, true); ledger.visible = false;   // H9, opened only when shown
  put(0.62, 0.46, UV.letters, 1.05, 0.826, 3.55, true);
  put(0.7, 0.35, UV.sign, 1.35, 2.35, -0.21, false, Math.PI);
  put(0.4, 0.56, UV.cal, -2.6, 1.8, 5.98, false, Math.PI);
  world.scene.add(g);
  const V = (x, y, z) => new THREE.Vector3(X(x), y, z);
  return { group: g, colliders: cols, ledger, tex,
    spots: { spawn: V(0, 0, 0.8), exit: V(0, 1.1, 0.2), map: V(-0.55, 0.9, 3.15), form: V(0.62, 0.9, 3.0), ledger: V(0, 0.9, 3.25), letters: V(1.05, 0.9, 3.55),
      judith: V(0.1, 0, 4.35), ray: V(2.0, 0, 3.2) } };
}
