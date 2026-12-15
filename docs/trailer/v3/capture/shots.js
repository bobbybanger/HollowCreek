// HOLLOW CREEK trailer v3 capture (cinematic redo). GROUP=<ext|run|skip|hitch|glass|static|pilgrim|chill|town1|townrun> node shots.js
// 1920x804 (2.39:1 picture, bars added in the edit), q=med, fixed 1/24 s clock, a screenshot per frame. Live game, ?test&trailer hooks only.
const L = require('./lib'); const { lerp, ease, ev, step, wait, shot, log } = L;
const GROUP = process.env.GROUP || 'ext';
const noCustomers = (page) => ev(page, () => { GS3D.game.G.queue.forEach(c => { if(c.state === 'pending') c.arrive = 1e9; }); });
async function hideAndGo(page){ await L.hide(page, true); await ev(page, () => window.__hcManual(true)); await wait(page, 6); }
async function toNight(page, n){
  await ev(page, n => { const g = GS3D.game; g.G.phase = 'report'; window.__sn = g.startNight(n); }, n);
  for(let i = 0; i < 400; i++){ await step(page, 4); if(await ev(page, n => GS3D.game.G.phase === 'active' && GS3D.game.G.night === n, n)) break; }
  await wait(page, 24);
}
const done = (page) => () => ev(page, () => window.__cineStage === 'done');
async function revealShot(page, name, prefix, night, frames = 110, serveAt = 30){
  await toNight(page, night); await hideAndGo(page);
  log(name, await ev(page, prefix => { const g = GS3D.game, A = GS3D.actors; g.G.queue.forEach(q => { if(q.state === 'pending') q.arrive = 1e9; });
    const c = g.G.queue.find(q => q.id.startsWith(prefix)); if(!c) return 'no customer'; window.__c = c;
    A.list.slice().forEach(a => { if(!c.actor || a !== c.actor) a.root.visible = false; });
    if(!c.actor) c.actor = A.spawn(c, c.kinds || new Set()); const a = c.actor; a.root.position.set(-5.2, 0, 0.85); if(a.body){ a.body.x = -5.2; a.body.z = 0.85; } a.root.visible = true; a.root.rotation.y = Math.PI; a.faceYaw = Math.PI; a.path = [];
    g.G.cur = c; c.state = 'counter'; c.greeted = true; return 'staged ' + c.id; }, prefix));
  await shot(page, name, frames, t => [lerp([-5.08, 1.63, -0.75], [-5.16, 1.62, -0.12], ease(t)), [-5.2, 1.52, 0.85]],
    { each: async (i) => { await ev(page, () => { const c = window.__c; GS3D.actors.list.forEach(a => { if(a !== c.actor) a.root.visible = false; }); });
      if(i === serveAt){ log(name, 'SERVE_AT', i); await ev(page, () => { window.__d = GS3D.game.decide('serve'); }); } } });
}
// a concealed creature built like creatures.spawnAmbient but NOT registered as the ambient one; the reveal is the real RevealKit
async function figure(page, id, rig, from, to, speed){
  await ev(page, ([id, rig, from, to, speed]) => { const E = GS3D.eng, A = GS3D.actors; const a = A.spawn({ id: 'cr-' + id, archetype: 'worker', isMonster: false, name: '', tells: [], _rig: rig }, new Set());
    a.root.position.set(from[0], 0, from[1]); a.root.visible = true; a.root.traverse(n => { if(n.isMesh) n.frustumCulled = false; }); a.creature = { type: id, state: 'concealed', seen: new Set(), t: 0, ctx: {} }; a.speed = speed; A.walkTo(a, [to], () => {}); window.__fig = a; }, [id, rig, from, to, speed]);
}
const figPos = (page) => ev(page, () => { const a = window.__fig; return a ? [a.root.position.x, a.root.position.z] : [0, 0]; });
const revealFig = (page, id) => ev(page, id => { const E = GS3D.eng, a = window.__fig; a.path = []; E.creatures.kit.play(a, E.creatures.type(id), 'bold'); }, id);
const steer = (page, pts) => ev(page, pts => { const P = GS3D.player; P.enabled = true; window.__k = window.__k || 0; let t = pts[Math.min(window.__k, pts.length - 1)];
  if(Math.hypot(t[0] - P.pos.x, t[1] - P.pos.z) < 0.7 && window.__k < pts.length - 1){ window.__k++; t = pts[window.__k]; }
  const ex = t[0] - P.pos.x, ez = t[1] - P.pos.z; const want = Math.atan2(-ex, -ez); let dy = want - P.yaw; while(dy > Math.PI) dy -= 2 * Math.PI; while(dy < -Math.PI) dy += 2 * Math.PI;
  P.yaw += dy * 0.12; P.keys = Math.hypot(ex, ez) > 0.45 ? { KeyW: true } : {}; }, pts);
const walk = async (page, name, n, pts) => { await ev(page, () => { window.__k = 0; }); await shot(page, name, n, null, { each: () => steer(page, pts) }); await ev(page, () => { GS3D.player.keys = {}; }); };

(async () => {
  const b = await L.launch(); const { page, errs } = await L.boot(b);
  log('booted', GROUP);

  if(GROUP === 'cop'){
    await noCustomers(page); await hideAndGo(page);
    const info = await ev(page, () => { const T = GS3D.eng && GS3D.eng.traffic; if(!T) return 'no traffic'; const C = T.sheriffVisit(300); if(!C) return 'no car'; window.__cop = C; C.lightsOn = true; C.lampT = 1; T.cars.forEach(o => { if(o !== C && Math.hypot(o.x - 12.5, o.z - 4.2) < 6.5 && o.g) o.g.visible = false; }); return 'car ok ' + Object.keys(C).slice(0, 20).join(','); });
    log('cop', info);
    const N = +(process.env.COPN || 168);
    const sm = x => x * x * (3 - 2 * x);
    const pos = t => { const u = 1 - Math.pow(1 - t, 1.6); const z = 46 + (4.2 - 46) * u; const k = sm(Math.min(1, Math.max(0, (46 - z) / 34))); return [14.6 + (12.5 - 14.6) * k, z]; };
    const pose = t => { const [x, z] = pos(t), [x2, z2] = pos(Math.min(1, t + 0.01)); let yaw = Math.atan2(x2 - x, z2 - z); if(t >= 0.99) yaw = Math.PI; return [x, z, yaw]; };
    await shot(page, 'cop', N, t => { const [x, z] = pos(t); const cx = lerp([5.5, 1.55, 26], [9.2, 1.5, 14.5], ease(t)); const lk = lerp([x - 0.5, 1.0, z], [10.2, 1.2, 4.2], ease(Math.max(0, t - 0.35) / 0.65)); return [cx, lk]; },
      { each: async i => { await ev(page, ([p]) => { const T = GS3D.eng.traffic, C = window.__cop; T.place(C, p[0], p[1], p[2]); C.t = 300; C.g.visible = true; }, [pose(i / (N - 1))]); } });
  }

  if(GROUP === 'copmap'){
    await noCustomers(page); await hideAndGo(page);
    await ev(page, () => { const T = GS3D.eng.traffic, C = T.sheriffVisit(300); window.__cop = C; T.place(C, 12.5, 4.2, Math.PI); });
    await shot(page, 'copmapA', 2, t => [[4.8, 1.5, 12.5], [9, 1.2, 4.5]]);
    await shot(page, 'copmapB', 2, t => [[9, 1.5, 14], [10, 1.2, 4]]);
    await shot(page, 'copmapC', 2, t => [[12.5, 1.2, 13.5], [11.5, 1.2, 3]]);
  }
  if(GROUP === 'ext'){
    await noCustomers(page); await hideAndGo(page);
    await shot(page, 'road', 120, t => [lerp([14, 1.7, 31], [8, 1.6, 26], ease(t)), lerp([-2, 3.2, 10], [-1, 3.0, 10], t)]);
    await shot(page, 'canopy', 96, t => [lerp([-14, 1.1, 22], [-7, 1.15, 19.5], t), lerp([0, 3.0, 12], [1, 2.8, 12], t)]);
    await shot(page, 'pumps', 72, t => [lerp([3.2, 1.35, 15.2], [2.6, 1.4, 14.2], t), lerp([0, 1.4, 10.8], [-0.4, 1.4, 10.8], t)]);
    await shot(page, 'lotfog', 96, t => [lerp([-12, 1.4, 24], [-6.5, 1.5, 19], ease(t)), [-2, 2.1, 8]]);
    await shot(page, 'foundation', 96, t => [lerp([-4.6, 2.2, -14], [-5.6, 1.9, -19], t), lerp([-8, 0.5, -30], [-8, 0.9, -30], t)]);
  }
  if(GROUP === 'run'){
    await noCustomers(page); await hideAndGo(page);
    await ev(page, () => { window.__cineStage = ''; GS3D.cine.blackoutCharge({ type: 'static-man' }); });
    await shot(page, 'blackout', 260, null, { stop: done(page) }); await ev(page, () => GS3D.cine.free()); await wait(page, 24);
    // lights flicker down the aisle
    await ev(page, () => { const W = GS3D.world; window.__W = { l: W.lights, a: W.hemi ? W.hemi.intensity : 0, e: W.scene.environmentIntensity }; });
    const PAT = i => (i < 10) || (i >= 14 && i < 18) || (i >= 21 && i < 23) || (i >= 70);
    await shot(page, 'flicker', 100, t => [lerp([0.62, 1.6, 1.9], [1.3, 1.55, -2.6], t), lerp([1.64, 1.1, -8], [1.9, 1.15, -8], t)], { each: async i => { await ev(page, on => { const W = GS3D.world, s = window.__W; W.power = on; W.lights = on ? s.l : { sales: false, canopy: false, sign: false, back: false }; if(W.hemi) W.hemi.intensity = on ? s.a : 0.3; W.scene.environmentIntensity = on ? s.e : 0.15; }, PAT(i)); } });
    await ev(page, () => { const W = GS3D.world, s = window.__W; W.power = true; W.lights = s.l; if(W.hemi) W.hemi.intensity = s.a; W.scene.environmentIntensity = s.e; }); await wait(page, 24);
    await ev(page, () => { window.__cineStage = ''; GS3D.cine.backroomEscape({}); });
    await shot(page, 'escape', 300, null, { stop: done(page) });
  }
  if(GROUP === 'skip') await revealShot(page, 'skipping', 'n1-c3', 1);
  if(GROUP === 'static') await revealShot(page, 'static', 'n2-c3', 2);
  if(GROUP === 'hitch') await revealShot(page, 'hitcher', 'n3-c2', 3);
  if(GROUP === 'glass') await revealShot(page, 'glass', 'n5-c5', 5);
  if(GROUP === 'pilgrim'){
    await noCustomers(page); await hideAndGo(page);
    await ev(page, () => { const sc = GS3D.world.scene; if(sc.fog && sc.fog.density !== undefined) sc.fog.density *= 1.6; });
    await figure(page, 'barefoot-pilgrim', 'male-trucker', [-6, 25], [4.6, 18.2], 1.7);
    let revealed = false;
    await shot(page, 'pilgrim', 190, async t => { const p = await figPos(page); return [lerp([8.4, 1.55, 23.5], [7.2, 1.55, 22.2], t), [p[0], 1.42, p[1]]]; },
      { each: async i => { const p = await figPos(page); const d = Math.hypot(p[0] - 7.6, p[1] - 22.7); if(!revealed && (d < 6.6 || i === 120)){ revealed = true; log('pilgrim reveal at', i, d); await revealFig(page, 'barefoot-pilgrim'); } } });
  }
  if(GROUP === 'chill'){
    await noCustomers(page); await hideAndGo(page);
    await ev(page, () => { const sc = GS3D.world.scene; if(sc.fog && sc.fog.density !== undefined) sc.fog.density *= 2.4; });
    await figure(page, 'creek-chill', 'female-denim', [0.6, 15.4], [-3.4, 19.6], 0.8);
    let revealed = false;
    await shot(page, 'chill', 150, async t => { const p = await figPos(page); return [lerp([-7.5, 1.5, 22.0], [-5.8, 1.5, 21.6], t), [p[0], 1.4, p[1]]]; },
      { each: async i => { if(!revealed && i === 84){ revealed = true; await revealFig(page, 'creek-chill'); } } });
  }
  if(GROUP === 'town1' || GROUP === 'townrun'){
    await ev(page, () => { const W = GS3D.weekend; GS3D.game.G.queue.forEach(c => { if(c.state === 'pending') c.state = 'done'; }); GS3D.actors.list.slice().forEach(a => GS3D.actors.remove(a)); window.__wb = W.begin({ fresh: true }); });
    await hideAndGo(page);
    for(let i = 0; i < 200; i++){ await step(page, 2); if(await ev(page, () => !!(GS3D.weekend.active && GS3D.weekend.zone))) break; }
    const setMin = m => ev(page, m => { GS3D.weekend.minute = m; GS3D.weekend.applyLook(); }, m);
    const enter = async (z, o) => { await ev(page, ([z, o]) => { window.__en = GS3D.weekend.enter(z, Object.assign({ instant: true }, o || {})); }, [z, o]); await wait(page, 24); return ev(page, () => GS3D.weekend.zone); };
    if(GROUP === 'town1'){
      await setMin(11 * 60); await enter('main'); await wait(page, 24);
      await walk(page, 'mainwalk', 144, [[200, 12], [200, 30], [200, 44]]);
      await setMin(12 * 60); await enter('diner'); await wait(page, 24);
      await walk(page, 'diner', 96, [[260, 3.5], [258.2, 6.2]]);
      await ev(page, () => { GS3D.weekend.day = 'sun'; }); await setMin(10 * 60 + 40);
      const zc = await enter('church'); log('church zone', zc);
      if(zc === 'church') await walk(page, 'church', 110, [[320, -9], [320, -3]]);
      await setMin(19 * 60 + 20); const zk = await enter('creek'); log('creek zone', zk);
      if(zk === 'creek') await walk(page, 'creek', 110, [[380, -9], [380, 2]]);
    }
    if(GROUP === 'townrun'){
      await setMin(17 * 60 + 20); await enter('main'); await wait(page, 24);
      await ev(page, () => { const P = GS3D.player; P.enabled = false; GS3D.teleport(200, 14, Math.PI, 0); window.__h = GS3D.spawnMonster('lot-lurker', [200, 5], { face: [200, 40], freeze: false }); window.__h.chase(5.4); });
      await shot(page, 'townrun', 180, null, { each: async i => { await ev(page, i => { const P = GS3D.player; const z = 14 + i * (5.0 / 24); const bob = Math.sin(i * 0.95); P.pos.set(200 + 0.5 * Math.sin(i * 0.12), 0, z); if(P.body){ P.body.x = P.pos.x; P.body.z = z; }
        let g = 0; if(i > 70 && i < 112){ const u = i < 80 ? (i - 70) / 10 : i < 98 ? 1 : (112 - i) / 14; g = Math.PI * u * u * (3 - 2 * u); }
        P.yaw = Math.PI - g + 0.05 * Math.sin(i * 0.47); P.pitch = 0.035 * bob - 0.03 * (g / Math.PI); P.enabled = false; }, i); } });
    }
  }

  if(GROUP === 'hide'){
    await noCustomers(page); await hideAndGo(page);
    await ev(page, () => { window.__m = GS3D.spawnMonster('night-manager', [-11.5, 1.7], { face: [0, 1.7], freeze: false, sway: false }); window.__m.walkTo([[-0.5, 1.7]], 1.35); });
    await shot(page, 'hide', 150, t => [[-5.2 + 0.015 * Math.sin(t * 40), 0.64 + 0.012 * Math.sin(t * 23), -0.62], [-5.2 + 3.0 * (t - 0.5), 1.3, 1.7]]);
  }
  if(GROUP === 'bhide'){
    await noCustomers(page); await hideAndGo(page);
    await ev(page, () => { window.__cineStage = ''; GS3D.cine.bernieHide(); });
    await shot(page, 'bernie-hide', 280, null, { stop: done(page) });
  }
  if(GROUP === 'decide'){
    await toNight(page, 1); await ev(page, () => window.__hcManual(true)); await wait(page, 6);
    log('decide', await ev(page, () => { const g = GS3D.game, A = GS3D.actors; g.G.queue.forEach(q => { if(q.state === 'pending') q.arrive = 1e9; }); const c = g.G.queue.find(q => q.id.startsWith('n1-c3')); window.__c = c;
      A.list.slice().forEach(a => { if(!c.actor || a !== c.actor) a.root.visible = false; }); if(!c.actor) c.actor = A.spawn(c, c.kinds || new Set()); const a = c.actor; a.root.position.set(-5.2, 0, 0.85); if(a.body){ a.body.x = -5.2; a.body.z = 0.85; } a.root.visible = true; a.root.rotation.y = Math.PI; a.faceYaw = Math.PI; a.path = [];
      g.G.cur = c; c.state = 'counter'; c.greeted = true; try{ g.showChoices && g.showChoices(c); }catch(e){} return 'ok'; }));
    await ev(page, () => { window.__W = { l: GS3D.world.lights, a: GS3D.world.hemi ? GS3D.world.hemi.intensity : 0, e: GS3D.world.scene.environmentIntensity }; });
    await shot(page, 'decide', 132, t => { const k = Math.max(0, (t * 132 - 78) / 18); return [lerp([-5.08, 1.62, -0.85], [-5.16, 1.62, -0.55], Math.min(1, t * 132 / 78)).map((v, i) => i === 2 ? v + 0.55 * Math.min(1, k) * Math.min(1, k) : v), [-5.2, 1.5, 0.85]]; },
      { each: async (i) => { await ev(page, () => { const c = window.__c; GS3D.actors.list.forEach(a => { if(a !== c.actor) a.root.visible = false; }); });
        if(i === 78) await ev(page, () => { const W = GS3D.world; W.power = false; W.lights = { sales: false, canopy: false, sign: false, back: false }; if(W.hemi) W.hemi.intensity = 0.3; W.scene.environmentIntensity = 0.15; const c = window.__c, E = GS3D.eng; E.creatures.kit.play(c.actor, E.creatures.type(c.creature.type), 'attack'); }); } });
  }
  if(GROUP === 'camcheck'){
    await toNight(page, 2); await hideAndGo(page);
    await ev(page, () => { GS3D.game.G.queue.forEach(q => { if(q.state === 'pending') q.arrive = 1e9; }); GS3D.actors.list.forEach(a => { a.root.visible = false; }); });
    await shot(page, 'camcheck', 120, async (t, i) => { const mp = await ev(page, () => GS3D.eng.monitorPos.toArray()); const turn = Math.min(1, Math.max(0, (i - 62) / 9)); const e = turn * turn * (3 - 2 * turn);
      const tgt = [mp[0] + (-5.2 - mp[0]) * e, 1.5 + (0 * e), mp[2] + (-3.4 - mp[2]) * e]; return [[-5.2 + 0.01 * Math.sin(i * 0.2), 1.6, -1.05], i < 62 ? [mp[0], mp[1], mp[2]] : tgt]; },
      { each: async (i) => { if(i === 54) await ev(page, () => { window.__m = GS3D.spawnMonster('night-manager', [-5.2, -3.6], { face: [-5.2, -1.0], freeze: true, sway: false }); }); if(i === 76) await ev(page, () => { window.__m.freeze(false); window.__m.chase(7.5); }); } });
  }
  if(GROUP === 'crowd'){
    await noCustomers(page); await hideAndGo(page);
    await ev(page, () => { GS3D.spawnCrowd(GS3D.monsterTypes(), 'lot', { count: 26 }); const sc = GS3D.world.scene; if(sc.fog && sc.fog.density !== undefined) sc.fog.density *= 0.8; });
    await wait(page, 12);
    await shot(page, 'crowd', 144, t => [lerp([4.5, 5.2, 33], [2.0, 3.4, 27.5], ease(t)), [-0.5, 1.3, 8]]);
  }

  log('errors', errs.length, JSON.stringify(errs.slice(0, 3))); await b.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });

