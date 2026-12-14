// Act II M4: Miss Dess's diner, Hollow Creek, Saturday October 29, 2005. Open Thu-Sun 7-3.
// One room (9 x 7 m) at x = 260, entered through the Main Street door. Static geometry is merged into one
// vertex-coloured mesh, one canvas atlas (menu board, the 1967 photo, the counter cards) and one window mesh.
// No lights are added: zone swaps must not change the light count (no shader recompiles).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Merge, plane } from './mainstreet.js';

export const DX = 260;
const X = (x) => DX + x;

// atlas regions (u0, v0, u1, v1) on a 1024 x 1024 canvas
const R = (x, y, w, h) => [x / 1024, 1 - (y + h) / 1024, (x + w) / 1024, 1 - y / 1024];
const UV = { menu: R(0, 0, 1024, 384), photo: R(0, 384, 512, 384), hours: R(512, 384, 512, 128), pie: R(512, 512, 512, 128), ticket: R(512, 640, 256, 128) };

function atlasTex(world){
  return world.canvasTex(1024, 1024, (g) => {
    // menu board: black felt, white letters
    g.fillStyle = '#16120e'; g.fillRect(0, 0, 1024, 384);
    g.strokeStyle = '#7a5a34'; g.lineWidth = 14; g.strokeRect(7, 7, 1010, 370);
    g.fillStyle = '#f2ead8'; g.textBaseline = 'middle';
    g.font = 'bold 54px Georgia, serif'; g.textAlign = 'center'; g.fillText("MISS DESS'S", 512, 52);
    g.font = 'bold 34px "Courier New", monospace'; g.textAlign = 'left';
    const L = [['FRIED FISH PLATE', '4.95'], ['SMOTHERED CHOPS', '5.75'], ['GREENS · YAMS · MAC', '1.50'], ['CORNBREAD', '.75'], ['SWEET TEA · COFFEE', '.90'], ['PEACH COBBLER', '1.95']];
    L.forEach(([a, b], i) => { const y = 112 + i * 42; g.fillText(a, 60, y); g.textAlign = 'right'; g.fillText(b, 964, y); g.textAlign = 'left'; });
    // the 1967 photo: sepia, two women in uniform at this counter, faces soft. No caption names.
    const px = 0, py = 384, pw = 512, ph = 384;
    g.fillStyle = '#efe6d2'; g.fillRect(px, py, pw, ph);
    const ix = px + 26, iy = py + 22, iw = pw - 52, ih = ph - 82;
    const gr = g.createLinearGradient(0, iy, 0, iy + ih); gr.addColorStop(0, '#bfa47c'); gr.addColorStop(1, '#6e5638');
    g.fillStyle = gr; g.fillRect(ix, iy, iw, ih);
    g.fillStyle = 'rgba(60,40,22,0.55)'; g.fillRect(ix, iy + ih * 0.66, iw, ih * 0.34);          // the counter
    g.fillStyle = 'rgba(235,220,190,0.35)'; g.fillRect(ix, iy + ih * 0.64, iw, 6);
    for (let i = 0; i < 6; i++){ g.fillStyle = 'rgba(70,50,30,0.35)'; g.fillRect(ix + 20 + i * 70, iy + 26, 40, 30); }  // pie shelf
    const woman = (cx, top, h, w, dress) => {
      g.fillStyle = 'rgba(40,28,18,0.85)'; g.beginPath(); g.ellipse(cx, top + h * 0.09, w * 0.2, h * 0.09, 0, 0, Math.PI * 2); g.fill();   // head (no features)
      g.fillStyle = dress; g.beginPath(); g.moveTo(cx - w * 0.28, top + h * 0.2); g.lineTo(cx + w * 0.28, top + h * 0.2); g.lineTo(cx + w * 0.42, top + h); g.lineTo(cx - w * 0.42, top + h); g.closePath(); g.fill();
      g.fillStyle = 'rgba(250,244,228,0.75)'; g.fillRect(cx - w * 0.16, top + h * 0.42, w * 0.32, h * 0.5);  // apron
    };
    woman(ix + iw * 0.38, iy + ih * 0.12, ih * 0.78, 120, 'rgba(120,96,70,0.95)');   // the older waitress
    woman(ix + iw * 0.62, iy + ih * 0.24, ih * 0.66, 100, 'rgba(150,124,92,0.95)');  // young Dess
    // age: vignette, scratches, a soft spot where faces should be
    const vg = g.createRadialGradient(ix + iw / 2, iy + ih / 2, ih * 0.2, ix + iw / 2, iy + ih / 2, iw * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(40,24,10,0.55)');
    g.fillStyle = vg; g.fillRect(ix, iy, iw, ih);
    g.strokeStyle = 'rgba(255,248,230,0.35)'; g.lineWidth = 1; for (let i = 0; i < 14; i++){ g.beginPath(); const sx = ix + ((i * 97) % iw); g.moveTo(sx, iy); g.lineTo(sx + 12, iy + ih); g.stroke(); }
    g.fillStyle = '#5a4630'; g.font = 'italic 30px Georgia, serif'; g.textAlign = 'center'; g.fillText('1967', px + pw / 2, py + ph - 30);
    // hours card
    g.fillStyle = '#1f6a68'; g.fillRect(512, 384, 512, 128); g.fillStyle = '#f4eedc'; g.font = 'bold 46px "Courier New", monospace'; g.textAlign = 'center'; g.fillText('OPEN 7-3 · THU-SUN', 768, 450);
    // pie card
    g.fillStyle = '#f4eedc'; g.fillRect(512, 512, 512, 128); g.fillStyle = '#8a1a1e'; g.font = 'bold italic 54px Georgia, serif'; g.fillText('PIE OF THE DAY', 768, 578);
    // ticket (note 8), the green check pad
    g.fillStyle = '#e6efd8'; g.fillRect(512, 640, 256, 128); g.strokeStyle = '#4a7a4a'; g.lineWidth = 3; for (let i = 0; i < 4; i++){ g.beginPath(); g.moveTo(520, 680 + i * 22); g.lineTo(760, 680 + i * 22); g.stroke(); }
    g.fillStyle = '#2a2a6a'; g.font = 'italic 34px Georgia, serif'; g.fillText('Paid.', 640, 668);
  });
}

export function buildDiner(world, opt = {}){
  const g = new THREE.Group(); g.name = 'diner'; g.userData.act2Keep = true; g.visible = false;
  const cols = [];
  const M = new Merge();
  const solid = (w, h, d, color, x, y, z) => { M.box(w, h, d, color, X(x), y, z); cols.push({ x0: X(x) - w / 2, x1: X(x) + w / 2, z0: z - d / 2, z1: z + d / 2 }); };
  const wall = (x0, x1, z0, z1) => cols.push({ x0: X(x0), x1: X(x1), z0, z1 });
  const box = (w, h, d, c, x, y, z, ry) => M.box(w, h, d, c, X(x), y, z, ry);
  const cyl = (rt, rb, h, c, x, y, z, seg = 14) => M.add(new THREE.CylinderGeometry(rt, rb, h, seg), c, X(x), y, z);
  const TEAL = 0x2f8a86, CREAM = 0xe9dfc6, CHROME = 0xb8bcc0, RED = 0xa8282a, WOOD = 0x6a4a30;

  // floor: black and white tile (0.5 m), ceiling, walls (teal wainscot, cream above)
  for (let ix = 0; ix < 18; ix++) for (let iz = 0; iz < 14; iz++)
    M.add(new THREE.PlaneGeometry(0.5, 0.5), (ix + iz) % 2 ? 0x1c1c1e : 0xe8e4da, X(-4.5 + 0.25 + ix * 0.5), 0.002, 0.25 + iz * 0.5, 0, -Math.PI / 2);
  box(9.4, 0.1, 7.4, 0xe2dccb, 0, 3.05, 3.5);
  const wallRun = (w, d, x, z) => { box(w, 1.0, d, TEAL, x, 0.5, z); box(w, 2.0, d, CREAM, x, 2.0, z); box(w + 0.02, 0.06, d + 0.02, CHROME, x, 1.02, z); };
  wallRun(9.4, 0.2, 0, 7.1);                 // north
  wallRun(0.2, 7.4, -4.6, 3.5); wallRun(0.2, 7.4, 4.6, 3.5);   // west, east
  // south: door gap x -0.6..0.6, windows either side (low wall + header + mullions)
  [[-2.55, 3.9], [2.55, 3.9]].forEach(([x, w]) => { box(w, 0.95, 0.2, TEAL, x, 0.475, -0.1); box(w, 0.75, 0.2, CREAM, x, 2.65, -0.1); box(0.12, 1.3, 0.22, CHROME, x, 1.6, -0.1); });
  box(1.2, 0.75, 0.2, CREAM, 0, 2.65, -0.1);
  box(1.1, 2.25, 0.06, 0x2a6a68, 0, 1.12, -0.17);   // the door itself (closed behind you)
  box(0.05, 0.05, 0.06, 0xc9a35a, 0.38, 1.05, -0.12);
  wall(-4.8, 4.8, 7.0, 7.4); wall(-4.8, -4.5, -0.3, 7.3); wall(4.5, 4.8, -0.3, 7.3); wall(-4.8, 4.8, -0.35, 0.0);

  // counter along the north wall (x -4.0..1.6), back bar behind it, Dess's side open at the east end
  solid(5.6, 1.0, 0.6, RED, -1.2, 0.5, 5.5);
  box(5.7, 0.06, 0.72, 0xe8e4da, -1.2, 1.03, 5.46);
  box(5.7, 0.05, 0.05, CHROME, -1.2, 1.0, 5.11);
  solid(6.2, 0.95, 0.42, WOOD, -1.1, 0.475, 6.82);
  box(6.2, 0.05, 0.46, 0xd8d0bc, -1.1, 0.97, 6.8);
  box(6.2, 0.04, 0.26, WOOD, -1.1, 1.75, 6.9);   // cup shelf (the menu board and the photo hang above it)
  for (let i = 0; i < 14; i++) box(0.12, 0.18, 0.12, [0xe8e4da, 0x8a5a2a, 0xc8a03a, 0x3a5a7a][i % 4], -3.9 + i * 0.42, 1.86, 6.9);   // cups, jars
  // coffee urn, pie case, register, napkin holders, sugar
  cyl(0.16, 0.16, 0.5, CHROME, -2.9, 1.25, 6.8); cyl(0.06, 0.06, 0.06, 0x1a1a1a, -2.9, 1.53, 6.8);
  box(0.9, 0.36, 0.42, 0xd8e4e4, -2.6, 1.24, 5.45); box(0.84, 0.02, 0.36, 0xc8903a, -2.6, 1.14, 5.45); box(0.84, 0.02, 0.36, 0xc8903a, -2.6, 1.28, 5.45);
  box(0.42, 0.26, 0.36, 0x3a3a3c, 0.9, 1.19, 5.5); box(0.36, 0.12, 0.12, 0x8a8a8a, 0.9, 1.36, 5.42);
  [-3.4, -1.4, 0.2].forEach(x => { box(0.12, 0.1, 0.06, CHROME, x, 1.11, 5.3); cyl(0.03, 0.03, 0.1, 0xe8e4da, x + 0.12, 1.11, 5.3, 8); });
  // radio on the back bar
  box(0.38, 0.22, 0.18, 0x5a3a24, -3.6, 1.11, 6.8); box(0.2, 0.12, 0.01, 0xc8b48c, -3.62, 1.12, 6.7);
  // stools in front of the counter
  const stools = [-2.9, -1.9, -0.9, 0.1, 1.1];
  stools.forEach(x => { cyl(0.19, 0.19, 0.08, RED, x, 0.72, 4.62); cyl(0.04, 0.04, 0.68, CHROME, x, 0.34, 4.62, 8); cyl(0.2, 0.22, 0.03, CHROME, x, 0.015, 4.62); cols.push({ x0: X(x) - 0.17, x1: X(x) + 0.17, z0: 4.45, z1: 4.79 }); });

  // four booths: table + two benches with backs; one collider per booth
  const booths = { E1: [3.75, 1.6], E2: [3.75, 3.75], W1: [-3.75, 1.6], W2: [-3.75, 3.6] };
  Object.values(booths).forEach(([bx, bz]) => {
    box(1.25, 0.05, 0.75, 0xe8e4da, bx, 0.74, bz); box(1.27, 0.03, 0.77, CHROME, bx, 0.71, bz);
    box(0.1, 0.7, 0.1, CHROME, bx, 0.36, bz);
    [-1, 1].forEach(s => {
      box(1.3, 0.12, 0.48, RED, bx, 0.42, bz + s * 0.74); box(1.3, 0.36, 0.44, TEAL, bx, 0.18, bz + s * 0.74);
      box(1.3, 0.62, 0.12, RED, bx, 0.79, bz + s * 1.02); box(1.3, 0.48, 0.12, TEAL, bx, 0.24, bz + s * 1.02);
    });
    cols.push({ x0: X(bx) - 0.68, x1: X(bx) + 0.68, z0: bz - 1.1, z1: bz + 1.1 });
    box(0.1, 0.12, 0.06, CHROME, bx + 0.45, 0.82, bz); cyl(0.035, 0.035, 0.12, 0xa8282a, bx + 0.32, 0.82, bz, 8);   // napkins + hot sauce
  });
  // plates on the occupied tables
  [[3.75, 3.5], [3.75, 4.0], [-3.75, 1.85]].forEach(([x, z]) => cyl(0.13, 0.11, 0.025, 0xf4f0e6, x, 0.775, z, 16));
  box(0.5, 0.03, 0.3, 0xf4f0e6, -1.9, 1.06, 5.3);   // DeMarcus's plate on the counter
  // ceiling lamps (emissive look, no lights), a ceiling fan, a jukebox in the corner
  [-2.5, 0, 2.5].forEach(x => [2.0, 4.6].forEach(z => { cyl(0.22, 0.3, 0.18, 0xfff4d8, x, 2.88, z); cyl(0.01, 0.01, 0.12, CHROME, x, 2.98, z, 6); }));
  box(1.4, 0.03, 0.14, WOOD, 0, 2.86, 3.3, 0.4); box(1.4, 0.03, 0.14, WOOD, 0, 2.86, 3.3, 0.4 + Math.PI / 2); cyl(0.1, 0.1, 0.12, CHROME, 0, 2.92, 3.3);
  solid(0.8, 1.45, 0.55, 0x8a2a2a, -4.0, 0.725, 6.0); box(0.6, 0.5, 0.04, 0xf0d898, -4.0, 1.2, 5.72); box(0.82, 0.16, 0.57, 0xd8b43a, -4.0, 1.5, 6.0);

  // textured planes: menu board, the 1967 photo (behind the register), hours card, pie card
  const tex = atlasTex(world); tex.anisotropy = 4;
  const tg = [];
  tg.push(plane(2.6, 0.98, UV.menu, X(-2.4), 2.55, 6.98, Math.PI));
  tg.push(plane(0.62, 0.47, UV.photo, X(0.9), 2.55, 6.98, Math.PI));
  box(0.7, 0.55, 0.03, 0x3a2614, 0.9, 2.55, 7.0);   // photo frame, above the top shelf
  tg.push(plane(1.0, 0.25, UV.hours, X(-2.55), 2.0, 0.02, 0));
  tg.push(plane(0.8, 0.2, UV.pie, X(-2.6), 1.56, 5.22, Math.PI));
  const tmat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.12 });
  const tmesh = new THREE.Mesh(mergeGeometries(tg, false), tmat); tmesh.matrixAutoUpdate = false; g.add(tmesh);
  // the ticket (note 8): its own small plane so it can show up after you eat
  const tk = new THREE.Mesh(plane(0.16, 0.08, UV.ticket, 0, 0, 0, 0).rotateX(-Math.PI / 2), tmat); tk.visible = false; tk.name = 'ticket'; g.add(tk);

  // windows: bright day glass on the south wall
  const winTex = world.canvasTex(128, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#dfe8ec'); gr.addColorStop(1, '#a8b4a8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(80,90,80,0.35)'; c.fillRect(0, h * 0.72, w, h * 0.28); });
  const wg = [plane(3.7, 1.25, null, X(-2.55), 1.6, 0.0, 0), plane(3.7, 1.25, null, X(2.55), 1.6, 0.0, 0)];
  const winMat = new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.15, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.55 });
  const wins = new THREE.Mesh(mergeGeometries(wg, false), winMat); wins.matrixAutoUpdate = false; g.add(wins);

  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0 });
  const merged = M.mesh(mat); merged.receiveShadow = true; merged.castShadow = false; g.add(merged);
  world.scene.add(g);
  const V = (x, y, z) => new THREE.Vector3(X(x), y, z);
  return {
    group: g, colliders: cols, ticket: tk, booths, stools,
    spots: {
      spawn: V(0, 0, 0.9),
      exit: V(0, 1.1, 0.25),
      photo: V(0.9, 2.3, 6.9),
      menu: V(-2.4, 2.4, 6.95),
      radio: V(-3.6, 1.15, 6.75),
      jukebox: V(-4.0, 1.2, 5.7),
      eatBooth: V(3.75, 0.9, 1.6),
      eatStool: V(-0.9, 1.0, 5.15),
      ticketBooth: V(3.6, 0.79, 1.5),
      ticketStool: V(-0.9, 1.07, 5.35)
    }
  };
}
