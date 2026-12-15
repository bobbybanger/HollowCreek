// HOLLOW CREEK trailer v2: every shot. Run: GROUP=<name> node shots.js  (groups: ext, int, skip, static, hitch, glass, town, pilgrim, chill)
// Frames land in /workspace/hc-trailer-v2/frames/<shot>/NNNN.jpg (1920x1080, 24 fps). All shots are the live game; cameras are cine.to() or the player camera.
const L = require('./lib'); const { lerp, ease, ev, step, wait, shot, log } = L;
const GROUP = process.env.GROUP || 'ext';
const sway = (i, a) => [a * Math.sin(i * 0.11) + a * 0.4 * Math.sin(i * 0.29), a * 0.7 * Math.sin(i * 0.17 + 1), 0];
const add = (a, b) => a.map((v, k) => v + b[k]);
const noCustomers = (page) => ev(page, () => { GS3D.game.G.queue.forEach(c => { if(c.state === 'pending') c.arrive = 1e9; }); });
async function hideAndGo(page){ await L.hide(page, true); await ev(page, () => window.__hcManual(true)); await wait(page, 6); }
async function toNight(page, n){
  await ev(page, n => { const g = GS3D.game; g.G.phase = 'report'; window.__sn = g.startNight(n); }, n);
  for(let i = 0; i < 400; i++){ await step(page, 4); if(await ev(page, n => GS3D.game.G.phase === 'active' && GS3D.game.G.night === n, n)) break; }
  await wait(page, 24);
}
// put customer <idPrefix> at the counter, facing the clerk; every other customer is held back
async function stageCustomer(page, prefix){
  return ev(page, prefix => { const g = GS3D.game, A = GS3D.actors; g.G.queue.forEach(q => { if(q.state === 'pending') q.arrive = 1e9; });
    const c = g.G.queue.find(q => q.id.startsWith(prefix)); if(!c) return 'no customer ' + prefix;
    if(!c.actor){ c.actor = A.spawn(c, new Set()); } c.actor.root.position.set(-5.2, 0, 0.85); if(c.actor.body){ c.actor.body.x = -5.2; c.actor.body.z = 0.85; }
    c.actor.root.visible = true; c.actor.root.rotation.y = Math.PI; c.actor.faceYaw = Math.PI; g.G.cur = c; c.state = 'counter'; c.greeted = true;
    return 'ok ' + c.id + ' ' + (c.creature && c.creature.type); }, prefix);
}
async function revealShot(page, name, prefix, night, frames = 132, serveAt = 36){
  await toNight(page, night); await L.hide(page, true); await ev(page, () => window.__hcManual(true)); await wait(page, 6);
  log(name, await ev(page, prefix => { const g = GS3D.game, A = GS3D.actors; g.G.queue.forEach(q => { if(q.state === 'pending') q.arrive = 1e9; });
    const c = g.G.queue.find(q => q.id.startsWith(prefix)); if(!c) return 'no customer'; window.__c = c;
    A.list.slice().forEach(a => { if(!c.actor || a !== c.actor) a.root.visible = false; });
    if(!c.actor) c.actor = A.spawn(c, c.kinds || new Set()); const a = c.actor; a.root.position.set(-5.2, 0, 0.85); if(a.body){ a.body.x = -5.2; a.body.z = 0.85; } a.root.visible = true; a.root.rotation.y = Math.PI; a.faceYaw = Math.PI; a.path = [];
    g.G.cur = c; c.state = 'counter'; c.greeted = true; return 'staged ' + c.id + ' ' + (c.creature && c.creature.type); }, prefix));
  await shot(page, name, frames, t => [lerp([-5.02, 1.62, -1.02], [-5.12, 1.6, -0.4], ease(t)), [-5.2, 1.5, 0.85]],
    { each: async (i) => { await ev(page, () => { const c = window.__c; GS3D.actors.list.forEach(a => { if(a !== c.actor) a.root.visible = false; }); });
      if(i === serveAt){ log(name, 'SERVE_AT', i); await ev(page, () => { window.__d = GS3D.game.decide('serve'); }); } } });
  log(name, 'revealed', await ev(page, () => !!(window.__c.actor && window.__c.actor.creatureRevealed)));
}

// steer the player along waypoints with the real controller (W held), camera = the player's own view
const steer = (page, pts) => ev(page, pts => { const P = GS3D.player; P.enabled = true; window.__k = window.__k || 0; let t = pts[Math.min(window.__k, pts.length - 1)];
  if(Math.hypot(t[0] - P.pos.x, t[1] - P.pos.z) < 0.7 && window.__k < pts.length - 1){ window.__k++; t = pts[window.__k]; }
  const ex = t[0] - P.pos.x, ez = t[1] - P.pos.z; const want = Math.atan2(-ex, -ez); let dy = want - P.yaw; while(dy > Math.PI) dy -= 2 * Math.PI; while(dy < -Math.PI) dy += 2 * Math.PI;
  P.yaw += dy * 0.12; P.keys = Math.hypot(ex, ez) > 0.45 ? { KeyW: true } : {}; }, pts);
const walk = async (page, name, n, pts) => { await ev(page, () => { window.__k = 0; }); await shot(page, name, n, null, { each: () => steer(page, pts) }); await ev(page, () => { GS3D.player.keys = {}; }); };

(async () => {
  const b = await L.launch(); const { page, errs } = await L.boot(b);
  log('booted', GROUP);
  if(GROUP === 'ext'){
    await noCustomers(page); await hideAndGo(page);
    await shot(page, 'road', 144, t => [lerp([14, 1.7, 31], [7, 1.6, 25.5], ease(t)), lerp([-2, 3.2, 10], [-1, 3.0, 10], t)]);
    await shot(page, 'canopy', 96, t => [lerp([-14, 1.1, 22], [-7, 1.15, 19.5], t), lerp([0, 3.0, 12], [1, 2.8, 12], t)]);
    await shot(page, 'pumps', 72, t => [lerp([3.2, 1.35, 15.2], [2.6, 1.4, 14.2], t), lerp([0, 1.4, 10.8], [-0.4, 1.4, 10.8], t)]);
    await shot(page, 'lotfog', 120, t => [lerp([-12, 1.4, 24], [-6.5, 1.5, 19], ease(t)), [-2, 2.1, 8]]);
  }
  if(GROUP === 'int'){
    await noCustomers(page); await hideAndGo(page);
    await shot(page, 'boombox', 96, t => [lerp([-6.7, 1.3, 1.0], [-7.3, 1.25, 0.5], ease(t)), [-8.1, 0.98, -0.15]]);
    await shot(page, 'aisle', 96, t => [lerp([0.62, 1.6, 1.9], [1.1, 1.55, -2.2], t), lerp([1.64, 1.1, -8], [1.9, 1.15, -8], t)]);
    await shot(page, 'cooler', 72, t => [lerp([9.6, 1.5, 2.5], [9.6, 1.5, -1.5], t), [9.7, 1.2, -6]]);
  }
  if(GROUP === 'skip') await revealShot(page, 'skipping', 'n1-c3', 1);
  if(GROUP === 'static') await revealShot(page, 'static', 'n2-c3', 2);
  if(GROUP === 'hitch') await revealShot(page, 'hitcher', 'n3-c2', 3);
  if(GROUP === 'glass') await revealShot(page, 'glass', 'n5-c5', 5);
  if(GROUP === 'town' || GROUP === 'pilgrim' || GROUP === 'dusk'){
    await ev(page, () => { const W = GS3D.weekend; GS3D.game.G.queue.forEach(c => { if(c.state === 'pending') c.state = 'done'; }); GS3D.actors.list.slice().forEach(a => GS3D.actors.remove(a)); window.__wb = W.begin({ fresh: true }); });
    await hideAndGo(page);
    for(let i = 0; i < 200; i++){ await step(page, 2); if(await ev(page, () => !!(GS3D.weekend.active && GS3D.weekend.zone))) break; }
    const setMin = m => ev(page, m => { GS3D.weekend.minute = m; GS3D.weekend.applyLook(); }, m);
    const enter = async (z, o) => { await ev(page, ([z, o]) => { window.__en = GS3D.weekend.enter(z, Object.assign({ instant: true }, o || {})); }, [z, o]); await wait(page, 24); };
    if(GROUP === 'town'){
      await setMin(11 * 60); await enter('main'); await wait(page, 36);
      await walk(page, 'mainwalk', 168, [[200, 14], [200, 30], [200, 44]]);
      await setMin(18 * 60 + 25); await enter('main'); await wait(page, 24);
      await walk(page, 'maindusk', 96, [[200, 20], [200, 36]]);
      await setMin(12 * 60); await enter('diner'); await wait(page, 36);
      await walk(page, 'diner', 96, [[260, 3.5], [258.2, 6.2]]);
    }
    if(GROUP === 'dusk'){
      await setMin(16 * 60 + 40); await enter('main'); await wait(page, 24);
      await walk(page, 'maindusk', 120, [[200, 8], [200, 26]]);
    }
    if(GROUP === 'pilgrim'){
      await setMin(19 * 60); await enter('lot', { quiet: true });
      let info = null; for(let i = 0; i < 60 && !info; i++){ await wait(page, 24); info = await ev(page, () => { const a = GS3D.eng.creatures.ambient; return a ? { t: a.creature.type, p: a.root.position.toArray() } : null; }); }
      log('pilgrim', JSON.stringify(info));
      await ev(page, () => { const a = GS3D.eng.creatures.ambient; if(!a) return; a.root.position.set(-15.5, 0, 26.5); if(a.body){ a.body.x = -15.5; a.body.z = 26.5; } a.root.visible = true; });
      await wait(page, 6);
      await ev(page, () => { const a = GS3D.eng.creatures.ambient; if(a){ a.speed = 1.3; GS3D.actors.walkTo(a, [[-6.8, 20.2]], () => {}); } });
      const face = () => ev(page, () => { const a = GS3D.eng.creatures.ambient, P = GS3D.player; P.enabled = false; P.keys = {}; P.pos.set(-8.5, 0, 21); if(P.body){ P.body.x = -8.5; P.body.z = 21; } if(!a) return 99; const p = a.root.position; P.yaw = Math.atan2(-(p.x - P.pos.x), -(p.z - P.pos.z)); P.pitch = -0.03; return Math.hypot(p.x + 8.5, p.z - 21); });
      await shot(page, 'pilgrim', 156, null, { each: async (i) => { const d = await face(); if(!global.__rv && (d < 4.6 || i === 120)){ global.__rv = 1; log('pilgrim reveal at', i, d); await ev(page, () => { const a = GS3D.eng.creatures.ambient; if(a){ a.path = []; GS3D.eng.creatures.ambientReveal(a, 'bold'); } }); } } });
      log('pilgrim revealed', await ev(page, () => { const a = GS3D.eng.creatures.ambient; return !!(a && a.creatureRevealed); }));
    }
  }
  if(GROUP === 'chill'){
    await ev(page, () => { window.__b = GS3D.act3.beginTest(); });
    for(let i = 0; i < 600; i++){ await step(page, 4); if(await ev(page, () => GS3D.game.G.phase === 'active' && GS3D.game.G.night === 6)) break; }
    await ev(page, () => { GS3D.game.G.queue.forEach(q => { if(q.state === 'pending') q.arrive = 1e9; }); GS3D.game.G.clock = 70; });
    await hideAndGo(page); let info = null; for(let i = 0; i < 40 && !info; i++){ info = await ev(page, () => { GS3D.sim(0.5); const a = GS3D.eng.creatures.ambient; return a ? { t: a.creature.type, p: a.root.position.toArray() } : null; }); }
    log('chill', JSON.stringify(info));
    await ev(page, () => { const a = GS3D.eng.creatures.ambient; if(a){ a.root.position.set(0.5, 0, 16.8); if(a.body){ a.body.x = 0.5; a.body.z = 16.8; } a.path = []; a.root.rotation.y = Math.PI; a.faceYaw = Math.PI; } });
    await wait(page, 6);
    await shot(page, 'chill', 150, async t => { const p = await ev(page, () => { const a = GS3D.eng.creatures.ambient; return a ? [a.root.position.x, 1.4, a.root.position.z] : [0.5, 1.4, 16.8]; }); return [lerp([-3.2, 1.5, 21.5], [-2.4, 1.5, 20.6], t), p]; },
      { each: async (i) => { if(i === 70) await ev(page, () => { const a = GS3D.eng.creatures.ambient; if(a){ a.path = []; GS3D.eng.creatures.ambientReveal(a, 'bold'); } }); } });
  }
  log('errors', errs.length, JSON.stringify(errs.slice(0, 3))); await b.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });

