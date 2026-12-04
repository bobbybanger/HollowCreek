// HOLLOW CREEK: Miss Bernie (about 52, church/diner, 2005). Built on the shared CC0 Quaternius rig (female-denim from assets-p2) and its clips:
// recolored (plum cardigan, navy slacks, deep brown skin), original hair hidden, then dressed with bone-attached props:
// gold gele-style headwrap, silver-streaked hair, reading glasses on a chain, a cream half-apron, a purse on the forearm, and a foil-covered plate.
import * as THREE from 'three';
import { textTex } from './identity.js';

export const BERNIE_ID = { m:'woman', h:1.62, w:1.07, skin:0x6b4532, hair:0x4a4440, top:0x4a1830, bottom:0x2a121c, shoes:0x17120f, bernie:true };
const mat = (c, r = 0.8, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color:c, roughness:r }, extra));

export function dressBernie(A, a){
  const body = a.model, root = a.root; root.updateMatrixWorld(true);
  const bone = (re) => A.findBone(body, re);
  const T = THREE.Vector3;
  const wp = (b) => b.getWorldPosition(new T());
  const S = a.H / 1.64;                                                      // rig height ratio
  const head = bone(/^Head$/), spine = bone(/^spine_03$/), pelvis = bone(/^pelvis$/), lowL = bone(/^lowerarm_l$/), handR = bone(/^hand_r$/), spine1 = bone(/^spine_01$/);
  // original hair (buns) goes under the wrap: hidden; eyebrows stay
  body.traverse(n => { if(/Hair/i.test(n.name)) n.visible = false; if(n.isMesh) n.userData.keep = true; });
  const parts = [];
  const world = new THREE.Group(); root.add(world);                           // build in root space (bind pose), then attach to bones
  const hp = wp(head).sub(root.position);                                     // head bone origin in root space
  const c = hp.clone().add(new T(0, 0.103 * S, 0.0));                         // head center
  // --- hair (silver-streaked, tucked under the wrap) ---
  const hairCol = mat(0x4a4642, 0.85), hairGrey = mat(0x8c8a86, 0.85);
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.1 * S, 20, 12, Math.PI, Math.PI, 0, Math.PI * 0.64), hairCol); hairBack.position.copy(c); hairBack.scale.set(1.0, 1.0, 1.05); parts.push([head, hairBack]);
  const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.098 * S, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.38), hairCol); hairTop.position.copy(c); hairTop.scale.set(1.0, 1.02, 1.08); parts.push([head, hairTop]);
  [-1, 1].forEach(sd => { const st = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045 * S, 0.06 * S, 2, 6), hairGrey); st.position.copy(c).add(new T(sd * 0.075 * S, 0.045 * S, 0.055 * S)); st.rotation.set(0.5, 0, -sd * 0.7); parts.push([head, st]); });
  // --- headwrap: patterned gold cloth, a snug dome plus a twisted band and a side knot ---
  const wrapTex = textTex(128, 128, (g, w, h) => { g.fillStyle = '#c99a3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a3a24'; g.lineWidth = 6; for(let i = -h; i < w + h; i += 22){ g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
    g.fillStyle = 'rgba(255,240,200,0.5)'; for(let i = 0; i < 24; i++){ g.fillRect((i * 37) % w, (i * 53) % h, 3, 3); } });
  wrapTex.wrapS = wrapTex.wrapT = THREE.RepeatWrapping; wrapTex.repeat.set(2, 1.5);
  const wrapM = mat(0xffffff, 0.9, { map:wrapTex, side:THREE.DoubleSide });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.106 * S, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), wrapM); dome.position.copy(c).add(new T(0, 0.004 * S, -0.012 * S)); dome.scale.set(1.0, 1.0, 1.1); parts.push([head, dome]);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.098 * S, 0.0135 * S, 8, 28), wrapM); band.rotation.x = Math.PI / 2; band.position.copy(c).add(new T(0, 0.03 * S, -0.012 * S)); band.scale.set(1.0, 1.12, 1.0); parts.push([head, band]);
  const band2 = band.clone(); band2.position.y += 0.022 * S; band2.scale.set(0.9, 1.05, 0.9); band2.rotation.z = 0.12; parts.push([head, band2]);
  { const k = new THREE.Mesh(new THREE.SphereGeometry(0.03 * S, 12, 8), wrapM); k.position.copy(c).add(new T(0.035 * S, 0.1 * S, -0.06 * S)); k.scale.set(1.2, 0.8, 1.0); parts.push([head, k]); const k2 = new THREE.Mesh(new THREE.SphereGeometry(0.022 * S, 10, 8), wrapM); k2.position.copy(c).add(new T(-0.015 * S, 0.108 * S, -0.055 * S)); parts.push([head, k2]); }
  // --- reading glasses (thin gold rims) + a beaded chain ---
  const gold = mat(0xb08a3a, 0.35, { metalness: 0.6 }), lens = mat(0xdce8ec, 0.05, { transparent:true, opacity:0.16 });
  const eyeY = c.y + 0.0, fz = c.z + 0.088 * S;
  [-1, 1].forEach(sd => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.0185 * S, 0.0022 * S, 6, 20), gold); r.position.set(c.x + sd * 0.031 * S, eyeY, fz); parts.push([head, r]);
    const l = new THREE.Mesh(new THREE.CircleGeometry(0.0175 * S, 16), lens); l.position.set(c.x + sd * 0.031 * S, eyeY, fz + 0.0005); parts.push([head, l]);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.003 * S, 0.003 * S, 0.1 * S), gold); arm.position.set(c.x + sd * 0.0635 * S, eyeY + 0.002, fz - 0.05 * S); parts.push([head, arm]); });
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.02 * S, 0.003 * S, 0.003 * S), gold); br.position.set(c.x, eyeY + 0.006 * S, fz); parts.push([head, br]);
  const chain = new THREE.Mesh(new THREE.TorusGeometry(0.095 * S, 0.0035 * S, 6, 30, Math.PI * 1.1), mat(0xd8cfa8, 0.5, { metalness:0.3 })); chain.rotation.set(0.15, 0, Math.PI * 0.95); chain.position.set(c.x, hp.y - 0.025 * S, hp.z + 0.01 * S); parts.push([spine, chain]);
  // --- earrings ---
  [-1, 1].forEach(sd => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.009 * S, 8, 6), mat(0xe8d28a, 0.3, { metalness:0.8 })); e.position.copy(c).add(new T(sd * 0.074 * S, -0.045 * S, 0.0)); parts.push([head, e]); });
  // --- cardigan sleeves (oatmeal knit) over the bare arms: tapered tubes bound to the arm bones, so they bend with every clip ---
  const knit = mat(0x8f8068, 1.0);
  const limb = (b0, b1, r0, r1) => { if(!b0 || !b1) return; const p0 = wp(b0).sub(root.position), p1 = wp(b1).sub(root.position), d = p1.clone().sub(p0), len = d.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1 * S, r0 * S, len * 1.02, 12, 1, true), knit); m.material.side = THREE.DoubleSide; m.position.copy(p0).add(p1).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new T(0, 1, 0), d.normalize()); parts.push([b0, m]); };
  ['l', 'r'].forEach(sd => { const ua = bone(new RegExp('^upperarm_' + sd + '$')), la = bone(new RegExp('^lowerarm_' + sd + '$')), hd = bone(new RegExp('^hand_' + sd + '$')); limb(ua, la, 0.052, 0.044); limb(la, hd, 0.046, 0.036); });
  // --- cream half-apron over the slacks, tied at the waist ---
  const wy = wp(spine1).y - root.position.y - 0.02 * S, px = wp(pelvis);
  const apronM = mat(0xece0c6, 0.9, { side:THREE.DoubleSide });
  const apron = new THREE.Mesh(new THREE.CylinderGeometry(0.165 * S, 0.2 * S, 0.5 * S, 20, 1, true, -Math.PI * 0.62, Math.PI * 1.24), apronM); apron.scale.set(1.0, 1.0, 0.86);
  apron.position.set(px.x, wy - 0.22 * S, px.z - root.position.z); apron.rotation.y = Math.PI * 0.0; parts.push([pelvis, apron]);
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.16 * S, 0.01 * S, 6, 24), apronM); tie.rotation.x = Math.PI / 2; tie.position.set(px.x, wy + 0.01 * S, px.z - root.position.z); tie.scale.set(1, 0.86, 1); parts.push([pelvis, tie]);
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.1 * S, 0.1 * S, 0.01 * S), mat(0xd4c7a8, 0.9)); pocket.position.set(px.x + 0.04 * S, wy - 0.22 * S, px.z - root.position.z + 0.185 * S); parts.push([pelvis, pocket]);
  // --- purse on the left forearm ---
  if(lowL){ const lp = wp(lowL), purse = new THREE.Group(); const pm = mat(0x1d1612, 0.55);
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.2 * S, 0.14 * S, 0.07 * S), pm); purse.add(bag);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.2 * S, 0.05 * S, 0.075 * S), mat(0x2a1e16, 0.5)); flap.position.y = 0.05 * S; purse.add(flap);
    const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.01 * S, 8, 6), gold); clasp.position.set(0, 0.03 * S, 0.04 * S); purse.add(clasp);
    const hnd = new THREE.Mesh(new THREE.TorusGeometry(0.06 * S, 0.006 * S, 6, 16, Math.PI), pm); hnd.position.y = 0.07 * S; purse.add(hnd);
    purse.position.copy(lp).sub(root.position).add(new T(-0.01 * S, -0.1 * S, 0.0)); purse.rotation.y = Math.PI / 2; parts.push([lowL, purse]); }
  // --- foil plate (shown while she carries it; the cutscene hands it to the counter) ---
  const plate = new THREE.Group(); a.plateProp = plate;
  const foil = mat(0xd9dcdf, 0.28, { metalness:0.85, emissive:0x1a1d20, emissiveIntensity:0.5 });
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 0.27), foil); plate.add(tray);
  const dome2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.23), foil); dome2.position.y = 0.035; plate.add(dome2);
  for(let i = 0; i < 5; i++){ const crimp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.008, 0.012), foil); crimp.position.set(0, 0.062, -0.09 + i * 0.045); plate.add(crimp); }
  const carry = body.getObjectByName('prop_carry_item');
  if(carry && carry.parent){ plate.position.copy(carry.position); plate.quaternion.copy(carry.quaternion); plate.position.y += 0.12; carry.parent.add(plate); a.plateHand = plate; }
  // attach everything built in root space to its bone (world transform preserved)
  parts.forEach(([b, m]) => { if(!b){ world.add(m); return; } world.add(m); });
  world.updateMatrixWorld(true);
  parts.forEach(([b, m]) => { if(b){ b.attach(m); } m.traverse(n => { if(n.isMesh){ n.castShadow = true; n.frustumCulled = false; } }); });
  root.remove(world);
  plate.traverse(n => { if(n.isMesh){ n.castShadow = true; n.frustumCulled = false; } });
  a.setPlateInHand = (on) => { plate.visible = !!on; };
  return a;
}
