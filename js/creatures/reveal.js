// Shared distortion kit (CREATURES.md §2): true forms built at runtime on the existing rig. No new shader programs:
// K3 darkens the actor's own (already per-actor cloned) materials; K1 scales bones; K4 steps the mixer; K6 is one pooled quad.
import * as THREE from 'three';
const _q = new THREE.Quaternion(), _ax = new THREE.Vector3(0, 0, 1);
let silTex = null, silMat = null;
function silhouette(){ if(silMat) return silMat; const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.15, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,.9)'); g.fillStyle = gr;
  g.beginPath(); g.ellipse(32, 30, 9, 13, 0, 0, Math.PI * 2); g.fill(); g.fillRect(24, 40, 16, 216); g.fillRect(14, 50, 6, 150); g.fillRect(44, 50, 6, 150);
  silTex = new THREE.CanvasTexture(c); silMat = new THREE.MeshBasicMaterial({ map: silTex, transparent: true, depthWrite: false, fog: true }); return silMat; }
const STEPS = { hold: 0.3, shadowEnd: 1.1, stretchStart: 0.8, stretchEnd: 1.6, sting: 1.6, total: 2.4 };
export class RevealKit {
  constructor(eng){ this.eng = eng; this.active = []; this.busy = false; this.queue = []; }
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
    job.twist = tw; this.active.push(job);
    if(this.eng.audio && this.eng.audio.duck) this.eng.audio.duck(-12, STEPS.total);
  }
  tick(dt){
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
      if(!j.stung && t >= STEPS.sting){ j.stung = true; try{ this.eng.onRevealSting && this.eng.onRevealSting(j); }catch(e){} }
      if(t >= (j.reduced ? 1.2 : STEPS.total) || !alive){ this.finish(j); this.active.splice(i, 1); }
    }
  }
  finish(j){ const a = j.a; if(a.mixer) a.mixer.timeScale = j.ts; a.root.visible = true; a._revealing = false;
    if(j.sil){ j.sil.parent && j.sil.parent.remove(j.sil); j.sil.geometry.dispose(); }
    if(j.puddle){ const p = j.puddle; setTimeout(()=>{ p.parent && p.parent.remove(p); p.geometry.dispose(); p.material.dispose(); }, 6000); }
    this.busy = false; j.res(true); const n = this.queue.shift(); if(n) this.start(n); }
}
