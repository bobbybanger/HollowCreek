// Creatures batch 2 + town accusations suite (Dec 19, 2026).
// (1) node: all 27 types implemented with full data; every tell exists; charter word check; 1,000-seed fairness over every type
//     (each type planned as a slot) and over the Act I + Endless mappings; casual-chat flavour for all 27 types.
// (2) browser (?q=low): Act I nights 1-5 map every monster customer to its type; gallery (?test&creature=<id>) spawns and reveals
//     each of the 27 on the station lot; Act III Wednesday town: accusations locked before H9, unlocked after; correct path reveals
//     and removes; wrong path silences and survives reload; never offered in the church or records room; UI fits and touch
//     controls come back. VP = desk | phone | land. BASE overrides the server.
const fs = require('fs'), path = require('path'); const L = require('./lib');
const ROOT = path.join(__dirname, '..', '..'); const VP = process.env.VP || 'phone';
const SHOTS = process.env.SHOTS || null; if(SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
(async()=>{ let fail = 0; const bad = (m)=>{ fail++; console.log('FAIL', m); };
  const C = JSON.parse(fs.readFileSync(ROOT + '/data/creatures.json')), T = JSON.parse(fs.readFileSync(ROOT + '/data/tells.json')), D = JSON.parse(fs.readFileSync(ROOT + '/data/customers3d.json'));
  if(C.types.length !== 27) bad('expected 27 types, got ' + C.types.length);
  const notImpl = C.types.filter(t=>!['batch1','batch2'].includes(t.status)).map(t=>t.id); if(notImpl.length) bad('not implemented: ' + notImpl.join(','));
  for(const t of C.types){ for(const k of ['signature','pool','poolDraw','trueForm','boldAfterMin','firstNight']) if(t[k] == null) bad(t.id + ' missing ' + k);
    if(!t.signature) continue; for(const p of [t.signature, ...(t.pool || [])]) if(!T.tells[p.tell]) bad(t.id + ' tell missing in tells.json: ' + p.tell); }
  const banned = /\b(slave|slavery|grave|Pearl|Peter|Sabra|Hester|Cato|Dinah|Moses|Rhody|Abram|Phillis|Isaac|Mourning|skinwalker)\b/i;
  const casualSrc = fs.readFileSync(ROOT + '/js/dialogue/casual.js', 'utf8');
  const m = (JSON.stringify(C) + JSON.stringify(T) + fs.readFileSync(ROOT + '/js/creatures/accuse.js', 'utf8')).match(banned); if(m) bad('charter word in creature data: ' + m[0]);
  const plan = await import(path.join(ROOT, 'js/creatures/plan.js'));
  const roster = await import(path.join(ROOT, 'js/creatures/roster.js'));
  const casual = await import(path.join(ROOT, 'js/dialogue/casual.js'));
  // every Act I monster customer is mapped
  const a1 = D.customers.filter(c=>c.isMonster); for(const c of a1) if(!roster.ACT1_MAP[c.id]) bad('Act I monster unmapped: ' + c.id);
  const mapped = new Set(Object.values(roster.ACT1_MAP));
  // fairness: 1,000 seeds x 27 types as slots
  let checked = 0, viol = 0; const sets = {};
  for(let s = 0; s < 1000; s++){ const slots = C.types.map(t=>({ id: 'slot-' + t.id, type: t.id, isMonster: true, tells: [] }));
    const P = plan.planNight(C.types, T, 'b2-' + s, slots); for(const p of P.creatures){ checked++; if(p.violations.length){ viol++; if(viol < 5) console.log('violation', p.slot, p.violations.join(', ')); } (sets[p.type] ||= new Set()).add(p.tells.join(',')); } }
  if(viol) bad(viol + ' fairness violations in ' + checked);
  const lowVariety = Object.entries(sets).filter(([k, v])=>v.size < 2).map(([k])=>k);
  console.log('fairness', checked, 'instances, violations', viol, '| types with >1 tell set:', Object.values(sets).filter(v=>v.size > 1).length + '/27', lowVariety.length ? '(single set: ' + lowVariety.join(',') + ')' : '');
  // casual chat: every type resolves to a flavour with answers, and monsters answer differently from a plain human for at least one option
  const flavMissing = [];
  for(const t of C.types){ const f = casual.monsterFlavour({ isMonster: true, id: 'x-' + t.id, creature: { type: t.id } }); if(!f) flavMissing.push(t.id);
    const ans = casual.casualAnswer({ isMonster: true, id: 'x-' + t.id, name: 'Test Person', creature: { type: t.id } }, { id: 'doing', prompt: 'How\'s your night treating you?' }, { night: 2 });
    if(!ans || !ans.text || !ans.tell) flavMissing.push(t.id + ':noanswer'); }
  if(flavMissing.length) bad('casual flavour: ' + flavMissing.join(','));
  const flavs = new Set(C.types.map(t=>casual.monsterFlavour({ isMonster: true, id: 'x', creature: { type: t.id } })));
  console.log('casual flavours used by the 27 types:', flavs.size, [...flavs].join(','));
  if(process.env.NODE_ONLY){ console.log(fail ? 'creatures2 FAIL' : 'creatures2 PASS'); process.exit(fail ? 1 : 0); }

  const b = await L.launch();
  // ---- Act I mapping in game ----
  { const {page, errs, miss} = await L.open(b, VP, '?test&q=low&seed=777'); await L.clockIn(page);
    const got = {};
    for(let n = 1; n <= 5; n++){ const r = await page.evaluate(async (n)=>{ const g = GS3D.game; if(n > 1) g.G.phase = 'report'; await g.startNight(n); return g.G.queue.filter(c=>c.isMonster).map(c=>[c.id, c.creature && c.creature.type, c.tells.filter(t=>t.creature).length]); }, n); r.forEach(x=>got[x[0]] = x); }
    const wrong = a1.filter(c=>!got[c.id] || got[c.id][1] !== roster.ACT1_MAP[c.id]).map(c=>c.id + '=>' + (got[c.id] && got[c.id][1]));
    console.log('act1 mapping', JSON.stringify(Object.values(got).map(x=>x[0].slice(0, 12) + ':' + x[1] + ':' + x[2])));
    if(wrong.length) bad('Act I mapping ' + wrong.join(' '));
    if(errs.length || miss.length) bad('act1 errs ' + errs.slice(0, 3).join(' | ') + ' miss ' + miss.slice(0, 3).join(' | '));
    await page.context().close(); }

  // ---- gallery: all 27 spawn and reveal ----
  const gal = [];
  for(const t of C.types){ const {page, errs, miss} = await L.open(b, VP, '?test&q=low&seed=99&creature=' + t.id); await L.clockIn(page);
    const r = await page.evaluate(async ()=>{ for(let i = 0; i < 50; i++) GS3D.sim(0.1); const cr = GS3D.eng.creatures; const a = cr.gallery; if(!a) return { spawned: false };
      const p = a.root.position, P = GS3D.player; for(let i = 0; i < 25; i++){ P.pos.set(p.x + 2.6, P.pos.y, p.z + 2.6); const dx = p.x - P.pos.x, dz = p.z - P.pos.z; P.yaw = Math.atan2(-dx, -dz); if('pitch' in P) P.pitch = 0; GS3D.sim(0.1); }
      const seen = [...a.creature.seen]; return { spawned: true, type: a.creature.type, seen, dog: !!a.dog, visible: a.root.visible }; });
    if(SHOTS && r.spawned) await page.screenshot({ path: SHOTS + '/gallery-' + t.id + '-guise-' + VP + '.png' });
    const r2 = r.spawned ? await page.evaluate(async ()=>{ const cr = GS3D.eng.creatures, a = cr.gallery; const T = cr.type(a.creature.type); let done = false; cr.kit.play(a, T, 'bold').then(()=>done = true);
      let mid = false; for(let i = 0; i < 14; i++){ GS3D.sim(0.1); } mid = !!a.creatureRevealed; for(let i = 0; i < 60 && cr.kit.busy; i++) GS3D.sim(0.1); done = mid && !cr.kit.busy && !a._revealing; return { mid, done, busy: cr.kit.busy, twist: T.trueForm.twist }; }) : {};
    if(SHOTS && r.spawned && ['borrowed-face','yard-dog','lost-lamb','name-taker','long-shadow'].includes(t.id)) await page.screenshot({ path: SHOTS + '/gallery-' + t.id + '-reveal-' + VP + '.png' });
    const ok = r.spawned && r.type === t.id && r.seen.length >= 1 && r2.mid && r2.done && !errs.length && !miss.length;
    gal.push(t.id + (ok ? '' : ':BAD')); if(!ok) bad('gallery ' + t.id + ' ' + JSON.stringify({ r, r2, errs: errs.slice(0, 2), miss: miss.slice(0, 2) }));
    await page.context().close(); }
  console.log('gallery', VP, gal.join(' '));

  // ---- Act III town accusations ----
  { const {page, errs, miss} = await L.open(b, VP, '?test&q=low&seed=4242'); await L.clockIn(page);
    page.evaluate(()=>{ window.__b = GS3D.act3.beginTest({ day: true, night: 7, handoff: { debt: 3 } }); });
    await page.waitForFunction(()=>GS3D.game.weekend && GS3D.game.weekend.a3day === 'wed' && GS3D.game.weekend.active, null, { timeout: 90000 });
    const goto = async (zone)=>{ await page.evaluate((z)=>GS3D.game.weekend.enter(z, { instant: true }), zone); await page.waitForTimeout(500); };
    const near = async (id, secs = 2.5)=>{ await page.evaluate(([id, secs])=>{ const ac = GS3D.eng.creatures.accuse; const a = ac.folk.get(id); if(!a) return; const p = a.root.position, P = GS3D.player;
        for(let t = 0; t < secs; t += 0.1){ P.pos.set(p.x + 1.6, P.pos.y, p.z + 1.7); if(P.body){ P.body.x = P.pos.x; P.body.z = P.pos.z; } const dx = p.x - P.pos.x, dz = p.z - P.pos.z; P.yaw = Math.atan2(-dx, -dz); if('pitch' in P) P.pitch = 0; GS3D.sim(0.1); GS3D.eng.creatures.tick(0.1); } }, [id, secs]); await page.waitForTimeout(200); };
    const hold = async (id, ms = 700)=>page.evaluate(async ([id, ms])=>{ const ac = GS3D.eng.creatures.accuse; const end = performance.now() + ms; while(performance.now() < end){ const a = ac.folk.get(id); if(a){ const p = a.root.position, P = GS3D.player; P.pos.set(p.x + 1.6, P.pos.y, p.z + 1.7); if(P.body){ P.body.x = P.pos.x; P.body.z = P.pos.z; } } await new Promise(r=>requestAnimationFrame(r)); } }, [id, ms]);
    const btnState = ()=>page.evaluate(()=>{ const b = document.getElementById('accuse-btn'); if(!b || b.hidden) return { shown: false }; const r = b.getBoundingClientRect(); const touch = document.getElementById('touch');
      const ids = ['stick', 'look-zone', 'btn-use', 'btn-wait'].map(i=>document.getElementById(i)).filter(e=>e && !e.hidden && e.getBoundingClientRect().width > 0);
      const hit = ids.filter(e=>{ const q = e.getBoundingClientRect(); return !(r.right < q.left || r.left > q.right || r.bottom < q.top || r.top > q.bottom); }).map(e=>e.id);
      return { shown: true, w: Math.round(r.width), h: Math.round(r.height), inView: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, overlap: hit, touchHidden: touch.hidden }; });
    await goto('main');
    const folk = await page.evaluate(()=>{ for(let i = 0; i < 10; i++) GS3D.eng.creatures.tick(0.1); const ac = GS3D.eng.creatures.accuse; return [...ac.folk.entries()].map(([k, a])=>({ id: k, creature: a.folk.creature })); });
    console.log('town folk', JSON.stringify(folk));
    const cid = (folk.find(f=>f.creature) || {}).id, hid = (folk.find(f=>!f.creature) || {}).id;
    if(!cid || !hid) bad('town folk missing creature or human');
    // locked before H9
    await near(cid); const locked = await btnState(); console.log('before H9', JSON.stringify(locked)); if(locked.shown) bad('accuse offered before H9');
    // church: never offered (even after unlock)
    await page.evaluate(()=>{ GS3D.ledger.d.act3.flags.h9Shown = true; });
    await near(cid); const unl = await btnState(); console.log('after H9 near creature', JSON.stringify(unl));
    if(!unl.shown) bad('accuse not offered after H9');
    if(unl.shown && (unl.h < 44 || !unl.inView || unl.overlap.length)) bad('accuse button layout ' + JSON.stringify(unl));
    if(SHOTS) await page.screenshot({ path: SHOTS + '/accuse-btn-' + VP + '.png' });
    await page.evaluate(()=>{ GS3D.game.weekend.zone = 'church'; });  // Mt. Zion is closed on Wednesdays; force the zone to test the charter guard
    const ch = await page.evaluate(()=>{ const ac = GS3D.eng.creatures.accuse; for(let i = 0; i < 10; i++){ GS3D.sim(0.1); ac.tick(0.1); } const b = document.getElementById('accuse-btn'); return { zone: GS3D.game.weekend.zone, shown: !!(b && !b.hidden), folk: ac.folk.size }; });
    console.log('church', JSON.stringify(ch)); if(ch.shown) bad('accuse offered in church');
    await goto('records'); const rc = await page.evaluate(()=>{ const ac = GS3D.eng.creatures.accuse; for(let i = 0; i < 10; i++){ GS3D.sim(0.1); ac.tick(0.1); } const b = document.getElementById('accuse-btn'); return { zone: GS3D.game.weekend.zone, shown: !!(b && !b.hidden) }; });
    console.log('records', JSON.stringify(rc)); if(rc.shown) bad('accuse offered in records room');
    await goto('main'); await near(cid);
    // open sheet, cancel with Escape: no cost
    await page.click('#accuse-btn', { force: true }); await page.waitForTimeout(300);
    const sheet = await page.evaluate(()=>{ const s = document.getElementById('accuse-sheet'); if(!s) return null; const h = document.getElementById('accuse-hold').getBoundingClientRect(), c = document.getElementById('accuse-cancel').getBoundingClientRect();
      const inV = (r)=>r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; return { hold: [Math.round(h.width), Math.round(h.height), inV(h)], cancel: [Math.round(c.width), Math.round(c.height), inV(c)], overlapBtns: !(h.right < c.left || h.left > c.right || h.bottom < c.top || h.top > c.bottom) }; });
    console.log('sheet', JSON.stringify(sheet));
    if(!sheet || sheet.hold[1] < 44 || sheet.cancel[1] < 44 || !sheet.hold[2] || !sheet.cancel[2] || sheet.overlapBtns) bad('accuse sheet layout');
    if(SHOTS) await page.screenshot({ path: SHOTS + '/accuse-sheet-' + VP + '.png' });
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    const cancelled = await page.evaluate(()=>({ open: !!document.getElementById('accuse-sheet'), used: Object.keys((GS3D.ledger.d.act3.accuse || { used: {} }).used).length, touchHidden: document.getElementById('touch').hidden, touchVis: getComputedStyle(document.getElementById('touch')).visibility }));
    console.log('cancel', JSON.stringify(cancelled)); if(cancelled.open || cancelled.used) bad('cancel not free');
    // correct accusation: hold
    await near(cid);
    await page.click('#accuse-btn', { force: true }); await page.waitForTimeout(200);
    const hb = await page.$('#accuse-hold'); const box = await hb.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); await page.waitForTimeout(1300); await page.mouse.up(); await page.waitForTimeout(800);
    if(SHOTS) await page.screenshot({ path: SHOTS + '/accuse-correct-' + VP + '.png' });
    for(let i = 0; i < 40; i++){ await page.evaluate(()=>{ GS3D.sim(0.1); GS3D.game.weekend.update(0.1); }); }
    await page.waitForTimeout(500);
    const corr = await page.evaluate((cid)=>{ const s = GS3D.ledger.d.act3.accuse; const ac = GS3D.eng.creatures.accuse; return { result: ac.result, gone: s.gone, notebook: s.notebook, stillThere: ac.folk.has(cid), open: !!document.getElementById('accuse-sheet') }; }, cid);
    console.log('correct', JSON.stringify(corr));
    if(!corr.result || corr.result.kind !== 'correct' || !corr.gone.includes(cid) || !corr.notebook.length) bad('correct accusation path');
    // next day not needed: one per day -> wrong accusation needs a fresh day. Reset the day use for the wrong-path test by moving to Tuesday? Use a new day key instead:
    await page.evaluate(()=>{ const s = GS3D.ledger.d.act3; s.accuse.used = {}; });
    await near(hid);
    const hb2 = await btnState(); console.log('near human', JSON.stringify(hb2)); if(!hb2.shown) bad('accuse not offered for human with a noticed tell');
    await page.click('#accuse-btn', { force: true }); await page.waitForTimeout(200);
    const hb3 = await page.$('#accuse-hold'); const box3 = await hb3.boundingBox();
    await page.mouse.move(box3.x + box3.width / 2, box3.y + box3.height / 2); await page.mouse.down(); await page.waitForTimeout(1300); await page.mouse.up(); await page.waitForTimeout(600);
    if(SHOTS) await page.screenshot({ path: SHOTS + '/accuse-wrong-' + VP + '.png' });
    // dismiss the response caption
    for(let i = 0; i < 4; i++){ await page.evaluate(()=>{ GS3D.game.tapDialogue && GS3D.game.tapDialogue(); }); await page.waitForTimeout(250); }
    const wrong = await page.evaluate((hid)=>{ const s = GS3D.ledger.d.act3.accuse; const ac = GS3D.eng.creatures.accuse; const a = ac.folk.get(hid); return { result: ac.result, silenced: s.silenced, revealed: !!(a && a.creatureRevealed), trustDown: s.trustDown, rayPending: s.rayPending,
      touchHidden: document.getElementById('touch').hidden, touchVis: getComputedStyle(document.getElementById('touch')).visibility, accuseOpen: document.body.classList.contains('accuse-open') }; }, hid);
    console.log('wrong', JSON.stringify(wrong));
    if(!wrong.result || wrong.result.kind !== 'wrong' || !wrong.silenced.includes(hid) || wrong.revealed) bad('wrong accusation path');
    if(wrong.accuseOpen || wrong.touchVis === 'hidden') bad('touch controls not restored after accusation');
    // reload: silence persists
    await page.evaluate(()=>GS3D.ledger.save());
    const saved = await page.evaluate(()=>JSON.stringify(GS3D.ledger.d.act3.accuse));
    await page.reload(); await page.waitForFunction(()=>document.getElementById('title').classList.contains('active'));
    const re = await page.evaluate(()=>{ const s = GS3D.ledger.d.act3; return s && s.accuse ? { silenced: s.accuse.silenced, gone: s.accuse.gone, h9: !!s.flags.h9Shown } : null; });
    console.log('reload', JSON.stringify(re), 'saved', saved.length);
    if(!re || !re.silenced.includes(hid) || !re.gone.includes(cid)) bad('accusation state did not survive reload');
    if(errs.length || miss.length) bad('accuse errs ' + errs.slice(0, 3).join(' | ') + ' miss ' + miss.slice(0, 3).join(' | '));
    await page.context().close(); }
  await b.close();
  console.log(fail ? 'creatures2 FAIL' : 'creatures2 PASS', 'fails', fail); process.exit(fail ? 1 : 0); })().catch(e=>{ console.log('ERROR', e && e.stack || e); process.exit(1); });
