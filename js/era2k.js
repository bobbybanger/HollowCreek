// GRAVE SHIFT 3D — October 2005 art pass (Jamal's assets-p2/era-2000s).
// Swaps the 1970s procedural pieces for the 2005 props (pumps, canopy, pole sign, CRT monitors, DVR box, CCTV domes,
// POS register, cigarette rack, lottery, coffee station, cappuccino, roller grill, glass coolers, DVD spinner, ATM,
// payphone, squeegees, clock radio), the 1K PBR surface sets and the 2005 posters. Old geometry is hidden, never removed,
// and its colliders stay, so nothing about collision / nav / chores changes. Every step is best-effort.
import * as THREE from 'three';

const DEG = Math.PI / 180;
const BASE = 'assets/era2k/';

function hide(list){ (list || []).forEach(o => { if(o) o.visible = false; }); }
// the hose mesh ends short of the holstered nozzle, so the handle reads as floating. Pull each nozzle onto the nearest hose vertex.
function joinNozzles(root){
  root.updateMatrixWorld(true);
  const v = new THREE.Vector3(), best = new THREE.Vector3(), target = new THREE.Vector3();
  for(const side of ['L', 'R']){
    const hose = root.getObjectByName('hose_' + side), noz = root.getObjectByName('nozzle_' + side);
    if(!hose || !noz) continue;
    let mesh = hose.isMesh ? hose : null;
    if(!mesh) hose.traverse(n => { if(!mesh && n.isMesh) mesh = n; });
    const attr = mesh && mesh.geometry && mesh.geometry.attributes.position;
    if(!attr) continue;
    mesh.updateWorldMatrix(true, false);
    noz.getWorldPosition(target);
    let bestD = Infinity;
    for(let i = 0; i < attr.count; i++){
      v.fromBufferAttribute(attr, i).applyMatrix4(mesh.matrixWorld);
      const d = v.distanceToSquared(target);
      if(d < bestD){ bestD = d; best.copy(v); }
    }
    const parent = noz.parent; parent.updateWorldMatrix(true, false);
    parent.worldToLocal(best);
    noz.position.copy(best);
    noz.position.y -= 0.07;
  }
}
function mats(o){ const out = []; o.traverse(n => { if(!n.isMesh) return; (Array.isArray(n.material) ? n.material : [n.material]).forEach(m => out.push({ n, m })); }); return out; }

export async function applyEra2k(w){
  const S = w.scene, Q = w.Q, lo = Q.models === 'lo';
  const cache = {};
  const load = (id) => cache[id] ||= w.gltf.loadAsync(`${BASE}props/${id}.glb`).then(g => g.scene).catch(e => { console.warn('era2k prop', id, e && e.message); return null; });
  const put = async (id, x, y, z, ry = 0, o = {}) => {
    const src = await load(id); if(!src) return null;
    const g = src.clone(true); g.position.set(x, y, z); g.rotation.y = ry; if(o.s) g.scale.setScalar(o.s);
    g.traverse(n => { if(n.isMesh){ n.castShadow = !!o.cast && !lo; n.receiveShadow = true; n.layers.enable(1); n.layers.enable(2); n.layers.enable(5); } });
    S.add(g); if(o.collide){ const [hx, hz] = o.collide; w.colliders.push({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz }); }
    return g;
  };
  w.era2k = { props: {} };
  const P = w.era2k.props;
  const jobs = [];

  /* ---------- forecourt ---------- */
  // canopy (same 22 x 10.4 m footprint and slab height as the procedural one; posts keep their colliders)
  jobs.push(put('canopy-2005', 0, 0, 0, 0, { cast: true }).then(g => { if(!g) return; P.canopy = g; hide(w.oldCanopy);
    w.canopyPanels = []; g.traverse(n => { if(!n.isMesh) return; const m = n.material;
      if(/canopy_lamp/.test(m.name)){ m.toneMapped = false; m.emissive = new THREE.Color(0xffc45a); m.emissiveIntensity = 2.0; if(!w.canopyPanels.includes(m)){ w.canopyPanels.push(m); w.flickerables.push({ mat: m, base: 2.0, kind: 'static' }); } }
      if(/fascia_lit/.test(m.name)){ m.emissiveIntensity = 0.6; if(!(w.poleSignMats || []).includes(m)){ (w.poleSignMats ||= []).push(m); w.flickerables.push({ mat: m, base: 0.6, kind: 'sign' }); } } }); }));
  // pumps: two-sided, faces toward the lanes (rotate 90 deg about Y)
  (w.pumps || []).forEach(([x, z], i) => jobs.push(put('pump-2005', x, 0.16, z, Math.PI / 2, { cast: true }).then(g => { if(!g) return; (P.pumps ||= []).push(g);
    if(w.pumpGroups && w.pumpGroups[i]) w.pumpGroups[i].visible = false;
    g.traverse(n => { if(n.isMesh && /header_sign/.test(n.material.name)){ n.material.depthWrite = false; n.renderOrder = 3; } });
    joinNozzles(g); })));
  [-7, 0, 7].forEach(x => jobs.push(put('squeegee-station-2005', x, 0.16, 12.2, 0)));
  // pole sign (cabinet at y 10.8, same as before)
  jobs.push(put('pole-sign-2005', 12.8, 0, 20.2, -0.35, { cast: true }).then(g => { if(!g) return; P.pole = g; hide(w.oldPole);
    w.poleSignMats = (w.poleSignMats || []).filter(m => !(w.oldPole || []).some(o => o.material === m || (Array.isArray(o.material) && o.material.includes(m))));
    mats(g).forEach(({ m }) => { if(/sign_face/.test(m.name)){ m.emissiveIntensity = 1.4; w.poleSignMats.push(m); w.flickerables.push({ mat: m, base: 1.4, kind: 'sign' }); w.neonMat = m; } }); }));
  // payphone inside the booth (replaces the grey box)
  jobs.push(put('payphone-2005', -12.0, 1.0, 5.45, 0));

  /* ---------- counter / clerk zone ---------- */
  jobs.push(put('pos-register-2005', -3.2, 1.0, -0.12, Math.PI * 0.92, { cast: true }).then(g => { if(!g) return; P.register = g;
    if(w.register) w.register.visible = false;
    g.traverse(n => { if(/^pole/.test(n.name)) n.visible = false; }); }));   // our VFD (inventory.js) stays the pole display
  jobs.push(put('lottery-terminal-2005', -3.95, 1.0, 0.08, 0));
  jobs.push(put('energy-drinks-2005', -4.75, 1.02, 0.18, 0).then(g => { if(!g) return;
    let k = 0; g.traverse(n => { if(!n.isMesh || !n.material) return; n.material.polygonOffset = true; n.material.polygonOffsetFactor = -1 - (k % 3); n.material.polygonOffsetUnits = -1; k++; }); }));
  jobs.push(put('clock-radio-2005', -8.1, 1.0, -0.15, Math.PI).then(g => { if(!g) return; P.radio = g; if(w.radio) w.radio.visible = false; }));
  jobs.push(put('cappuccino-machine-2005', -8.75, 1.0, 0.0, 0, { cast: true }));
  jobs.push(put('roller-grill-2005', -7.95, 1.0, 0.05, 0));
  // cigarette rack: floor unit in front of the back cabinet, facing the counter
  jobs.push(put('cigarette-rack-2005', -6.0, 0, -2.62, 0, { cast: true, collide: [0.9, 0.16] }));
  // CRT bank + DVR box on the west-wall shelf; the screen meshes take over the CCTV feeds
  w.crtScreens = w.crtScreens || [];
  [[-1.5, 1.12], [-2.1, 1.12], [-1.5, 1.62], [-2.1, 1.62]].forEach(([z, y], i) => jobs.push(put('monitor-crt-15in-2005', -9.12, y, z, Math.PI / 2, { s: 0.98 }).then(g => { if(!g) return;
    (P.monitors ||= [])[i] = g; const scr = g.getObjectByName('screen');
    if(scr && scr.isMesh){ const old = w.crtScreens[i]; if(old) old.visible = false; if(w.tvs && w.tvs[i]) w.tvs[i].visible = false;
      scr.layers.set(1); w.crtScreens[i] = scr; } })));
  jobs.push(put('dvr-box-2005', -9.12, 0.9, -1.8, Math.PI / 2).then(g => { if(!g) return; P.dvr = g;
    g.traverse(n => { if(n.isMesh && /led_rec/.test(n.name)) w.dvrRecLed = n; }); }));
  // CCTV domes for the two interior cameras (the exterior ones keep their box housings)
  (w.cams || []).filter(c => c.id === 'store' || c.id === 'back').forEach(c => jobs.push(put('cctv-dome-2005', c.pos[0], (w.H || 3.1) - 0.16, c.pos[2], 0).then(g => { if(g) hide(c.housing); })));

  /* ---------- sales floor ---------- */
  // coffee run -> 2005 coffee station (its own counter + airpots), facing the floor
  jobs.push(put('coffee-station-2005', -1.1, 0, 0.62, 0, { cast: true }).then(g => { if(!g) return; P.coffee = g; hide((w.oldCoffee || []).filter(o => o !== w.coffeeSign)); }));
  // glass coolers against the back-of-house wall (hide anchors for the p2 hide module)
  jobs.push(put('cooler-3door-2005', -2.2, 0, -5.9, 0, { cast: true, collide: [1.17, 0.5] }).then(g => { if(g){ P.cooler3 = g; glass(g); } }));
  jobs.push(put('cooler-2door-2005', -7.8, 0, -5.9, 0, { cast: true, collide: [0.78, 0.5] }).then(g => { if(g){ P.cooler2 = g; glass(g); if(w.freezer) w.freezer.visible = false; } }));
  jobs.push(put('dvd-spinner-2005', 8.55, 0, 2.15, 0, { collide: [0.34, 0.34] }).then(g => { if(g) P.spinner = g; }));
  jobs.push(put('atm-2005', 6.95, 0, 2.6, Math.PI, { cast: true, collide: [0.28, 0.27] }));

  function glass(g){ // alpha-blended cooler glass: no depth write, drawn after the shelves (mobile sorting)
    g.traverse(n => { if(!n.isMesh) return; const m = n.material; if(/glass/.test(m.name) || m.transparent){ m.transparent = true; m.depthWrite = false; n.renderOrder = 2; } });
  }

  /* ---------- posters (Jamal's 2005 PNGs) ---------- */
  const tl = new THREE.TextureLoader();
  const png = (f) => { const t = tl.load(`${BASE}2d/posters/${f}.png`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Q.aniso; return t; };
  const swap = { ENERGY: 'poster-energy', COLA: 'poster-lottery', OCT: 'calendar-oct-2005', 'NO SHIRT': 'notice-cameras', ANTIFREEZE: 'poster-help-wanted' };
  Object.entries(swap).forEach(([k, f]) => { const m = w.posters && w.posters[k]; if(!m) return; m.material.map = png(f); m.material.needsUpdate = true; });
  if(w.posters && w.posters.ANTIFREEZE) w.posters.ANTIFREEZE.position.x = -5.3;  // the 3-door cooler sits where it hung
  const decal = (f, wd, ht, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshStandardMaterial({ map: png(f), roughness: 0.8 })); m.position.set(x, y, z); m.rotation.y = ry; S.add(m); return m; };
  decal('poster-hotfood', 0.5, 0.75, 0.3, 1.9, -6.38, 0);
  decal('notice-prepay', 0.6, 0.3, 4.6, 1.75, 3.04, 0);          // on the front door glass, readable from the lot
  decal('notice-no-loitering', 0.4, 0.6, 7.0, 1.6, 3.13, 0);     // outside face of the front wall
  decal('poster-lost-dog', 0.34, 0.5, -2.7, 1.55, 3.13, 0);
  decal('notice-id', 0.3, 0.45, -4.2, 1.5, 0.37, 0);             // counter front, customer side
  decal('price-rail-tobacco', 1.8, 0.11, -6.0, 2.45, -2.45, 0);

  /* ---------- 2005 surfaces (1K PBR: diff sRGB, nor + ARM linear; low quality keeps diffuse only) ---------- */
  const T = (f, srgb, rep) => { const t = tl.load(`${BASE}tex/${f}`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Q.aniso; if(srgb) t.colorSpace = THREE.SRGBColorSpace; if(rep) t.repeat.set(rep, rep); return t; };
  const NOR_PNG = new Set(['floor_vct_checker_2005', 'counter_laminate_2005', 'ceiling_tile_2x2_2005']);
  const setPBR = (m, id, rep = 1, o = {}) => { if(!m) return;
    m.map = T(`${id}_diff_1k.jpg`, true, rep); m.color = new THREE.Color(o.color ?? 0xffffff);
    if(!lo){ m.normalMap = T(`${id}_nor_gl_1k.${NOR_PNG.has(id) ? 'png' : 'jpg'}`, false, rep);
      if(!o.noArm){ const a = T(`${id}_arm_1k.jpg`, false, rep); m.roughnessMap = a; m.metalnessMap = a; m.aoMap = a; m.roughness = 1; m.metalness = 1; } else { m.roughnessMap = null; m.metalnessMap = null; m.aoMap = null; m.roughness = o.rough ?? 0.85; m.metalness = 0; } }
    else { m.normalMap = null; m.roughnessMap = null; m.metalnessMap = null; m.aoMap = null; m.roughness = o.rough ?? 0.8; m.metalness = 0; }
    m.needsUpdate = true; };
  const M = w.mats || {};
  setPBR(M.floorM, 'floor_vct_checker_2005', 1.6 / 1.22, { color: 0xb8b8b0 });     // floor UVs are 1.6 m per unit; one VCT repeat = 1.22 m
  setPBR(M.ceilM, 'ceiling_tile_2x2_2005', 1.6 / 1.22, { noArm: true, rough: 0.95, color: 0xd0ccc0 });
  setPBR(M.plaster, 'wall_painted_cream_2005', 1, { color: 0xd8d4c8 });
  setPBR(M.tiles, 'wall_restroom_tile_2005', 1);
  setPBR(M.boh, 'floor_quarry_backroom_2005', 1);
  setPBR(M.counterTop, 'counter_laminate_2005', 1);
  if(M.counterTop && M.counterTop.map) M.counterTop.map.repeat.set(4, 0.6);
  setPBR(M.mat, 'floor_rubber_mat_2005', 1, { color: 0x666666 });

  await Promise.all(jobs);
  w.era2k.loaded = Object.keys(P);
  return w.era2k;
}
