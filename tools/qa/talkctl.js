// Talk-controls + randomized casual chat QA (Dec 19 2026).
// Bobby (phone): "when I get done talking to a customer and they walk away, I can't turn my camera really or walk around the
// touch controls disappear." Reproduces: customer at counter -> greet -> TALK -> option -> answer -> SERVE / REFUSE -> result
// line -> customer walks away, then checks the touch controls are visible and real touch stick + look drag move / turn.
// Also: talk while a finger rests on the look area, stepping away with the panel X, and the random chat options / answers.
// usage: BASE=http://127.0.0.1:8831/index.html node talkctl.js [phone|land|desk|all]
const L = require('./lib');
const which = process.argv[2] || 'all';
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? '  ok   ' : '  FAIL ') + m); return c; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const st = page => page.evaluate(() => { const P = GS3D.player; return { x: P.pos.x, z: P.pos.z, yaw: P.yaw, en: P.enabled, n: P.ptr.size, stick: P.stickId, look: P.lookId }; });
const rect = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, t: r.top, w: r.width, h: r.height } : null; }, sel);
const place = page => page.evaluate(() => { const P = GS3D.player; P.pos.set(0.5, 0, -2); if (P.body){ P.body.x = 0.5; P.body.z = -2; } P.yaw = 0; P.pitch = 0; P.releaseAll(); });
function finger(cdp){ const down = new Map();
  const pts = () => [...down.entries()].map(([id, p]) => ({ x: p[0], y: p[1], id, radiusX: 4, radiusY: 4, force: 1 }));
  return { async put(id, x, y){ down.set(id, [x, y]); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts() }); },
    async mv(id, x, y){ down.set(id, [x, y]); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts() }); },
    async lift(id){ const p = down.get(id); down.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: p[0], y: p[1], id, radiusX: 4, radiusY: 4, force: 1 }] }); },
    async tap(x, y){ await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [...pts(), { x, y, id: 9, radiusX: 4, radiusY: 4, force: 1 }] }); await wait(40); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x, y, id: 9, radiusX: 4, radiusY: 4, force: 1 }] }); },
    async clear(){ down.clear(); try { await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); } catch (_){} } };
}
const touchState = page => page.evaluate(() => { const t = document.getElementById('touch'), s = document.getElementById('stick'), z = document.getElementById('look-zone');
  const shown = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; for (let n = e; n && n !== document.body; n = n.parentElement){ const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return false; } return true; };
  const hit = (x, y, e) => { const h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h)); };
  const sr = s.getBoundingClientRect(), zr = z.getBoundingClientRect();
  return { touchShown: shown(t), stickShown: shown(s), zoneShown: shown(z), stickHit: hit(sr.left + sr.width / 2, sr.top + sr.height / 2, s),
    zoneHit: hit(zr.left + zr.width / 2, zr.top + zr.height * 0.4, z), enabled: GS3D.player.enabled, phase: GS3D.game.G.phase, panelOpen: GS3D.game.panelOpen }; });

async function bringCustomer(page, idx){
  return page.evaluate((idx) => { const g = GS3D.game, A = GS3D.actors; const q = g.G.queue.filter(c => !c.resolved && c.state !== 'done' && c.state !== 'gone');
    const c = q[Math.min(idx, q.length - 1)]; if (!c) return null; if (!c.actor || !c.actor.root.parent){ c.actor = A.spawn(c, new Set()); }
    c.actor.root.position.set(-5.2, 0, 0.85); g.G.cur = c; c.state = 'counter'; c.greeted = false; g.G.phase = 'active'; g.closeAll(); GS3D.eng.setControl(true);
    GS3D.teleport(-5.2, -1.05, Math.PI); return { id: c.id, name: c.name, monster: c.isMonster, creature: c.creature && c.creature.type, archetype: c.archetype }; }, idx);
}
async function tapSel(page, F, sel, desk){ const r = await rect(page, sel); if (!r) return false; if (desk) await page.mouse.click(r.x, r.y); else await F.tap(r.x, r.y); await wait(220); return true; }
async function tapThroughDialogue(page, F, desk, max = 8){ for (let i = 0; i < max; i++){ const w = await page.evaluate(() => !!(GS3D.game.dlg && (GS3D.game.dlg.waiting || GS3D.game.dlg.typing) && !document.getElementById('dialogue').hidden)); if (!w) return; await page.evaluate(() => GS3D.game.tapDialogue()); await wait(220); } }

// real stick + look test
async function moveAndLook(page, F, tag, desk){
  await place(page); const a = await st(page);
  if (desk){
    await page.mouse.click(640, 300); await wait(150);
    await page.keyboard.down('KeyW'); let b = a; for (let i = 0; i < 40; i++){ await wait(200); b = await st(page); if (Math.hypot(b.x - a.x, b.z - a.z) > 0.15) break; } await page.keyboard.up('KeyW');   // poll: headless desktop fps is very low
    const locked = await page.evaluate(() => GS3D.player.locked);
    if (locked){ for (let i = 1; i <= 8; i++){ await page.mouse.move(640 + i * 20, 300); await wait(30); } }
    else { await page.mouse.move(700, 300); await page.mouse.down(); for (let i = 1; i <= 8; i++){ await page.mouse.move(700 + i * 20, 300); await wait(30); } await page.mouse.up(); }
    await wait(300); const c = await st(page);
    ok(Math.hypot(b.x - a.x, b.z - a.z) > 0.1, tag + ' W walks ' + Math.hypot(b.x - a.x, b.z - a.z).toFixed(2));
    ok(Math.abs(c.yaw - a.yaw) > 0.1, tag + ' mouse look turns (' + (locked ? 'pointer lock' : 'drag') + ') ' + (c.yaw - a.yaw).toFixed(2));
    ok(c.en, tag + ' controls enabled');
    return;
  }
  const ts = await touchState(page);
  ok(ts.touchShown && ts.stickShown && ts.zoneShown && ts.stickHit && ts.zoneHit, tag + ' touch controls visible and hittable ' + JSON.stringify(ts));
  const s = await rect(page, '#stick'), z = await rect(page, '#look-zone'); if (!s || !z) return;
  await F.put(1, s.x, s.y); await F.mv(1, s.x, s.y - 45); await wait(550); const b = await st(page);
  ok(Math.hypot(b.x - a.x, b.z - a.z) > 0.08 && b.stick != null, tag + ' stick walks ' + Math.hypot(b.x - a.x, b.z - a.z).toFixed(2));
  const lx = z.l + z.w * 0.5, ly = z.t + z.h * 0.4;
  await F.put(2, lx, ly); for (let i = 1; i <= 8; i++){ await F.mv(2, lx + i * 10, ly); await wait(30); } await wait(300); const c = await st(page);
  ok(Math.abs(c.yaw - b.yaw) > 0.15 && c.look != null, tag + ' look drag turns the camera ' + (c.yaw - b.yaw).toFixed(2));
  await F.lift(2); await F.lift(1); await wait(120);
  const e = await st(page); ok(e.n === 0, tag + ' fingers released cleanly ' + e.n);
}

async function talkFlow(page, F, tag, desk, idx, dec){
  const cust = await bringCustomer(page, idx); if (!ok(cust, tag + ' customer available')) return null;
  await page.evaluate(() => GS3D.game.greet()); await wait(250);
  await tapThroughDialogue(page, F, desk, 2);
  // open TALK with a real tap on the panel button
  ok(await tapSel(page, F, '#act-talk', desk), tag + ' tap TALK');
  await wait(200);
  const opts = await page.$$eval('#sheet-body [data-q]', bs => bs.map(b => ({ id: b.dataset.q, t: b.textContent })));
  ok(opts.length >= 3 && opts.length <= 4, tag + ' talk sheet shows ' + opts.length + ' options');
  const lay = await page.evaluate(() => { const card = document.querySelector('#sheet .sheet-card'); const bs = [...document.querySelectorAll('#sheet-body [data-q], #sheet-close')].map(b => b.getBoundingClientRect());
    return { over: bs.some(r => r.left < -1 || r.right > innerWidth + 1), minH: Math.min(...bs.map(r => r.height)), cardOver: card.scrollWidth > card.clientWidth + 1, docOver: document.documentElement.scrollWidth > innerWidth + 1 }; });
  ok(!lay.over && !lay.cardOver && !lay.docOver && lay.minH >= 44, tag + ' talk options fit, 44px targets ' + JSON.stringify(lay));
  // choose an option (real tap)
  const r = await rect(page, '#sheet-body [data-q]'); if (desk) await page.mouse.click(r.x, r.y); else await F.tap(r.x, r.y); await wait(300);
  const said = await page.evaluate(() => document.getElementById('dlg-text').textContent + '|' + GS3D.game.dlg.full);
  await tapThroughDialogue(page, F, desk);
  ok(await page.evaluate(() => document.getElementById('sheet').hidden && GS3D.game.panelOpen), tag + ' answer done, back at the counter panel');
  // decide: hold SERVE / REFUSE
  const d = await rect(page, dec === 'serve' ? '#dec-serve' : '#dec-refuse');
  if (desk){ await page.mouse.move(d.x, d.y); await page.mouse.down(); await wait(1600); await page.mouse.up(); }
  else { const cdp = F._cdp; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: d.x, y: d.y, id: 9 }] }); await wait(1600); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: d.x, y: d.y, id: 9 }] }); }
  await wait(500);
  console.log('hold dbg', JSON.stringify(await page.evaluate(([x, y]) => { const h = document.elementFromPoint(x, y); return { at: [Math.round(x), Math.round(y)], hit: h && (h.id || h.className), dlgHidden: document.getElementById('dialogue').hidden, dlg: document.getElementById('dialogue').className, sheet: document.getElementById('sheet').hidden, greet: GS3D.game.G.cur && GS3D.game.G.cur.greeted }; }, [d.x, d.y])));
  const resolving = await page.evaluate(() => GS3D.game.G.phase);
  await tapThroughDialogue(page, F, desk, 10);
  await page.waitForFunction(() => GS3D.game.G.phase !== 'resolving', null, { timeout: 30000 }).catch(() => {});
  await wait(400);
  const after = await page.evaluate(() => ({ phase: GS3D.game.G.phase, cur: GS3D.game.G.cur && GS3D.game.G.cur.state, results: GS3D.game.G.results.length, panel: GS3D.game.panelOpen }));
  ok(after.phase === 'active' && !after.panel, tag + ' ' + dec + ' resolved (phase was ' + resolving + ') ' + JSON.stringify(after));
  await wait(1500);   // the customer walks away
  return { cust, opts, said };
}

const c2id = c => c && c.id;
async function run(b, vp){
  const desk = vp === 'desk';
  const { page, errs, miss } = await L.open(b, vp, '?test&q=low'); await L.clockIn(page);
  let F = null; if (!desk){ const cdp = await page.context().newCDPSession(page); F = finger(cdp); F._cdp = cdp; }
  const tag0 = vp;
  await moveAndLook(page, F, tag0 + ' before any customer', desk);
  const draws = [];
  for (const [i, dec] of [[0, 'serve'], [1, 'refuse'], [2, 'serve']]){
    const res = await talkFlow(page, F, tag0 + ' #' + i, desk, 0, dec);
    if (res){ draws.push(res.opts.map(o => o.id).join(',')); console.log('   ', res.cust.id, res.cust.monster ? 'MONSTER' : 'human', res.cust.creature || res.cust.archetype, '| options:', res.opts.map(o => o.t).join(' / ')); console.log('    answer:', JSON.stringify(res.said.slice(0, 220))); }
    await moveAndLook(page, F, tag0 + ' after ' + dec + ' #' + i + ' and the customer walks away', desk);
  }
  ok(new Set(draws).size >= 2, tag0 + ' chat options vary between customers ' + JSON.stringify(draws));
  // step away with the panel X after talking
  const cust = await bringCustomer(page, 0);
  if (cust){ await page.evaluate(() => GS3D.game.greet()); await wait(200); await tapThroughDialogue(page, F, desk, 2);
    const t1 = await tapSel(page, F, '#act-talk', desk); const d2 = await page.evaluate(() => { const b = document.getElementById('sheet-close'); const r = b.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2); const card = document.querySelector('#sheet .sheet-card'); return { r: [r.left, r.top, r.width, r.height, innerHeight].map(Math.round), hit: h && (h.id || h.className), st: card.scrollTop, sh: card.scrollHeight, ch: card.clientHeight }; }); console.log('d2', JSON.stringify(d2)); const t2 = await tapSel(page, F, '#sheet-close', desk); await wait(200); console.log('after close', await page.evaluate(() => document.getElementById('sheet').hidden));
    const dbg = await page.evaluate(() => { const b = document.getElementById('btn-panel-close'); const r = b.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2); return { r: [r.left, r.top, r.width, r.height].map(Math.round), hit: h && (h.id || h.className), sheet: document.getElementById('sheet').hidden, panel: GS3D.game.panelOpen, cur: GS3D.game.G.cur && GS3D.game.G.cur.state }; }); const t3 = await tapSel(page, F, '#btn-panel-close', desk); await wait(300); console.log('dbg', JSON.stringify(dbg));
    ok(await page.evaluate(() => !GS3D.game.panelOpen), tag0 + ' panel X steps away ' + JSON.stringify([c2id(cust), t1, t2, t3]));
    await moveAndLook(page, F, tag0 + ' after stepping away from the counter with X', desk); }
  // talk while one finger rests on the look area (multi-touch), phone only
  if (!desk){ const c2 = await bringCustomer(page, 0);
    if (c2){ await page.evaluate(() => GS3D.game.greet()); await wait(200); await tapThroughDialogue(page, F, desk, 2);
      await tapSel(page, F, '#act-talk', desk); const r = await rect(page, '#sheet-body [data-q]'); if (r) await F.tap(r.x, r.y); await wait(300);
      await tapThroughDialogue(page, F, desk); await tapSel(page, F, '#btn-panel-close', desk); await wait(300);
      const z = await rect(page, '#look-zone'); if (z){ await F.put(3, z.l + z.w * 0.5, z.t + z.h * 0.4); }
      await moveAndLook(page, F, tag0 + ' after talk, with a finger that rested on the look area', desk); await F.clear(); } }
  // re-open talk on the same customer: fresh set
  console.log(vp, 'errs', errs.length, JSON.stringify(errs.slice(0, 3)), 'miss', JSON.stringify(miss.slice(0, 3))); ok(!errs.length && !miss.length, vp + ' 0 errors / 0 missing');
  await page.context().close();
}
(async () => { const b = await L.launch();
  try { for (const vp of ['phone', 'land', 'desk']) if (which === vp || which === 'all') await run(b, vp); }
  catch (e) { fails.push('EXC ' + (e && e.stack || e).toString().slice(0, 400)); }
  await b.close(); for (const f of fails) console.log('  FAIL', f);
  console.log('talkctl ' + (fails.length ? 'FAIL ' + fails.length : 'PASS') + ' (' + which + ')'); process.exit(fails.length ? 1 : 0); })();
