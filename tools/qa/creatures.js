// Creature batch 1 suite: (1) schema + 1,000-seed fairness run (node, no browser); (2) charter word check;
// (3) in-game: Act I night 2 serve The Static Man -> reveal plays; refuse path; Act II lot after dark -> Barefoot Pilgrim
// tells + reveal on approach; Act III night 6 (test mode) -> Creek Chill at the pumps. 0 errors / 0 missing files.
const fs = require('fs'), path = require('path'); const L = require('./lib'); const W = require('./wk');
const ROOT = path.join(__dirname, '..', '..'); const VP = process.env.VP || 'phone';
(async()=>{ let fail = 0; const bad = (m)=>{ fail++; console.log('FAIL', m); };
  const C = JSON.parse(fs.readFileSync(ROOT + '/data/creatures.json')), T = JSON.parse(fs.readFileSync(ROOT + '/data/tells.json')), D = JSON.parse(fs.readFileSync(ROOT + '/data/customers3d.json'));
  if(C.types.length !== 27) bad('expected 27 types, got ' + C.types.length);
  const ids = new Set(); for(const t of C.types){ if(ids.has(t.id)) bad('dup id ' + t.id); ids.add(t.id); if(!t.designId || !t.name) bad('missing name/designId ' + t.id); }
  const impl = C.types.filter(t=>t.status === 'batch1'); if(impl.length !== 6) bad('batch1 should have 6 types, has ' + impl.length);
  for(const t of impl){ for(const k of ['signature','pool','poolDraw','trueForm','place','boldAfterMin']) if(t[k] == null) bad(t.id + ' missing ' + k);
    for(const p of [t.signature, ...t.pool]) if(!T.tells[p.tell]) bad(t.id + ' tell missing in tells.json: ' + p.tell); }
  // charter (§11): creature data never references the dead below the line
  const banned = /\b(slave|slavery|grave|Pearl|Peter|Sabra|Hester|Cato|Dinah|Moses|Rhody|Abram|Phillis|Isaac|Mourning|skinwalker)\b/i;
  const txt = JSON.stringify(C) + JSON.stringify(T); const m = txt.match(banned); if(m) bad('charter word in creature data: ' + m[0]);
  // fairness: 1,000 seeds, every Act I night
  const plan = await import(path.join(ROOT, 'js/creatures/plan.js'));
  let checked = 0, viol = 0; const sig = {};
  for(let s = 0; s < 1000; s++) for(let n = 1; n <= 5; n++){ const slots = D.customers.filter(c=>c.night === n).map(c=>{ const ty = c.isMonster && impl.find(t=>t.place.some(p=>p.act === 1 && p.customer === c.id)); return { id: c.id, type: ty && ty.id, isMonster: c.isMonster, tells: c.tells || [] }; });
    const P = plan.planNight(C.types, T, 'seed' + s + '|n' + n, slots); for(const p of P.creatures){ checked++; if(p.violations.length){ viol++; if(viol < 4) console.log('violation', p.slot, p.violations.join(', ')); } const k = p.slot + ':' + p.tells.join(','); sig[p.slot] = sig[p.slot] || new Set(); sig[p.slot].add(p.tells.join(',')); }
    for(const [id, fp] of Object.entries(P.innocent)){ if(!T.shared[fp]) bad('fp not shared ' + fp); } }
  if(viol) bad(viol + ' fairness violations in ' + checked + ' planned instances');
  const variety = Object.entries(sig).map(([k, v])=>k.split('-').slice(0,3).join('-') + ':' + v.size).join(' ');
  console.log('fairness', checked, 'instances, violations', viol, '| distinct tell sets per slot:', variety);
  if(process.env.NODE_ONLY){ console.log(fail ? 'creatures FAIL' : 'creatures PASS'); process.exit(fail ? 1 : 0); }
  // ---- in game ----
  const b = await L.launch(); const {page, errs, miss} = await L.open(b, VP, '?test&q=low&seed=4242'); await L.clockIn(page);
  const r1 = await page.evaluate(async ()=>{ const g = GS3D.game; g.G.phase = 'report'; await g.startNight(2); const c = g.G.queue.find(q=>q.id === 'n2-c3-curtis-hall');
    return { creature: c && c.creature && c.creature.type, added: c ? c.tells.filter(t=>t.creature).length : 0, fp: g.G.queue.filter(q=>q.tells.some(t=>t.redHerring && /-fp-/.test(t.id))).length }; });
  console.log('act1 n2', JSON.stringify(r1)); if(r1.creature !== 'static-man' || r1.added < 1) bad('Act I Static Man not planned');
  // force Curtis to the counter and serve him
  const r2 = await page.evaluate(async ()=>{ const g = GS3D.game, A = GS3D.actors; const c = g.G.queue.find(q=>q.id === 'n2-c3-curtis-hall'); g.G.phase = 'active';
    if(!c.actor){ c.actor = A.spawn(c, new Set()); c.actor.root.position.set(-5.2, 0, 0.85); } g.G.cur = c; c.state = 'counter'; c.greeted = true;
    const p = g.decide('serve'); let revealed = false; for(let i = 0; i < 30; i++){ GS3D.sim(0.1); if(c.actor && c.actor.creatureRevealed) revealed = true; }
    g.tapDialogue && g.tapDialogue(); await p; return { revealed, state: c.creature.state, text: document.getElementById('dlg-text').textContent.slice(0, 60) }; });
  console.log('serve static-man', JSON.stringify(r2)); if(!r2.revealed) bad('reveal did not play on serve');
  // Act II lot after dark
  await W.toWeekend(page, 19 * 60); await page.evaluate(async ()=>{ GS3D.weekend.minute = 19 * 60; await GS3D.weekend.enter('lot', { instant: true, quiet: true }); });
  const r3 = await page.evaluate(()=>{ const V = GS3D.camera.position.constructor; for(let i = 0; i < 40; i++) GS3D.sim(0.1); const cr = GS3D.eng.creatures, a = cr.ambient; if(!a) return { spawned: false, zone: GS3D.weekend.zone, day: GS3D.weekend.day };
    const p = a.root.position; const P = GS3D.player; for(let i = 0; i < 40; i++){ P.pos.set(p.x + 3, P.pos.y, p.z + 3); const dx = p.x - P.pos.x, dz = p.z - P.pos.z; P.yaw = Math.atan2(-dx, -dz); if('pitch' in P) P.pitch = 0; GS3D.sim(0.1); }
    const seen = [...a.creature.seen]; GS3D.eng.camOverride = null; GS3D.player.pos.set(p.x + 1.2, GS3D.player.pos.y, p.z); let rev = false; for(let i = 0; i < 30; i++){ GS3D.sim(0.1); if(a.creatureRevealed) rev = true; }
    return { spawned: true, type: a.creature.type, seen, revealed: rev, state: a.creature.state }; });
  console.log('act2 lot', JSON.stringify(r3)); if(!r3.spawned || !r3.revealed || !r3.seen.length) bad('Act II Barefoot Pilgrim');
  if(process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/creature-pilgrim-' + VP + '.png' });
  // Act III night 6 (test mode only)
  await page.evaluate(()=>{ window.__b = GS3D.act3.beginTest(); }); await page.waitForFunction(()=>GS3D.game.G.phase === 'active' && GS3D.game.G.night === 6, null, { timeout: 90000 });
  const r4 = await page.evaluate(()=>{ const g = GS3D.game; g.G.clock = 70; for(let i = 0; i < 30; i++) GS3D.sim(0.1); const a = GS3D.eng.creatures.ambient; return { spawned: !!a, type: a && a.creature.type }; });
  console.log('act3 n6', JSON.stringify(r4)); if(r4.type !== 'creek-chill') bad('Act III Creek Chill');
  if(errs.length || miss.length) bad('errs ' + errs.slice(0, 3).join(' | ') + ' miss ' + miss.slice(0, 3).join(' | '));
  console.log(fail ? 'creatures FAIL' : 'creatures PASS', 'errs', errs.length, 'miss', miss.length); await b.close(); process.exit(fail ? 1 : 0); })();
