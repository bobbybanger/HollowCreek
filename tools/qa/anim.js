// LIFELIKE animation suite (Dec 19, 2026). VP = desk | phone | land. BASE overrides the server. SHOTS=<dir> saves screenshots.
//  idle liveliness (breathing, glances, weight shift, arm postures), stone-still zero motion, walk/run blend + cadence +
//  capped turning, shelf grab reach, counter place + pickup, cleanup of counter items, legacy rigs.
const fs = require('fs'); const L = require('./lib'); const W = require('./wk.js');
const VP = process.env.VP || 'desk'; const SHOTS = process.env.SHOTS || null; if(SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
(async()=>{
  let fail = 0; const bad = (m)=>{ fail++; console.log('FAIL', m); }; const ok = (m)=>console.log('ok  ', m);
  const b = await L.launch();
  const shot = async (page, name)=>{ if(SHOTS) await page.screenshot({ path: `${SHOTS}/anim-${VP}-${name}.png` }); };
  const cam = (page, pos, look)=>page.evaluate(([pos, look])=>{ const V = GS3D.camera.position.constructor; GS3D.eng.camOverride = { pos: new V(...pos), look: new V(...look) }; }, [pos, look]);

  // ---------- 1. idle life at the counter ----------
  {
    const { page, errs, miss } = await L.open(b, VP, '?test&q=low');
    await L.clockIn(page);
    const r = await page.evaluate(async()=>{
      const G = GS3D.game.G;
      for(let i=0;i<3000;i++){ GS3D.sim(0.05); const c=G.cur; if(c && c.actor && c.state==='counter') break; }
      const a = G.cur && G.cur.actor; if(!a) return { none: true };
      for(let i=0;i<50;i++) GS3D.sim(0.05);
      window.__a = a; const Lf = a._life; const V = a.root.position.constructor;
      const sample = ()=>{ a.model.updateWorldMatrix(true, true); const o = {};
        for(const n of ['Head','spine_03','hand_l','hand_r','pelvis']){ const bn = Lf.bones.get(n); o[n] = bn.getWorldPosition(new V()).toArray(); }
        o.hq = Lf.head.quaternion.toArray(); o.sq = Lf.spine[Lf.spine.length-1].quaternion.toArray(); o.pq = Lf.hips.quaternion.toArray(); return o; };
      const S = []; for(let i=0;i<240;i++){ GS3D.sim(0.05); S.push(sample()); }
      const range = (k, i)=>{ let mn = 1e9, mx = -1e9; for(const s of S){ mn = Math.min(mn, s[k][i]); mx = Math.max(mx, s[k][i]); } return (mx - mn) * 1000; };
      const qrange = (k)=>{ const Q = GS3D.camera.quaternion.constructor; const q0 = new Q().fromArray(S[0][k]); let m = 0; for(const s of S) m = Math.max(m, q0.angleTo(new Q().fromArray(s[k]))); return m * 180 / Math.PI; };
      // accumulation check: disabling the layer must return the bones to the pure clip pose (no drift)
      return { kind: Lf.kind, breathHead: range('Head', 1), breathChest: range('spine_03', 1), pelvisSway: Math.max(range('pelvis', 0), range('pelvis', 2)),
        spineRot: qrange('sq'), hipRot: qrange('pq'), headRot: qrange('hq'), handL: Math.max(range('hand_l', 0), range('hand_l', 1), range('hand_l', 2)),
        still: Lf.stillTell, counter: !!a.counterItem, carry: !!a.carry };
    });
    if(r.none) bad('no customer reached the counter');
    else {
      console.log('idle', JSON.stringify(r));
      if(!(r.breathChest > 3)) bad('chest/spine breathing too small: ' + r.breathChest);
      if(!(r.spineRot > 0.8)) bad('spine rotation life too small: ' + r.spineRot);
      if(!(r.headRot > 2)) bad('head life (glances) too small: ' + r.headRot);
      if(!(r.hipRot > 0.5 || r.pelvisSway > 3)) bad('weight shift too small');
      if(!(r.handL > 20)) bad('idle arm postures missing: hand range ' + r.handL);
      if(!r.still) ok('idle liveliness: breathing, glances, weight shift, arm postures');
    }
    const p = await page.evaluate(()=>window.__a ? window.__a.root.position.toArray() : [0,0,0]);
    await cam(page, [p[0] + 0.9, 1.45, p[2] - 2.0], [p[0], 1.05, p[2]]);
    await page.waitForTimeout(200); await shot(page, 'idle');
    // drift check: compare clip pose with layer off before/after a long idle
    const drift = await page.evaluate(()=>{
      const a = window.__a, Lf = a._life, A = GS3D.actors;
      const pose = ()=>{ A.life.enabled = false; GS3D.sim(0.0001); const out = []; a.model.traverse(n=>{ if(n.isBone) out.push(...n.quaternion.toArray()); }); return out; };
      // freeze mixer time so the clip pose is identical
      const ts = a.mixer.timeScale; a.mixer.timeScale = 0;
      const before = pose(); A.life.enabled = true; a.mixer.timeScale = ts;
      for(let i=0;i<600;i++) GS3D.sim(0.05);
      a.mixer.timeScale = 0; const after = pose(); A.life.enabled = true; a.mixer.timeScale = ts;
      let m = 0; for(let i=0;i<before.length;i++) m = Math.max(m, Math.abs(before[i] - after[i]));
      return m;
    });
    console.log('drift', drift);
    if(!(drift < 1e-3)) bad('procedural offsets accumulate: drift ' + drift);
    else ok('no accumulation: clip pose identical after 30 s of layered motion');
    if(errs.length || miss.length) bad('idle errs ' + errs.join('|') + ' miss ' + miss.join('|'));
    await page.context().close();
  }

  // ---------- 2. stone-still keeps its zero-motion tell ----------
  for(const id of ['stone-still', 'mockingbird']){
    const { page, errs, miss } = await L.open(b, VP, '?test&q=low&creature=' + id);
    await L.clockIn(page);
    const r = await page.evaluate(async()=>{
      const A = GS3D.actors; let a = null;
      for(let i=0;i<600;i++){ GS3D.sim(0.05); a = A.list.find(x=>x.creature && x.creature.gallery); if(a && !a.path.length && i > 100) break; }
      if(!a) return null; for(let i=0;i<60;i++) GS3D.sim(0.05);
      window.__a = a; const Lf = a._life; let m = 0; const q0 = new Map();
      a.model.traverse(n=>{ if(n.isBone) q0.set(n, n.quaternion.clone()); });
      for(let i=0;i<200;i++){ GS3D.sim(0.05); a.model.traverse(n=>{ if(n.isBone) m = Math.max(m, q0.get(n).angleTo(n.quaternion)); }); }
      return { maxDeg: m * 180 / Math.PI, frozen: !!Lf.frozen, type: a.creature.type };
    });
    console.log(id, JSON.stringify(r));
    if(!r) bad(id + ' gallery missing');
    else if(id === 'stone-still' && !(r.maxDeg < 0.1 && r.frozen)) bad('stone-still moved: ' + r.maxDeg);
    else if(id === 'mockingbird' && !(r.maxDeg > 2)) bad('normal creature is static: ' + r.maxDeg);
    else ok(id + (id === 'stone-still' ? ' stays perfectly still' : ' is alive'));
    const p = await page.evaluate(()=>window.__a ? window.__a.root.position.toArray() : null);
    if(p){ await cam(page, [p[0] + 1.5, 1.5, p[2] - 2.2], [p[0], 1.0, p[2]]); await page.waitForTimeout(200); await shot(page, id); }
    if(errs.length || miss.length) bad(id + ' errs ' + errs.join('|') + ' miss ' + miss.join('|'));
    await page.context().close();
  }

  // ---------- 3. walk / run blend, cadence, turning ----------
  {
    const { page, errs, miss } = await L.open(b, VP, '?test&q=low');
    await L.clockIn(page);
    const r = await page.evaluate(async()=>{
      const A = GS3D.actors; for(let i=0;i<100;i++) GS3D.sim(0.05);
      const a = A.spawn({ id:'qa-runner', archetype:'teen', isMonster:false, name:'Runner', tells:[] }, new Set());
      a.root.position.set(6.0, 0, -1.0); if(a.body){ a.body.x = 6.0; a.body.z = -1.0; }
      window.__a = a;
      const wrap = (x)=>{ while(x > Math.PI) x -= 2*Math.PI; while(x < -Math.PI) x += 2*Math.PI; return x; };
      a.speed = 1.15; A.walkTo(a, [[-1.5, -1.0]], ()=>{});
      let walkRunW = 0, walkTs = 0, walkSpd = 0;
      for(let i=0;i<50;i++){ GS3D.sim(0.05); const Lf = a._life; if(i > 25){ walkRunW = Math.max(walkRunW, Lf.runAct.weight); walkTs = a.walk.timeScale; walkSpd = Lf.spd; } }
      const walkShot = a.root.position.toArray();
      // turn around: reverse direction, measure max yaw step per frame
      let yaw = a.root.rotation.y, maxStep = 0;
      A.walkTo(a, [[6.5, -1.0]], ()=>{});
      for(let i=0;i<40;i++){ GS3D.sim(0.05); const d = Math.abs(wrap(a.root.rotation.y - yaw)); yaw = a.root.rotation.y; maxStep = Math.max(maxStep, d); }
      a.speed = 3.0; A.walkTo(a, [[-1.5, -1.0]], ()=>{});
      let runW = 0, lean = 0, tpose = 0;
      for(let i=0;i<40;i++){ GS3D.sim(0.05); const Lf = a._life; if(i > 20){ runW = Math.max(runW, Lf.runAct.getEffectiveWeight()); lean = Math.max(lean, Lf.lean); }
        const sum = a.walk.weight + a.idle.weight + Lf.runAct.getEffectiveWeight() + (a.walkC ? a.walkC.weight + a.idleC.weight : 0) + (a.poseAct ? a.poseAct.weight : 0);
        if(sum < 0.9) tpose++; }
      const runShot = a.root.position.toArray();
      let idleAfter = 0; for(let i=0;i<80;i++) GS3D.sim(0.05);
      idleAfter = a.idle.weight;
      return { walkRunW, walkTs, walkSpd, clipSpeed: a.clipSpeed, maxStepDeg: maxStep * 180 / Math.PI, runW, lean, tpose, idleAfter, walkShot, runShot };
    });
    console.log('loco', JSON.stringify(r));
    if(r.walkRunW > 0.05) bad('run clip leaking into walk: ' + r.walkRunW);
    if(!(Math.abs(r.walkTs - r.walkSpd / r.clipSpeed) < 0.15)) bad('walk cadence not matched to ground speed');
    if(!(r.maxStepDeg <= 3.6 * 0.1 * 180 / Math.PI + 0.5)) bad('turn snaps: max yaw step ' + r.maxStepDeg + ' deg per 0.1 s step');
    if(!(r.runW > 0.6)) bad('run clip not blended in while running: ' + r.runW);
    if(!(r.lean > 0.4)) bad('no forward lean while running');
    if(r.tpose) bad('frames with no locomotion weight (bind pose): ' + r.tpose);
    if(!(r.idleAfter > 0.9)) bad('did not settle back to idle after running: ' + r.idleAfter);
    if(!fail) ok('walk/run: cadence matched, capped turns, run blend + lean, back to idle');
    await cam(page, [r.runShot[0] + 2.6, 1.3, r.runShot[2] + 1.2], [r.runShot[0], 0.95, r.runShot[2]]);
    if(errs.length || miss.length) bad('loco errs ' + errs.join('|') + ' miss ' + miss.join('|'));
    await page.context().close();
  }

  // ---------- 4. shelf grab + counter place/pickup + cleanup ----------
  {
    const { page, errs, miss } = await L.open(b, VP, '?test&q=low');
    await L.clockIn(page);
    const g = await page.evaluate(async()=>{
      const G = GS3D.game.G;
      for(let i=0;i<2000;i++){ GS3D.sim(0.05); const c=G.cur; if(c && c.actor && c.state==='aisle' && c.actor.pose==='grab') break; }
      const a = G.cur.actor; window.__a = a; const Lf = a._life; const V = a.root.position.constructor;
      const hand = Lf.reachSide ? Lf.hR : Lf.hL; a.model.updateWorldMatrix(true, true);   // the hand that reaches (nearer one)
      const d0 = hand.getWorldPosition(new V()).distanceTo(Lf.actTarget);
      let dmin = d0, reachMax = 0, graspedEarly = false;
      for(let i=0;i<20;i++){ GS3D.sim(0.05); a.model.updateWorldMatrix(true, true); const d = (Lf.reachSide ? Lf.hR : Lf.hL).getWorldPosition(new V()).distanceTo(Lf.actTarget); dmin = Math.min(dmin, d); reachMax = Math.max(reachMax, Lf.reach);
        if(i < 6 && a.carry) graspedEarly = true; if(!Lf.act) break; }
      return { d0, dmin, reachMax, graspedEarly, carry: !!a.carry, parent: a.carryGrp && a.carryGrp.parent && a.carryGrp.parent.name, p: a.root.position.toArray(), fy: a.faceYaw };
    });
    console.log('grab', JSON.stringify(g));
    if(!(g.dmin < 0.12)) bad('hand did not reach the shelf item: ' + g.dmin);
    if(!g.carry) bad('item not taken into the hand');
    const reachOk = g.dmin < 0.12 && g.carry && !(g.parent && !/hand/i.test(g.parent));
    if(g.parent && !/hand/i.test(g.parent)) bad('held item not attached to a hand: ' + g.parent);
    if(reachOk) ok('shelf grab: hand reaches the item (' + g.dmin.toFixed(3) + ' m), item held in hand');
    { const fx = Math.sin(g.fy), fz = Math.cos(g.fy); await cam(page, [g.p[0] + fx*1.3 - fz*1.9, 1.5, g.p[2] + fz*1.3 + fx*1.9], [g.p[0] + fx*0.3, 1.1, g.p[2] + fz*0.3]); }
    await page.waitForTimeout(200); await shot(page, 'grab');
    const c = await page.evaluate(async()=>{
      const G = GS3D.game.G;
      for(let i=0;i<3000;i++){ GS3D.sim(0.05); const c=G.cur; if(c && c.actor && c.state==='counter') break; }
      const a = G.cur.actor; window.__a = a;
      for(let i=0;i<40;i++) GS3D.sim(0.05);
      const ci = a.counterItem; const V = a.root.position.constructor;
      return { counter: !!ci, y: ci ? ci.getWorldPosition(new V()).y : null, carry: !!a.carry, p: a.root.position.toArray() };
    });
    console.log('counter', JSON.stringify(c));
    if(!c.counter) bad('carried item was not placed on the counter');
    else if(!(Math.abs(c.y - 1.0) < 0.05)) bad('counter item height off: ' + c.y);
    else ok('counter: customer set the item down on the counter');
    await cam(page, [c.p[0] + 1.7, 1.6, c.p[2] - 1.9], [c.p[0], 1.0, c.p[2] - 0.3]);
    await page.waitForTimeout(200); await shot(page, 'counter');
    await page.evaluate(()=>{ GS3D.game.greet(); });
    await page.waitForTimeout(400);
    await page.evaluate(()=>{ GS3D.game.decide('serve'); });
    let picked = false, left = false, orphan = 0;
    for(let k=0;k<150;k++){
      await page.waitForTimeout(150);
      const s = await page.evaluate(()=>{ const a = window.__a; if(GS3D.game.G.phase === 'resolving'){ try{ GS3D.game.tapDialogue(); }catch(e){} }
        for(let i=0;i<4;i++) GS3D.sim(0.05);
        return { inList: GS3D.actors.list.includes(a), carry: !!a.carry, counter: !!a.counterItem, props: GS3D.actors.life.counterProps.length, state: a.cust.state }; });
      if(s.carry && !s.counter) picked = true;
      if(!s.inList){ left = true; orphan = s.props; break; }
    }
    console.log('leave', JSON.stringify({ picked, left, orphan }));
    if(!picked) bad('customer did not pick the purchase back up before leaving');
    if(!left) bad('customer never left');
    if(orphan) bad('orphaned counter props after the customer left: ' + orphan);
    if(picked && left && !orphan) ok('leaving: purchase picked up, no orphaned counter props');
    if(errs.length || miss.length) bad('items errs ' + errs.join('|') + ' miss ' + miss.join('|'));
    await page.context().close();
  }

  // ---------- 5. legacy rigs bind ----------
  {
    const { page, errs, miss } = await L.open(b, VP, '?test&q=low');
    await L.clockIn(page);
    const r = await page.evaluate(async()=>{
      const A = GS3D.actors; for(let i=0;i<60;i++) GS3D.sim(0.05);
      const saved = A.base2k; A.base2k = {}; const L2 = [];
      ['trucker','nurse','farmer'].forEach((arch, i)=>{ const a = A.spawn({ id:'qa-legacy-' + arch, archetype:arch, isMonster:false, name:arch, tells:[] }, new Set());
        a.root.position.set(-1.5 + i*1.4, 0, -2.5); if(a.body){ a.body.x = a.root.position.x; a.body.z = a.root.position.z; } a.faceYaw = 0; L2.push(a); });
      A.base2k = saved; for(let i=0;i<80;i++) GS3D.sim(0.05);
      return L2.map(a=>({ kind: a._life.kind, spine: a._life.spine.length, run: a._life.runName, head: !!a._life.head }));
    });
    console.log('legacy', JSON.stringify(r));
    const kinds = r.map(x=>x.kind).sort().join(',');
    if(kinds !== 'farmer,man,woman' || r.some(x=>!x.spine || !x.run || !x.head)) bad('legacy rigs not fully bound: ' + kinds);
    else ok('legacy man / woman / farmer rigs bound');
    if(errs.length || miss.length) bad('legacy errs ' + errs.join('|') + ' miss ' + miss.join('|'));
    await page.context().close();
  }
  await b.close();
  console.log(fail ? `anim ${VP} FAIL ${fail}` : `anim ${VP} PASS`);
  process.exit(fail ? 1 : 0);
})();
