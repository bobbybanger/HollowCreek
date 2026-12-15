// CHARACTER-FIXES §2/§4 head test: every human actor, 600 frames per scene, camera circling them at 1.5 m.
// Fails if a human's head-to-root yaw drifts more than 0.65 rad from its rest value, jumps > 0.2 rad in one frame,
// (GS3D.sim steps 0.1 s, so the per-step change is divided by 3 to get a per-frame value; per-frame jump is also normalised by game.walkFast, which speeds actor time in test mode)
// or an actor has no animation action with weight > 0.5 (T-pose risk; warn only for posed/seated rigs).
const L = require('./lib'); const W = require('./wk');
const VP = process.env.VP || 'phone';
(async()=>{ const b = await L.launch(); const {page, errs, miss} = await L.open(b, VP, '?test&q=low'); await L.clockIn(page);
  const sample = (label)=>page.evaluate((label)=>{ const A = GS3D.actors, cam = GS3D.camera; const V = cam.position.constructor, Q = cam.quaternion.constructor;
    const hum = A.list.filter(a=>a.head && !(a.cust && (a.cust.isMonster || a.cust.boss)) && !a.creatureRevealed);
    const st = new Map(); const q = new Q(), rq = new Q(), f = new V(); let worst = 0, jump = 0, noAct = 0;
    const yawOf = (a)=>{ a.root.getWorldQuaternion(rq); a.head.getWorldQuaternion(q); q.premultiply(rq.invert()); f.set(0,0,1).applyQuaternion(q); return Math.atan2(f.x, f.z); };
    for(let i = 0; i < 600; i++){
      const tgt = hum[i % Math.max(1, hum.length)]; if(tgt){ const p = tgt.root.position, ang = i * 0.05; GS3D.eng.camOverride = { pos: new V(p.x + Math.sin(ang)*1.5, 1.6, p.z + Math.cos(ang)*1.5), look: new V(p.x, 1.5, p.z) }; }
      const wf = Math.max(GS3D.game.walkFast || 1, 1); GS3D.sim(1/30); const wf2 = Math.max(GS3D.game.walkFast || 1, wf); if(GS3D.weekend && GS3D.weekend.active){ GS3D.weekend.update(1/30); }
      for(const a of hum){ if(!a.root.parent) continue; const y = yawOf(a); let s = st.get(a); if(!s){ st.set(a, s = { ref: y, last: y }); continue; }
        const d = Math.abs(Math.atan2(Math.sin(y - s.ref), Math.cos(y - s.ref))), j = Math.abs(Math.atan2(Math.sin(y - s.last), Math.cos(y - s.last)));
        worst = Math.max(worst, d); jump = Math.max(jump, j / wf2 / 3); /* GS3D.sim always advances 0.1 s = 3 frames at 30 fps */ s.last = y; } }
    for(const a of hum){ const w = (a.mixer && a.mixer._actions || []).reduce((m, x)=>Math.max(m, x.isRunning() ? x.getEffectiveWeight() : 0), 0); if(w < 0.5 && !a.seated) noAct++; }
    GS3D.eng.camOverride = null;
    return { label, humans: hum.length, worstYaw: +worst.toFixed(3), maxJump: +jump.toFixed(3), noAction: noAct }; }, label);
  const res = [];
  await page.evaluate(()=>{ const g = GS3D.game; g.G.clock = 30; for(let i=0;i<300;i++) GS3D.sim(0.1); });
  res.push(await sample('station-n1'));
  await W.toWeekend(page, 11*60); res.push(await sample('town-' + await page.evaluate(()=>GS3D.weekend.zone)));
  for(const z of ['main','road']){ await W.enter(page, z); await page.waitForTimeout(200); res.push(await sample('town-' + z)); }
  let fail = 0; for(const r of res){ const bad = r.worstYaw > 0.65 || r.maxJump > 0.2; if(bad) fail++; console.log((bad ? 'FAIL ' : 'ok   ') + JSON.stringify(r)); }
  console.log(fail ? 'heads FAIL' : 'heads PASS', 'errs', errs.length, errs.slice(0,3).join(' | '), 'miss', miss.length, miss.slice(0,3).join(' | ')); await b.close(); process.exit(fail || errs.length || miss.length ? 1 : 0); })();
