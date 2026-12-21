// HOLLOW CREEK trailer v4 capture. GROUP=<a|b|c|town> node shots.js   (ONLY=<shot,shot> to limit)
// 1280x720, q=low, fixed 1/24 s clock, one screenshot per frame. Live game with ?test&trailer hooks only; nothing here changes the game.
// Camera positions come from the v4 scouting passes (capture/scout*.js) and v3 (v3shots.js).
const L = require('./lib'); const { lerp, ease, ev, step, wait, shot, log } = L;
const GROUP = process.env.GROUP || 'a';
const noCustomers = (page) => ev(page, () => { GS3D.game.G.queue.forEach(c => { if(c.state === 'pending') c.arrive = 1e9; }); });
async function hideAndGo(page){ await L.hide(page, true); await ev(page, () => window.__hcManual(true)); await wait(page, 6); }
const done = (page) => () => ev(page, () => window.__cineStage === 'done');
const cine = (page, pos, look) => ev(page, ([p, l]) => { if(GS3D.weekend) GS3D.weekend._ownCam = false; GS3D.cine.to(p, l); }, [pos, look]);
const forceCams = (page) => ev(page, () => { const W = GS3D.world; W.cams.forEach(c => GS3D.fx.renderCam(W.scene, c, 0.1)); });

// station night: fog under the canopy, props visible (broom straws-up, plate)
async function stationNight(page){
  await noCustomers(page); await hideAndGo(page);
  await ev(page, () => { const st = GS3D.game.story; if(st && st.plateMesh) st.plateMesh.visible = true; const sc = GS3D.world.scene; if(sc.fog && sc.fog.density !== undefined) sc.fog.density *= 1.5; });
  await wait(page, 12);
}

(async () => {
  const b = await L.launch(); const { page, errs } = await L.boot(b);
  log('booted', GROUP);

  // ---------------- group a: 01 station arrival, 02 counter & CCTV ----------------
  if(GROUP === 'a'){
    await stationNight(page);
    // 01a fog under the canopy, push in toward the store
    await shot(page, '01a_canopy', 120, t => [lerp([-14, 1.1, 22], [-7, 1.15, 19.5], ease(t)), lerp([0, 3.0, 12], [1, 2.8, 12], t)]);
    // 01b haint-blue canopy trim (from outside, tilt up the trim)
    await shot(page, '01b_haint', 72, t => [lerp([-9.5, 1.3, 8.6], [-8.6, 1.5, 8.2], t), lerp([-4, 2.9, 5.2], [-3, 3.1, 5.2], t)]);
    // 01c front door from inside, slow push
    await shot(page, '01c_door', 72, t => [lerp([-1.5, 1.6, -1.0], [-0.6, 1.6, 0.4], ease(t)), lerp([3.5, 1.5, 5.5], [3.8, 1.5, 5.5], t)]);
    // 01d Miss Bernie's plate on the counter
    await ev(page, () => { const st = GS3D.game.story; if(st && st.plateMesh) st.plateMesh.visible = true; });
    await shot(page, '01d_plate', 72, t => [lerp([-4.6, 1.6, -1.35], [-3.9, 1.4, -0.95], ease(t)), [-4.0, 1.02, -0.1]]);
    // 01e player clocks in: clerk's-eye view behind the register, slow push toward the counter
    await shot(page, '01e_clockin', 72, t => [lerp([-5.2, 1.66, -2.3], [-5.2, 1.62, -1.35], ease(t)), [-5.2, 1.25, 1.2]]);

    // 02 counter & CCTV: customer staged at the counter, store CCTV camera aimed at the counter so the same person is on the monitor
    log('stage', await ev(page, () => { const g = GS3D.game, A = GS3D.actors; g.G.queue.forEach(q => { if(q.state === 'pending') q.arrive = 1e9; });
      const c = g.G.queue.find(q => q.state !== 'done') || g.G.queue[0]; if(!c) return 'no customer'; window.__c = c;
      A.list.slice().forEach(a => { if(!c.actor || a !== c.actor) a.root.visible = false; });
      if(!c.actor) c.actor = A.spawn(c, c.kinds || new Set()); const a = c.actor; a.root.position.set(-5.2, 0, 0.85); if(a.body){ a.body.x = -5.2; a.body.z = 0.85; } a.root.visible = true; a.root.rotation.y = Math.PI; a.faceYaw = Math.PI; a.path = [];
      g.G.cur = c; c.state = 'counter'; c.greeted = true;
      const cam = GS3D.world.cams.find(x => x.id === 'store').cam; cam.position.set(-2.2, 2.75, -2.3); cam.lookAt(-5.2, 1.25, 0.85); cam.fov = 50; cam.updateProjectionMatrix();
      return 'staged ' + c.id; }));
    await forceCams(page); await wait(page, 12);
    const keep = async () => { await ev(page, () => { const c = window.__c; GS3D.actors.list.forEach(a => { if(a !== c.actor) a.root.visible = false; }); const a = c.actor; a.root.position.set(-5.2, 0, 0.85); if(a.body){ a.body.x = -5.2; a.body.z = 0.85; } a.root.rotation.y = Math.PI; a.faceYaw = Math.PI; }); await forceCams(page); };
    // 02a customer at the counter, facing the clerk; slow push in
    await shot(page, '02a_counter', 168, t => [lerp([-5.2, 1.62, -1.45], [-5.2, 1.58, -0.55], ease(t)), [-5.2, 1.45, 0.85]], { each: keep });
    // 02b the same customer on the CCTV monitor wall, slow push in
    await shot(page, '02b_cctv', 168, t => [lerp([-7.5, 1.52, -1.8], [-8.45, 1.5, -1.8], ease(t)), [-9.2, 1.5, -1.8]], { each: keep });
  }

  // ---------------- group c: 07 hide, 08 lights out, 09 store chase ----------------
  if(GROUP === 'c'){
    await noCustomers(page); await hideAndGo(page);
    // 07 hide: Bernie pulls the clerk down behind the counter while the wrong customer is at the register (story cine)
    await ev(page, () => { window.__cineStage = ''; GS3D.cine.bernieHide(); });
    await shot(page, '07_hide', 330, null, { stop: done(page) });
    await ev(page, () => GS3D.cine.free()); await wait(page, 24);

    // 08 lights out: aisle, lights flicker and die, something moves in the dark
    await noCustomers(page);
    await ev(page, () => { GS3D.clearMonsters && GS3D.clearMonsters(); GS3D.actors.list.forEach(a => { a.root.visible = false; });
      const W = GS3D.world; window.__W = { l: Object.assign({}, W.lights), a: W.hemi ? W.hemi.intensity : 0, e: W.scene.environmentIntensity, p: W.power };
      window.__m = GS3D.spawnMonster('night-manager', [1.64, -7.6], { face: [1.3, 1.9], freeze: true, sway: false }); });
    const PAT = i => i < 30 ? !((i >= 12 && i < 15) || (i >= 20 && i < 22)) : i < 36 ? (i % 3 === 0) : false;
    await shot(page, '08_lights_out', 336, t => [lerp([0.62, 1.6, 1.9], [1.3, 1.55, -2.6], ease(t)), lerp([1.64, 1.1, -8], [1.8, 1.15, -8], t)],
      { each: async i => { const on = PAT(i);
        await ev(page, ([on, i]) => { const W = GS3D.world, s = window.__W; W.power = on; W.lights = on ? s.l : { sales: false, canopy: false, sign: false, back: false };
          if(W.hemi) W.hemi.intensity = on ? s.a : (i < 120 ? 0.34 : 0.26); W.scene.environmentIntensity = on ? s.e : 0.16;
          const m = window.__m; if(m){ if(i === 110){ m.freeze(false); m.walkTo([[1.5, -3.2]], 0.9); } if(!on && i > 40){ m.actor.root.visible = true; } } }, [on, i]); } });
    await ev(page, () => { const W = GS3D.world, s = window.__W; W.power = s.p; W.lights = s.l; if(W.hemi) W.hemi.intensity = s.a; W.scene.environmentIntensity = s.e; if(window.__m) window.__m.remove(); });
    await wait(page, 24);

    // 09 store chase: disguise drop (true-form rip-out) at the counter, then the backroomEscape run out through the store
    log('reveal', await ev(page, () => { const g = GS3D.game, A = GS3D.actors; g.G.queue.forEach(q => { if(q.state === 'pending') q.arrive = 1e9; });
      const c = g.G.queue.find(q => q.id.startsWith('n2-c3')) || g.G.queue.find(q => q.state !== 'done') || g.G.queue[0]; if(!c) return 'no customer'; window.__c = c;
      A.list.slice().forEach(a => { if(!c.actor || a !== c.actor) a.root.visible = false; });
      if(!c.actor) c.actor = A.spawn(c, c.kinds || new Set()); const a = c.actor; a.root.position.set(-5.2, 0, 0.85); if(a.body){ a.body.x = -5.2; a.body.z = 0.85; } a.root.visible = true; a.root.rotation.y = Math.PI; a.faceYaw = Math.PI; a.path = [];
      g.G.cur = c; c.state = 'counter'; c.greeted = true; return 'staged ' + c.id; }));
    await shot(page, '09a_reveal', 120, t => [lerp([-5.08, 1.63, -0.75], [-5.16, 1.62, -0.12], ease(t)), [-5.2, 1.52, 0.85]],
      { each: async i => { await ev(page, () => { const c = window.__c; GS3D.actors.list.forEach(a => { if(a !== c.actor) a.root.visible = false; }); });
        if(i === 30){ log('serve at', i); await ev(page, () => { window.__d = GS3D.game.decide('serve'); }); } } });
    await ev(page, () => GS3D.cine.free());
    await ev(page, () => { GS3D.actors.list.forEach(a => { a.root.visible = false; }); window.__cineStage = ''; GS3D.cine.backroomEscape({}); });
    await shot(page, '09b_escape', 340, null, { stop: done(page) });
  }

  // ---------------- group b: 10 lot chase, 11 sheriff arrival, 13 empty lot ----------------
  if(GROUP === 'b'){
    await noCustomers(page); await hideAndGo(page);
    await ev(page, () => { const sc = GS3D.world.scene; if(sc.fog && sc.fog.density !== undefined) sc.fog.density *= 1.6; });
    // 10 lot chase: first-person run across the wet lot under the canopy, glance back once
    await ev(page, () => { const P = GS3D.player; P.enabled = false; GS3D.teleport(-1.0, 5.2, 0, 0); window.__h = GS3D.spawnMonster('lot-lurker', [-1.0, 3.6], { face: [-1.0, 30], freeze: false }); window.__h.chase(4.6); });
    await shot(page, '10_lot_chase', 288, null, { each: async i => { await ev(page, i => { const P = GS3D.player; const z = 5.2 + i * (5.2 / 24); const bob = Math.sin(i * 1.05);
      P.pos.set(-1.0 + 2.2 * (i / 288) + 0.35 * Math.sin(i * 0.1), 0, z); if(P.body){ P.body.x = P.pos.x; P.body.z = z; }
      let g = 0; if(i > 120 && i < 168){ const u = i < 132 ? (i - 120) / 12 : i < 154 ? 1 : (168 - i) / 14; g = Math.PI * u * u * (3 - 2 * u); }
      P.yaw = 0 + g + 0.04 * Math.sin(i * 0.5); P.pitch = 0.03 * bob; P.enabled = false;
      GS3D.cine.to([P.pos.x, 1.58 + 0.06 * Math.abs(bob), P.pos.z], [P.pos.x - Math.sin(P.yaw) * 5, 1.45 + 0.05 * bob, P.pos.z - Math.cos(P.yaw) * 5]); }, i); } });
    await ev(page, () => { if(window.__h) window.__h.remove(); GS3D.cine.free(); });
    await wait(page, 12);

    // 11 sheriff arrival: Boone's cruiser (sheriffVisit) rolls in with the light bar flashing, under the canopy, stops
    const info = await ev(page, () => { const T = GS3D.eng && GS3D.eng.traffic; if(!T) return 'no traffic'; const C = T.sheriffVisit(300); if(!C) return 'no car'; window.__cop = C; C.lightsOn = true; C.lampT = 1; T.cars.forEach(o => { if(o !== C && Math.hypot(o.x - 12.5, o.z - 4.2) < 6.5 && o.g) o.g.visible = false; }); return 'car ok'; });
    log('cop', info);
    const N = 288, sm = x => x * x * (3 - 2 * x);
    const pos = t => { const u = 1 - Math.pow(1 - t, 1.6); const z = 46 + (4.2 - 46) * u; const k = sm(Math.min(1, Math.max(0, (46 - z) / 34))); return [14.6 + (12.5 - 14.6) * k, z]; };
    const pose = t => { const [x, z] = pos(t), [x2, z2] = pos(Math.min(1, t + 0.01)); let yaw = Math.atan2(x2 - x, z2 - z); if(t >= 0.99) yaw = Math.PI; return [x, z, yaw]; };
    await shot(page, '11_sheriff', N, t => { const [x, z] = pos(t); const cx = lerp([5.5, 1.55, 26], [9.2, 1.5, 14.5], ease(t)); const lk = lerp([x - 0.5, 1.0, z], [10.2, 1.2, 4.2], ease(Math.max(0, t - 0.35) / 0.65)); return [cx, lk]; },
      { each: async i => { await ev(page, ([p]) => { const T = GS3D.eng.traffic, C = window.__cop; T.place(C, p[0], p[1], p[2]); C.t = 300; C.g.visible = true; }, [pose(i / (N - 1))]); } });

    // 13 empty lot: wide shot, canopy lights on, heavy fog, slow push
    await ev(page, () => { const T = GS3D.eng.traffic; if(T && T.sheriffLeave) T.sheriffLeave(); GS3D.clearMonsters && GS3D.clearMonsters(); const W = GS3D.world; W.power = true; W.lights = Object.assign({}, W.lights, { canopy: true, sign: true });
      const sc = W.scene; if(sc.fog && sc.fog.density !== undefined) sc.fog.density *= 1.25; });
    await wait(page, 12);
    await shot(page, '13_empty_lot', 300, t => [lerp([4.5, 4.6, 34], [1.5, 3.2, 28], ease(t)), [-0.5, 2.0, 8]]);
  }

  // ---------------- group town: 03 main street, 04 diner, 05 church, 06 ridge/creek, 12 second shift ----------------
  if(GROUP === 'town'){
    await ev(page, () => { const W = GS3D.weekend; GS3D.game.G.queue.forEach(c => { if(c.state === 'pending') c.state = 'done'; }); GS3D.actors.list.slice().forEach(a => GS3D.actors.remove(a)); window.__wb = W.begin({ fresh: true }); });
    await hideAndGo(page);
    for(let i = 0; i < 200; i++){ await step(page, 2); if(await ev(page, () => !!(GS3D.weekend.active && GS3D.weekend.zone))) break; }
    const go = async (z, m, day) => { await ev(page, ([z, m, day]) => { const W = GS3D.weekend; if(day) W.day = day; W.minute = m; W.applyLook(); window.__en = W.enter(z, { instant: true, quiet: true }); }, [z, m, day]); await wait(page, 30); await ev(page, ([z, m]) => { GS3D.weekend.minute = m; GS3D.weekend.applyLook(); GS3D.weekend._ownCam = false; }, [z, m]); await wait(page, 12); log('zone', await ev(page, () => GS3D.weekend.zone)); };
    const camTown = (A, B, LA, LB) => async (t) => { await ev(page, () => { GS3D.weekend._ownCam = false; }); return [lerp(A, B, ease(t)), LB ? lerp(LA, LB, t) : LA]; };

    await go('main', 11 * 60);
    await shot(page, '03a_main', 168, camTown([200.6, 1.7, 4.5], [200.2, 1.7, 12], [198.0, 1.5, 20]));
    await shot(page, '03b_cruiser', 132, camTown([203, 2.2, 30], [200.5, 1.9, 22], [199, 1.4, 8], [196.5, 1.4, 10]));
    await go('diner', 12 * 60);
    await shot(page, '04a_diner', 144, camTown([259.7, 1.6, 0.7], [260.0, 1.55, 2.6], [260.4, 1.3, 6.5]));
    await shot(page, '04b_regular', 156, camTown([261.6, 1.45, 3.75], [262.5, 1.4, 3.75], [263.75, 1.1, 3.75]));
    await go('church', 10 * 60 + 40, 'sun');
    await shot(page, '05a_church', 150, camTown([320, 1.6, 2], [320, 1.6, 6.5], [320, 2.4, 19]));
    await shot(page, '05b_lawn', 150, camTown([326, 1.7, 9], [328.5, 1.6, 7], [335, 0.9, 3]));
    await go('road', 19 * 60 + 10);
    await shot(page, '06a_ridge', 120, camTown([120, 1.7, 50], [120, 1.7, 70], [120, 1.5, 90]));
    await go('creek', 22 * 60, 'sun');
    await ev(page, () => { const S = GS3D.world.scene; window.__L = []; S.traverse(n => { if(n.isHemisphereLight || n.isDirectionalLight || n.isAmbientLight) window.__L.push(n); });
      window.__moon = () => { window.__L.forEach(n => { if(n.isHemisphereLight) n.intensity = 1.1; if(n.isDirectionalLight){ n.intensity = 1.6; n.color.setHex(0x9fb4d8); } }); GS3D.renderer.toneMappingExposure = 1.5; };
      const c = GS3D.weekend.creek; if(c){ c.mouths.forEach(m => { m.visible = true; m.material.opacity = 0.7; }); } });
    const moon = async () => { await ev(page, () => { window.__moon(); GS3D.weekend._ownCam = false; }); };
    await shot(page, '06b_creek', 120, camTown([380, 1.6, -4], [380, 1.55, 1.5], [380, 0.4, 11]), { each: moon });
    await shot(page, '06c_mouths', 108, camTown([380, 1.5, 4], [379.6, 1.25, 7.6], [380, 0.0, 12.5], [380.5, -0.1, 12.8]), { each: moon });

    // 12 second shift through the glass
    await ev(page, () => { window.__d = GS3D.cine.double(); }); await wait(page, 60);
    log('double', await ev(page, () => [GS3D.weekend.zone, !!GS3D.weekend.double]));
    await ev(page, () => { const d = GS3D.weekend.double; if(d) d.root.traverse(n => { if(n.isMesh && n.material && n.material.type === 'MeshBasicMaterial' && n.material.map) n.visible = false; }); });
    await shot(page, '12_second_shift', 252, camTown([-7.4, 1.65, 5.4], [-6.4, 1.65, 4.4], [-5.2, 1.32, -1.05]));
  }

  log('errors', errs.length, JSON.stringify(errs.slice(0, 3))); await b.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
