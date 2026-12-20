import { beginEmergence, tickEmergence, endEmergence, updateTrueForms, EMERGE } from './trueform.js';
// Shared distortion kit (CREATURES.md §2): true forms built at runtime on the existing rig. No new shader programs:
// K3 darkens the actor's own (already per-actor cloned) materials; K1 scales bones; K4 steps the mixer; K6 is one pooled quad.
import * as THREE from 'three';
const _q = new THREE.Quaternion(), _ax = new THREE.Vector3(0, 0, 1);
let silTex = null, silMat = null;
function silhouette(){ if(silMat) return silMat; const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.15, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,.9)'); g.fillStyle = gr;
  g.beginPath(); g.ellipse(32, 30, 9, 13, 0, 0, Math.PI * 2); g.fill(); g.fillRect(24, 40, 16, 216); g.fillRect(14, 50, 6, 150); g.fillRect(44, 50, 6, 150);
  silTex = new THREE.CanvasTexture(c); silMat = new THREE.MeshBasicMaterial({ map: silTex, transparent: true, depthWrite: false, fog: true }); return silMat; }
// batch 2: one shared 256x128 atlas of face cards (8 cards, drawn once on a canvas), one shared blob texture.
let faceTex = null;
function faceAtlas(){ if(faceTex) return faceTex; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  for(let i = 0; i < 8; i++){ const x = (i % 4) * 64, y = Math.floor(i / 4) * 64; g.save(); g.translate(x, y);
    g.fillStyle = i === 5 ? '#cdbf9a' : '#b9b3a6'; g.beginPath(); g.ellipse(32, 32, 20, 27, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0b0b0c';
    if(i === 1){ g.fillStyle = '#c9c3b6'; g.fillRect(8, 8, 48, 48); g.fillStyle = '#0b0b0c'; }            // blank
    if(i === 0 || i === 2 || i === 4 || i === 7){ g.beginPath(); g.ellipse(24, 26, 3, 4, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(40, 26, 3, 4, 0, 0, 7); g.fill(); }
    if(i === 0){ g.beginPath(); g.ellipse(32, 44, 17, 6, 0, 0, 7); g.fill(); }                               // too-wide smile
    if(i === 2){ g.beginPath(); g.ellipse(32, 45, 8, 11, 0, 0, 7); g.fill(); }                               // open mouth
    if(i === 3){ g.fillStyle = '#6e675c'; for(let k = 0; k < 9; k++) g.fillRect(12 + (k * 13) % 38, 14 + (k * 7) % 36, 9, 7); } // smeared
    if(i === 4){ g.strokeStyle = '#3a1d1d'; g.lineWidth = 2; g.beginPath(); g.moveTo(10, 50); g.lineTo(30, 30); g.lineTo(52, 46); g.stroke(); g.font = 'bold 11px sans-serif'; g.fillStyle = '#3a1d1d'; g.fillText('NAME', 14, 22); } // scrawled
    if(i === 6){ g.fillStyle = '#8d867a'; for(let k = 0; k < 6; k++){ g.beginPath(); g.ellipse(18 + (k % 3) * 14, 22 + Math.floor(k / 3) * 18, 6, 8, 0, 0, 7); g.fill(); } } // patchwork
    if(i === 7){ g.fillStyle = '#1c1c22'; g.fillRect(12, 30, 40, 3); }                                     // lag line
    g.restore(); }
  faceTex = new THREE.CanvasTexture(c); faceTex.colorSpace = THREE.SRGBColorSpace; return faceTex; }
const FACE_CARD = { headCounter: 0, nameScrawl: 4, faceSmear: 3, patchworkFace: 6, mouthLoop: 2, stillSnap: 1, faceLag: 7, inkRuns: 1, threeInFog: 2 };
let blobTex = null;
function blob(){ if(blobTex) return blobTex; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); blobTex = new THREE.CanvasTexture(c); return blobTex; }
const STEPS = { hold: 0.3, shadowEnd: 1.1, stretchStart: 0.8, stretchEnd: 1.6, sting: 1.6, total: 2.4 };
export class RevealKit {
  constructor(eng){ this.eng = eng; this.active = []; this.busy = false; this.queue = []; this.forms = []; }
  // trigger: 'failed' | 'bold' | 'attack'. Resolves when the reveal has played (≤ 2.4 s).
  play(a, type, trigger, opts = {}){
    if(!a || !a.root || a._revealing) return Promise.resolve(false);
    if(opts.noReveal) return Promise.resolve(false); // charter guard (church, H-texts, plate scene)
    return new Promise(res=>{ const job = { a, type, trigger, t: 0, res, step: 0, opts, reduced: !(this.eng.settings && this.eng.settings.fx !== false) };
      if(this.busy){ this.queue.push(job); return; } this.start(job); });
  }
  start(job){ const a = job.a; this.busy = true; a._revealing = true; a.creatureRevealed = true; a.path = []; a.legs = [];
    job.mats = []; a.model && a.model.traverse(n=>{ if(n.isMesh && n.material && !Array.isArray(n.material) && n.material.color) job.mats.push({ m: n.material, c: n.material.color.clone(), e: n.material.emissive ? n.material.emissive.clone() : null }); });
    const fb = (re)=>{ let f = null; a.model && a.model.traverse(n=>{ if(!f && n.isBone && re.test(n.name)) f = n; }); return f; };
    job.bones = [[fb(/neck/i), 1.7], [fb(/(left|l_|_l$).*(upper)?arm|upperarm.?l|arm_?l/i), 1.35], [fb(/(right|r_|_r$).*(upper)?arm|upperarm.?r|arm_?r/i), 1.35], [fb(/forearm.?l|lowerarm.?l|left.?forearm/i), 1.3], [fb(/forearm.?r|lowerarm.?r|right.?forearm/i), 1.3]].filter(b=>b[0]).map(([b, s])=>({ b, s, y: b.scale.y }));
    job.base = a.root.position.clone(); job.ts = a.mixer ? a.mixer.timeScale : 1; if(a.mixer) a.mixer.timeScale = 0;
    const tw = job.type.trueForm && job.type.trueForm.twist, kit = (job.type.trueForm && job.type.trueForm.kit) || [];
    if(kit.includes('silhouette')){ const q = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 3.4), silhouette()); q.position.copy(a.root.position).add(new THREE.Vector3(0, 1.7, -0.6).applyAxisAngle(new THREE.Vector3(0,1,0), a.root.rotation.y)); q.rotation.y = a.root.rotation.y; q.material = silhouette(); q.renderOrder = 2; this.eng.world.scene.add(q); job.sil = q; q.scale.set(1, 0.01, 1); }
    if(kit.includes('puddle')){ const p = new THREE.Mesh(new THREE.CircleGeometry(0.7, 20), new THREE.MeshStandardMaterial({ color: 0x0a0f12, roughness: 0.05, metalness: 0.2 })); p.rotation.x = -Math.PI/2; p.position.copy(a.root.position).setY(0.012); p.scale.setScalar(0.3); this.eng.world.scene.add(p); job.puddle = p; }
    job.twist = tw; job.kit = kit; job.extra = [];
    const scene = this.eng.world.scene, base = a.root.position;
    if(tw in FACE_CARD && a.model){ // K2 wrong face: one decal plane on the head bone, swapped in on a single frame
      let hb = null; a.model.traverse(n=>{ if(!hb && n.isBone && /head/i.test(n.name)) hb = n; });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.3), new THREE.MeshBasicMaterial({ map: faceAtlas(), transparent: true, depthWrite: false }));
      const card = FACE_CARD[tw], uv = m.geometry.attributes.uv; const u0 = (card % 4) / 4, v0 = 1 - (Math.floor(card / 4) + 1) / 2;
      for(let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) / 4, v0 + uv.getY(i) / 2);
      m.visible = false; m.position.set(0, 0.1, 0.12); m.renderOrder = 3;
      if(tw === 'faceSmear') m.scale.x = 1.6;
      (hb || a.root).add(m); if(!hb) m.position.set(0, 1.62, 0.14); job.face = m; }
    if(tw === 'shadowStands' || tw === 'personShadow' || tw === 'wetLegs'){ const b = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.9), new THREE.MeshBasicMaterial({ map: blob(), transparent: true, depthWrite: false }));
      b.rotation.x = -Math.PI / 2; b.position.copy(base).setY(0.015); b.position.x += 0.5; scene.add(b); job.extra.push(b); job.blob = b; }
    if(tw === 'coinsFall'){ const cg = new THREE.CylinderGeometry(0.035, 0.035, 0.006, 8), cm = new THREE.MeshStandardMaterial({ color: 0x9a9a92, metalness: 0.6, roughness: 0.4 });
      job.coins = []; for(let i = 0; i < 6; i++){ const cn = new THREE.Mesh(cg, cm); cn.position.copy(base).add(new THREE.Vector3((i % 2 ? 0.32 : -0.32), 0.9 - i * 0.12, 0.05)); scene.add(cn); job.extra.push(cn); job.coins.push(cn); } }
    if(tw === 'threeInFog'){ job.choir = []; for(let i = 0; i < 3; i++){ const q = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.3), silhouette()); q.position.copy(base).add(new THREE.Vector3((i - 1) * 0.9, 0.65, -1.6 - (i % 2) * 0.5)); q.material = silhouette(); scene.add(q); job.extra.push(q); job.choir.push(q); } }
    if(tw === 'sepia') job.sepia = true;
    if(tw === 'blueRecoil'){ const q = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), new THREE.MeshBasicMaterial({ color: 0x7fa7c9, transparent: true, opacity: 0.0, depthWrite: false })); q.position.copy(base).add(new THREE.Vector3(0, 1.2, 0.9)); scene.add(q); job.extra.push(q); job.blue = q; }
    job.intensity = job.opts.intensity == null ? 1 : job.opts.intensity;
    // TRUE FORM: a separate monster model rips out of the human disguise (js/creatures/trueform.js)
    if(job.intensity >= 1 && !a._trueForm){ try{ job.emerge = beginEmergence(this.eng.world.scene, a, (job.type && job.type.id) || ''); }catch(e){ console.warn('trueform', e && e.message); } }
    this.active.push(job);
    if(this.eng.audio && this.eng.audio.duck) this.eng.audio.duck(-12, STEPS.total);
  }
  tick(dt){
    if(!this.active.length && this.forms.length) this.updateForms();
    for(let i = this.active.length - 1; i >= 0; i--){ const j = this.active[i], a = j.a; j.t += dt; const t = j.t;
      const alive = !!a.root.parent;
      if(alive && t > STEPS.hold){
        // K3 shadow skin: albedo drains toward near-black
        const k = Math.min(1, (t - STEPS.hold) / (STEPS.shadowEnd - STEPS.hold)); for(const m of j.mats){ m.m.color.copy(m.c).multiplyScalar(1 - 0.88 * k); if(m.e) m.m.emissive.copy(m.e).multiplyScalar(1 - k); }
        // K4 glitch motion: animation sampled at 8 fps with 1-2 cm jitter (no jitter with reduced motion)
        j.step += dt; if(a.mixer && j.step >= 0.125){ j.step = 0; a.mixer.timeScale = 1; a.mixer.update(j.twist === 'skip' && Math.random() < 0.4 ? -0.5 : 0.125); a.mixer.timeScale = 0; }
        if(!j.reduced){ a.root.position.set(j.base.x + (Math.random() - 0.5) * 0.03, j.base.y, j.base.z + (Math.random() - 0.5) * 0.03); }
        // K5 wrong joint: head rolls past what a person can do (revealed actors only)
        if(a.head && t > 0.9){ const roll = Math.min(1, (t - 0.9) / 0.8) * 1.7; a.head.quaternion.multiply(_q.setFromAxisAngle(_ax, roll * dt * 2)); if(a._lastQ) a._lastQ.copy(a.head.quaternion); }
      }
      if(alive && t > STEPS.stretchStart){ const k = Math.min(1, (t - STEPS.stretchStart) / (STEPS.stretchEnd - STEPS.stretchStart)); for(const b of j.bones) b.b.scale.y = b.y * (1 + (b.s - 1) * k); }
      if(j.sil){ const k = Math.min(1, t / 1.2); j.sil.scale.y = k; j.sil.material.opacity = 0.9 * k; }
      if(j.puddle){ j.puddle.scale.setScalar(0.3 + Math.min(1, t / 1.6) * 1.2); }
      if(alive && j.twist === 'cameraOnly' && t > 1.2 && !j.camOnly){ j.camOnly = true; a.model.traverse(n=>{ if(n.isMesh) n.layers.set(2); }); } // LAYER.CCTV: gone from the room, still on the tape
      if(alive && j.twist === 'betweenFrames' && t > 1.2){ a.root.visible = Math.floor(t * 8) % 2 === 0; }
      if(alive && j.twist === 'frost' && this.eng.actors && Math.random() < dt * 6){ const p = a.root.position; this.eng.actors.breath(new THREE.Vector3(p.x, 1.6, p.z), new THREE.Vector3(Math.random() - 0.5, 0.3, Math.random() - 0.5).normalize()); }
      if(alive && t > STEPS.hold) this.twistTick(j, t, dt);
      if(j.face && t >= STEPS.stretchStart) j.face.visible = true;   // K2: a cut, not a fade
      if(!j.stung && t >= STEPS.sting){ j.stung = true; if(j.intensity >= 1) try{ this.eng.onRevealSting && this.eng.onRevealSting(j); }catch(e){} }
      if(j.emerge && alive){ try{ tickEmergence(j.emerge, t, dt); }catch(e){ if(!j.emergeErr){ j.emergeErr = true; console.warn('trueform tick', e && e.message); } } }
      this.updateForms();
      if(t >= (j.emerge ? EMERGE.total : j.reduced ? 1.2 : STEPS.total) || !alive){ this.finish(j); this.active.splice(i, 1); }
    }
  }
  // batch 2 twists (CREATURES.md §5). Only revealed actors are touched; humans never show these.
  twistTick(j, t, dt){ const a = j.a, tw = j.twist, k = Math.min(1, (t - STEPS.hold) / 1.3);
    if(j.sepia) for(const m of j.mats){ m.m.color.r = Math.min(1, m.m.color.r * (1 + 0.25 * k)); m.m.color.b *= (1 - 0.35 * k); }
    switch(tw){
      case 'snapCloser': case 'stillSnap': // one snap from rest to closer in a single frame
        if(!j.snapped && t > 1.2){ j.snapped = true; const cam = this.eng.camera.position; const dx = cam.x - j.base.x, dz = cam.z - j.base.z, d = Math.hypot(dx, dz) || 1; const m = Math.min(tw === 'stillSnap' ? 2 : 1.2, Math.max(0, d - 0.9));
          j.base.x += dx / d * m; j.base.z += dz / d * m; a.root.position.x = j.base.x; a.root.position.z = j.base.z; } break;
      case 'headCounter': // the head keeps facing the camera while the body turns away
        if(!j.hy0) j.hy0 = a.root.rotation.y; a.root.rotation.y = j.hy0 + k * 1.4; if(a.head){ const cam = this.eng.camera.position; a.faceYaw = Math.atan2(cam.x - a.root.position.x, cam.z - a.root.position.z); } break;
      case 'walkBackwards': if(!j.rz0) j.rz0 = a.root.rotation.y; a.root.rotation.y = j.rz0 + Math.PI * k; a.root.position.z = j.base.z - 0.6 * k; break;
      case 'looseSkin': if(a.model){ if(j.my0 == null) j.my0 = a.model.position.y; a.model.position.y = j.my0 - 0.04 * k; } break;
      case 'wetLegs': if(j.blob){ j.blob.position.x = j.base.x + 0.5 - 1.2 * k; j.blob.scale.set(1, 1 + k, 1); } break;
      case 'shadowStands': if(j.blob){ j.blob.rotation.x = -Math.PI / 2 + k * Math.PI / 2; j.blob.position.y = 0.015 + k * 0.9; a.root.scale.y = 1 - 0.55 * k; } break;
      case 'personShadow': if(j.blob){ j.blob.scale.set(0.6 + 0.3 * k, 1.4, 1); } break;
      case 'coinsFall': if(j.coins) j.coins.forEach((c, i)=>{ c.position.y -= dt * (0.5 + i * 0.05); if(c.position.y < 0.01) c.position.y = 0.9; }); break;
      case 'threeInFog': if(j.choir) j.choir.forEach((q, i)=>{ q.position.z += dt * 0.25; q.lookAt(this.eng.camera.position.x, q.position.y, this.eng.camera.position.z); }); break;
      case 'blueRecoil': if(j.blue){ j.blue.material.opacity = 0.35 * k; j.blue.lookAt(this.eng.camera.position.x, j.blue.position.y, this.eng.camera.position.z); } a.root.position.z = j.base.z - 0.5 * k; break;
      case 'outNoDoor': a.root.position.y = j.base.y + Math.sin(k * Math.PI) * 0.15; break;
      case 'mouthLoop': case 'countingFingers': case 'keepsEating': if(!j.reduced && a.head && tw === 'mouthLoop') a.head.rotation.x = Math.sin(t * 18) * 0.08; break;
      case 'faceLag': if(j.face) j.face.position.x = Math.sin(t * 4) * 0.02; break;
      case 'nameScrawl': case 'inkRuns': if(j.face && tw === 'inkRuns') j.face.position.y -= dt * 0.01; break;
    }
  }
  updateForms(){ if(this.forms.length){ const keep = []; for(const E of this.forms){ if(E.a.root.parent) keep.push(E); else if(E.holder.parent) E.holder.parent.remove(E.holder); } this.forms = keep; updateTrueForms(this.forms, performance.now() / 1000); } }
  finish(j){ const a = j.a; if(a.mixer) a.mixer.timeScale = j.ts; a.root.visible = true; a._revealing = false;
    if(j.emerge){ try{ if(a.root.parent){ endEmergence(j.emerge); this.forms.push(j.emerge); } else { j.emerge.holder.parent && j.emerge.holder.parent.remove(j.emerge.holder); } }catch(e){ console.warn('trueform end', e && e.message); } }
    if(j.sil){ j.sil.parent && j.sil.parent.remove(j.sil); j.sil.geometry.dispose(); }
    if(j.face){ j.face.parent && j.face.parent.remove(j.face); j.face.geometry.dispose(); j.face.material.dispose(); }
    for(const e of j.extra || []){ e.parent && e.parent.remove(e); e.geometry.dispose(); }
    if(j.twist === 'shadowStands') a.root.scale.y = 1;
    if(j.twist === 'headCounter' && j.hy0 != null) a.root.rotation.y = j.hy0;
    if(j.twist === 'walkBackwards' && j.rz0 != null) a.root.rotation.y = j.rz0;
    if(j.twist === 'looseSkin' && j.my0 != null && a.model) a.model.position.y = j.my0;
    if(j.puddle){ const p = j.puddle; setTimeout(()=>{ p.parent && p.parent.remove(p); p.geometry.dispose(); p.material.dispose(); }, 6000); }
    this.busy = false; j.res(true); const n = this.queue.shift(); if(n) this.start(n); }
}
