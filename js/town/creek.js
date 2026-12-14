// Act II M6: the creek trail and the old foundation, Sunday night (x = 380, CRX). Procedural boxes, one merged vertex-coloured
// mesh. Open Mouths are fake reflections: flat alpha planes just over the water and puddles, faded in by the zone code. No
// Reflector, no second render pass. One spot light (Bernie's flashlight) lives here at intensity 0 so the light count is fixed.
import * as THREE from 'three';
import { Merge } from './mainstreet.js';

export const CRX = 380;
const X = (x) => CRX + x;

function mouthTex(world, seed){
  return world.canvasTex(128, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // a wet, partial figure seen in water: shoulders and a head, no face but an open dark mouth, broken by ripple bands
    // pale, like a face under water catching what light there is
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, 'rgba(150,170,178,0.0)'); grd.addColorStop(0.22, 'rgba(160,182,190,0.9)'); grd.addColorStop(0.7, 'rgba(120,140,150,0.55)'); grd.addColorStop(1, 'rgba(120,140,150,0.0)');
    g.fillStyle = grd;
    g.beginPath(); g.ellipse(w / 2, h * 0.3, 26 + seed * 3, 34, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(w * 0.12, h); g.quadraticCurveTo(w * 0.18, h * 0.5, w / 2, h * 0.46); g.quadraticCurveTo(w * 0.82, h * 0.5, w * 0.88, h); g.closePath(); g.fill();
    g.fillStyle = 'rgba(4,6,8,0.95)'; g.beginPath(); g.ellipse(w / 2, h * 0.35, 9, 15 + seed * 2, 0, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 14; i++){ g.fillStyle = 'rgba(0,0,0,' + (0.25 + (i % 3) * 0.15) + ')'; g.fillRect(0, 18 + i * 17 + ((i * 7 + seed) % 5), w, 3 + (i % 2) * 2); }
    g.globalCompositeOperation = 'source-over';
  });
}

export function buildCreek(world, opt = {}){
  const g = new THREE.Group(); g.name = 'creek'; g.userData.act2Keep = true; g.visible = false;
  const cols = [];
  const M = new Merge();
  const box = (w, h, d, c, x, y, z, ry) => M.box(w, h, d, c, X(x), y, z, ry);
  const solid = (w, h, d, c, x, y, z) => { M.box(w, h, d, c, X(x), y, z); cols.push({ x0: X(x) - w / 2, x1: X(x) + w / 2, z0: z - d / 2, z1: z + d / 2 }); };
  const wall = (x0, x1, z0, z1) => cols.push({ x0: X(x0), x1: X(x1), z0, z1 });
  // ground: dark leaf litter, a pale trail, frost everywhere except a clean rectangle round the foundation
  M.add(new THREE.PlaneGeometry(34, 34), 0x1e2418, X(0), -0.01, 0, 0, -Math.PI / 2);
  M.add(new THREE.PlaneGeometry(1.6, 10), 0x3a3428, X(0), 0.002, -10, 0, -Math.PI / 2);
  const FX0 = -6.4, FX1 = 0.4, FZ0 = -0.6, FZ1 = 5.6;   // frost-free margin round the foundation
  const frost = 0xb8c2c4;
  M.add(new THREE.PlaneGeometry(30, FZ0 + 15), frost, X(0), 0.004, (-15 + FZ0) / 2, 0, -Math.PI / 2);
  M.add(new THREE.PlaneGeometry(30, 11.5 - FZ1), frost, X(0), 0.004, (FZ1 + 11.5) / 2, 0, -Math.PI / 2);
  M.add(new THREE.PlaneGeometry(FX0 + 15, FZ1 - FZ0), frost, X((-15 + FX0) / 2), 0.004, (FZ0 + FZ1) / 2, 0, -Math.PI / 2);
  M.add(new THREE.PlaneGeometry(15 - FX1, FZ1 - FZ0), frost, X((15 + FX1) / 2), 0.004, (FZ0 + FZ1) / 2, 0, -Math.PI / 2);
  // the trail through the frost stays dark (feet)
  M.add(new THREE.PlaneGeometry(1.2, 9), 0x2a2620, X(0), 0.006, -10.5, 0, -Math.PI / 2);
  // the old foundation: low fieldstone walls, a chimney stump, and warm dark earth inside
  const ST = 0x5a554c;
  solid(6.0, 0.45, 0.4, ST, -3, 0.22, 0.4); solid(6.0, 0.45, 0.4, ST, -3, 0.22, 4.6);
  solid(0.4, 0.45, 3.8, ST, -5.8, 0.22, 2.5); solid(0.4, 0.45, 1.4, ST, -0.2, 0.22, 1.3); solid(0.4, 0.45, 1.2, ST, -0.2, 0.22, 4.0);
  solid(1.0, 1.3, 1.0, 0x4a4038, -5.4, 0.65, 4.2);
  for (let i = 0; i < 9; i++) box(0.35 + (i % 3) * 0.1, 0.18, 0.3, 0x6a645a, -5.4 + i * 0.65, 0.5, 0.4 + (i % 2) * 0.05);
  // mill stone with the shovel (the shovel is its own mesh so it can go away)
  M.add(new THREE.CylinderGeometry(0.9, 0.95, 0.32, 18), 0x6a6458, X(3.2), 0.16, 2.6);
  cols.push({ x0: X(2.3), x1: X(4.1), z0: 1.7, z1: 3.5 });
  // the creek: a dark strip of water between banks, and three puddles on the trail
  const water = new THREE.Mesh(new THREE.PlaneGeometry(30, 3.2), new THREE.MeshStandardMaterial({ color: 0x1a2a32, emissive: 0x0a141a, emissiveIntensity: 1, roughness: 0.06, metalness: 0.6 }));
  water.rotation.x = -Math.PI / 2; water.position.set(X(0), -0.03, 13.2); g.add(water);
  M.add(new THREE.PlaneGeometry(30, 0.5), 0x2a241c, X(0), 0.0, 11.4, 0, -Math.PI / 2);
  wall(-16, 16, 11.6, 16);   // you stand at the bank; you don't wade
  const puddleMat = new THREE.MeshStandardMaterial({ color: 0x24343c, emissive: 0x0e1a20, emissiveIntensity: 1, roughness: 0.05, metalness: 0.55 });
  const puddles = [[-0.9, -5.5, 0.9], [1.6, -2.6, 0.7], [5.4, 6.6, 1.1]].map(([x, z, r]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 20), puddleMat); m.rotation.x = -Math.PI / 2; m.position.set(X(x), 0.008, z); g.add(m); return { x: X(x), z, r }; });
  // trees: a dark ring, and a bank you can't climb
  for (let i = 0; i < 22; i++){
    const a = i / 22 * Math.PI * 2, rr = 15 + (i % 3);
    const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if (z > 10) continue;
    M.add(new THREE.ConeGeometry(1.5, 6 + (i % 3), 7), 0x141e14, X(x), 3, z);
    M.add(new THREE.CylinderGeometry(0.18, 0.22, 1.2, 6), 0x1a1612, X(x), 0.6, z);
  }
  for (const [x, z] of [[-8, -6], [7, -8], [9, 2], [-10, 6], [-3, -9], [5, -11]]){ M.add(new THREE.ConeGeometry(1.2, 5.5, 7), 0x18241a, X(x), 2.75, z); M.add(new THREE.CylinderGeometry(0.16, 0.2, 1.1, 6), 0x1a1612, X(x), 0.55, z); cols.push({ x0: X(x) - 0.3, x1: X(x) + 0.3, z0: z - 0.3, z1: z + 0.3 }); }
  wall(-16, -12, -16, 12); wall(12, 16, -16, 12); wall(-16, -1.2, -16.5, -14.5); wall(1.2, 16, -16.5, -14.5);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
  const merged = M.mesh(mat); merged.receiveShadow = true; g.add(merged);
  // warm ground inside the foundation: a faint ember-brown glow, no light
  const warm = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.8), new THREE.MeshStandardMaterial({ color: 0x1c1610, emissive: 0x2a1408, emissiveIntensity: 0.32, roughness: 1 }));
  warm.rotation.x = -Math.PI / 2; warm.position.set(X(-3), 0.003, 2.5); g.add(warm);
  // the shovel, leaning on the mill stone
  const shovel = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.2, 6), new THREE.MeshStandardMaterial({ color: 0x6a4a2a, roughness: 0.8 }));
  shaft.position.y = 0.6;
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.02), new THREE.MeshStandardMaterial({ color: 0x4a4a48, roughness: 0.6, metalness: 0.5 }));
  blade.position.y = 0.02; shovel.add(shaft, blade);
  shovel.position.set(X(2.3), 0.1, 2.0); shovel.rotation.z = -0.35; g.add(shovel);
  // Open Mouths: flat planes over the puddles first, then the creek. Opacity is driven by the zone code (0 = gone).
  const mouths = [];
  const mk = (x, z, s, seed, where) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9 * s, 1.8 * s), new THREE.MeshBasicMaterial({ map: mouthTex(world, seed), transparent: true, opacity: 0, depthWrite: false, fog: true }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI + (seed - 2) * 0.2; m.position.set(x, where === 'creek' ? -0.01 : 0.014, z); m.renderOrder = 2; m.visible = false; m.userData.where = where;
    g.add(m); mouths.push(m);
  };
  puddles.forEach((p, i) => mk(p.x, p.z, p.r * 0.95, i + 1, 'puddle'));
  [-7, -3, 1.5, 6, 9.5].forEach((x, i) => mk(X(x), 12.6 + (i % 2) * 0.9, 1.2, i, 'creek'));
  // Bernie's flashlight: present from build so the light count never changes
  const flash = new THREE.SpotLight(0xfff0d0, 0, 14, 0.42, 0.6, 1.4);
  flash.position.set(X(0), 1.3, -12); flash.target.position.set(X(0), 0, -6); flash.castShadow = false;
  g.add(flash, flash.target);
  world.scene.add(g);
  const V = (x, y, z) => new THREE.Vector3(X(x), y, z);
  return {
    group: g, colliders: cols, mouths, puddles, shovel, warm, flash, mouthTex: mouthTex(world, 2),
    water: { x0: X(-15), x1: X(15), z: 11.6 },
    spots: { spawn: V(0, 0, -13.2), exit: V(0, 1.1, -14.4), shovel: V(2.4, 0.8, 2.1), foundation: V(-3, 0.6, 2.5), creek: V(0, 0.6, 11.2) }
  };
}
