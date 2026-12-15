// Controls QA (CONTROLS.md): two simultaneous fingers (stick + look) on phone portrait/landscape, no stealing/swapping,
// cancel/blur release, choice-then-move in Act I night, Act II town and Act III night, plus desktop keys + mouse.
// usage: BASE=http://127.0.0.1:8821/index.html node controls.js [phone|land|desk|all]
const L = require('./lib'), K = require('./wk');
const which = process.argv[2] || 'all';
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); return c; };
const st = page => page.evaluate(() => { const P = GS3D.player; return { x: P.pos.x, z: P.pos.z, yaw: P.yaw, en: P.enabled, n: P.ptr.size, stick: P.stickId, look: P.lookId, mv: [P.move.x, P.move.y] }; });
const wait = ms => new Promise(r => setTimeout(r, ms));
function finger(cdp){ const down = new Map();
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [...down.entries()].map(([id, p]) => ({ x: p[0], y: p[1], id, radiusX: 4, radiusY: 4, force: 1 })) });
  return { async put(id, x, y){ down.set(id, [x, y]); await send('touchStart'); }, async mv(id, x, y){ down.set(id, [x, y]); await send('touchMove'); },
    async lift(id){ const p = down.get(id); down.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: p[0], y: p[1], id, radiusX: 4, radiusY: 4, force: 1 }] }); }, async cancel(){ const had = down.size; down.clear(); if (had) try { await send('touchCancel'); } catch (_){ } },
    async tap(x, y){ await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [...[...down.entries()].map(([id, p]) => ({ x: p[0], y: p[1], id, radiusX: 4, radiusY: 4, force: 1 })), { x, y, id: 9, radiusX: 4, radiusY: 4, force: 1 }] }); await wait(40); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x, y, id: 9, radiusX: 4, radiusY: 4, force: 1 }] }); } };
}
const rect = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, t: r.top, w: r.width, h: r.height } : null; }, sel);
const place = page => page.evaluate(() => { const P = GS3D.player; P.pos.set(0.5, 0, -2); if (P.body){ P.body.x = 0.5; P.body.z = -2; } P.yaw = 0; P.pitch = 0; });  // open floor in the store

async function twoFingers(page, F, tag){
  const s = await rect(page, '#stick'), z = await rect(page, '#look-zone'); if (!ok(s && z, tag + ' stick/look-zone visible')) return;
  const lx = z.l + z.w * 0.5, ly = z.t + z.h * 0.45;
    await place(page); let a = await st(page);
  await F.put(1, s.x, s.y); await F.mv(1, s.x, s.y - 45); await wait(500); let b = await st(page);
  ok(Math.hypot(b.x - a.x, b.z - a.z) > 0.08 && b.stick != null, tag + ' stick alone moves ' + JSON.stringify([a, b]));
  await F.put(2, lx, ly); for (let i = 1; i <= 10; i++){ await F.mv(2, lx + i * 9, ly); await F.mv(1, s.x, s.y - 45); await wait(30); } await wait(250);
  let c = await st(page);
  ok(Math.abs(c.yaw - b.yaw) > 0.2, tag + ' look while walking turns view yaw ' + (c.yaw - b.yaw).toFixed(2));
  ok(Math.hypot(c.x - b.x, c.z - b.z) > 0.1 && c.stick === b.stick && c.look != null && c.look !== c.stick, tag + ' walking continues, no steal ' + JSON.stringify(c));
  await F.lift(2); await wait(300); let d = await st(page);
  ok(d.look == null && d.stick === b.stick && d.mv[1] > 0.5 && Math.hypot(d.x - c.x, d.z - c.z) > 0.05, tag + ' lift look finger: still walking ' + JSON.stringify(d));
  await F.put(3, lx, ly); await F.lift(1); await wait(150); let e = await st(page);
  for (let i = 1; i <= 6; i++){ await F.mv(3, lx - i * 10, ly); await wait(30); } await wait(250); let f = await st(page);
  ok(e.stick == null && e.mv[0] === 0 && e.mv[1] === 0 && e.look != null, tag + ' lift stick finger: stops, look kept ' + JSON.stringify(e));
  ok(Math.abs(f.yaw - e.yaw) > 0.1, tag + ' look finger keeps working alone');
  await F.lift(3); await wait(100); ok((await st(page)).n === 0, tag + ' all released');
  // floating stick: a touch on the left side of the play area (not on the ring) walks
  const vw = await page.evaluate(() => [innerWidth, innerHeight]); await place(page); a = await st(page);
  const fx = Math.round(vw[0] * 0.2), fy = Math.round(vw[1] * 0.55);
  await F.put(4, fx, fy); await F.mv(4, fx, fy - 40); await wait(450); b = await st(page);
  ok(b.stick != null && Math.hypot(b.x - a.x, b.z - a.z) > 0.08, tag + ' floating left stick walks ' + JSON.stringify([fx, fy, b]));
  await F.cancel(); await wait(80); b = await st(page); ok(b.n === 0 && b.mv[1] === 0, tag + ' touchcancel releases');
  await F.put(5, s.x, s.y); await F.mv(5, s.x, s.y - 40); await F.put(6, lx, ly); await page.evaluate(() => dispatchEvent(new Event('blur'))); await wait(80); b = await st(page);
  ok(b.n === 0 && b.mv[1] === 0, tag + ' blur releases both fingers'); await F.cancel();
}
async function choiceThenMove(page, F, tag){
  const g = 'GS3D.game';
  // 1) a radio line landing while a conversation line waits for a tap (the stuck bug)
  const r = await page.evaluate(async () => { const g = GS3D.game; window.__done = false; g.say('TEST', 'Line you must tap.', { wait: true }).then(() => window.__done = true);
    await new Promise(r => setTimeout(r, 50)); const off = !GS3D.player.enabled; g.say('WGHC 1170', 'Weather on the nines.', { radio: true }); await new Promise(r => setTimeout(r, 50)); return { off, waiting: g.dlg.waiting }; });
  const dl = await rect(page, '#dialogue'); if (dl) await F.tap(dl.x, dl.y); else await page.evaluate(() => GS3D.game.tapDialogue());
  await wait(200); const r2 = await page.evaluate(() => ({ done: window.__done, en: GS3D.player.enabled }));
  ok(r.off && r.waiting && r2.done && r2.en, tag + ' radio during a waiting line: tap resolves it and control returns ' + JSON.stringify([r, r2]));
  // 2) choice box picked by a tap while another finger is still on the look zone
  const z = await rect(page, '#look-zone'), s = await rect(page, '#stick');
  await F.put(1, z.l + z.w * 0.5, z.t + z.h * 0.6);
  const sel = await page.evaluate(() => { window.__townPick = null; window.__pick = -1; const W = GS3D.weekend; const opts = ['Yes ma am.', 'No.', 'Maybe.'];
    if (W && W.npcs){ W.npcs.choose(opts).then(i => window.__pick = i); return '#dlg-choices button'; }
    GS3D.act3.talk('MISS BERNIE', '<p>Well?</p>', opts).then(i => window.__pick = i); return '#sheet-body .a3-opt'; });   // Act I/III conversations are sheets with choices
  await wait(320); const b = await rect(page, sel); if (ok(b, tag + ' choice buttons visible')) await F.tap(b.x, b.y);
  await wait(150); await F.lift(1); await wait(100);
  const c = await page.evaluate(() => ({ pick: window.__pick, en: GS3D.player.enabled, n: GS3D.player.ptr.size, dlg: document.getElementById('dialogue').hidden || !document.getElementById('dialogue').classList.contains('choosing'), sheet: document.getElementById('sheet').hidden }));
  ok(c.pick === 0 && c.en && c.n === 0 && c.dlg && c.sheet, tag + ' choice picked by tap, control back ' + JSON.stringify(c));
  await place(page); const a = await st(page);
  await F.put(2, s.x, s.y); await F.mv(2, s.x, s.y - 45); await F.put(3, z.l + z.w * 0.4, z.t + z.h * 0.5); for (let i = 1; i <= 6; i++){ await F.mv(3, z.l + z.w * 0.4 + i * 12, z.t + z.h * 0.5); await wait(30); } await wait(300);
  const d = await st(page); await F.cancel();
  ok(Math.hypot(d.x - a.x, d.z - a.z) > 0.08 && Math.abs(d.yaw - a.yaw) > 0.15, tag + ' move + look right after the choice ' + JSON.stringify([a, d]));
  // 3) sheet open -> close
  await page.evaluate(() => { GS3D.game.sheet('NOTE', '<p>x</p>'); }); await wait(100); await page.evaluate(() => GS3D.game.closeSheet()); await wait(100);
  ok(await page.evaluate(() => GS3D.player.enabled), tag + ' control back after a sheet');
}
async function touchRun(b, vp){
  let { page, errs, miss } = await L.open(b, vp, '?test&q=low'); await L.clockIn(page);
  const F = finger(await page.context().newCDPSession(page));
  const ta = await page.evaluate(() => getComputedStyle(document.getElementById('gl')).touchAction + '/' + getComputedStyle(document.getElementById('look-zone')).touchAction + '/' + getComputedStyle(document.getElementById('stick')).touchAction);
  ok(/none\/none\/none/.test(ta), vp + ' touch-action none ' + ta);
  // HUD / choice buttons are not under the stick or look areas' interactive owners: elementFromPoint at buttons returns the button
  await twoFingers(page, F, vp + ' act1');
  await choiceThenMove(page, F, vp + ' act1');
  await K.toWeekend(page, 11 * 60); await K.enter(page, 'main'); await K.wsim(page, 0.3);
  await page.evaluate(() => { const P = GS3D.player; P.enabled = true; });
  await page.evaluate(() => GS3D.eng.setControl(true));
  const moveTown = async () => { const s = await rect(page, '#stick'), a = await st(page); await F.put(1, s.x, s.y); await F.mv(1, s.x, s.y - 45); await wait(450); const d = await st(page); await F.cancel(); return Math.hypot(d.x - a.x, d.z - a.z); };
  ok((await moveTown()) > 0.08, vp + ' act2 town: stick walks');
  await choiceThenMoveTown(page, F, vp + ' act2', moveTown);
  console.log(vp, 'errs', errs.length, JSON.stringify(errs.slice(0, 3)), 'miss', JSON.stringify(miss.slice(0, 3))); ok(!errs.length && !miss.length, vp + ' 0 errors / 0 missing');
  await page.context().close();
  // Act III night
  ({ page, errs, miss } = await L.open(b, vp, '?test&q=low')); await L.clockIn(page);
  await page.evaluate(async () => GS3D.act3.beginTest({ handoff: { debt: 1, flags: {} } })); await page.waitForFunction(() => GS3D.game.G.phase === 'active', null, { timeout: 60000 });
  const F3 = finger(await page.context().newCDPSession(page));
  await choiceThenMove(page, F3, vp + ' act3');
  console.log(vp, 'act3 errs', errs.length, JSON.stringify(errs.slice(0, 3)), 'miss', JSON.stringify(miss.slice(0, 3))); ok(!errs.length && !miss.length, vp + ' act3 0 errors / 0 missing');
  await page.context().close();
}
async function choiceThenMoveTown(page, F, tag, moveTown){
  await page.evaluate(() => { window.__townPick = null; window.__pick = -1; GS3D.weekend.npcs.choose(['One', 'Two']).then(i => window.__pick = i); });
  await wait(320); const b = await rect(page, '#dlg-choices button:nth-child(2)'); if (ok(b, tag + ' town choice visible')) await F.tap(b.x, b.y); await wait(150);
  const c = await page.evaluate(() => ({ pick: window.__pick, en: GS3D.player.enabled }));
  ok(c.pick === 1 && c.en, tag + ' town choice tap -> control ' + JSON.stringify(c));
  ok((await moveTown()) > 0.08, tag + ' walk right after the town choice');
  // stuck-path regression: radio line during the choice must not hide the box
  await page.evaluate(() => { window.__pick = -1; GS3D.weekend.npcs.choose(['A', 'B']).then(i => window.__pick = i); }); await wait(250);
  await page.evaluate(() => GS3D.game.say('WGHC 1170', 'A passing radio line.', { radio: true })); await wait(100);
  const vis = await page.evaluate(() => !document.getElementById('dialogue').hidden && !document.getElementById('dlg-choices').hidden);
  const bb = await rect(page, '#dlg-choices button'); if (bb) await F.tap(bb.x, bb.y); await wait(150);
  ok(vis && (await page.evaluate(() => window.__pick)) === 0 && (await page.evaluate(() => GS3D.player.enabled)), tag + ' radio during a choice keeps the box; pick works');
}
async function deskRun(b){
  const { page, errs, miss } = await L.open(b, 'desk', '?test&q=low'); await L.clockIn(page);
  await place(page); let a = await st(page);
  await page.mouse.click(640, 400); await wait(200);
  const locked = await page.evaluate(() => [GS3D.player.locked, !!GS3D.player.lockFailed]);
  await page.keyboard.down('KeyW');
  if (locked[0]){ for (let i = 0; i < 10; i++){ await page.mouse.move(640 + i * 15, 400); await wait(30); } }
  else { await page.mouse.move(640, 400); await page.mouse.down(); for (let i = 1; i <= 10; i++){ await page.mouse.move(640 + i * 15, 400); await wait(30); } await page.mouse.up(); }
  await wait(200); let c = await st(page); await page.keyboard.up('KeyW');
  ok(Math.hypot(c.x - a.x, c.z - a.z) > 0.2, 'desk W walks while the mouse looks ' + JSON.stringify([a, c]));
  ok(Math.abs(c.yaw - a.yaw) > 0.1, 'desk mouse look (' + (locked[0] ? 'pointer lock' : 'drag fallback') + ') turns ' + (c.yaw - a.yaw).toFixed(2));
  await page.keyboard.down('KeyD'); await page.evaluate(() => dispatchEvent(new Event('blur'))); await wait(50); a = await st(page); await wait(300); c = await st(page); await page.keyboard.up('KeyD');
  ok(Math.hypot(c.x - a.x, c.z - a.z) < 0.02, 'desk blur clears held keys');
  const r = await page.evaluate(async () => { const g = GS3D.game; let done = false; g.say('TEST', 'Tap me.', { wait: true }).then(() => done = true); await new Promise(r => setTimeout(r, 50));
    g.say('WGHC 1170', 'Radio.', { radio: true }); await new Promise(r => setTimeout(r, 50)); document.getElementById('dialogue').click(); await new Promise(r => setTimeout(r, 100)); return { done, en: GS3D.player.enabled }; });
  ok(r.done && r.en, 'desk radio during waiting line: click resolves, control back ' + JSON.stringify(r));
  await page.evaluate(() => { window.__pick = -1; GS3D.act3.talk('MISS BERNIE', '<p>Well?</p>', ['One', 'Two']).then(i => window.__pick = i); }); await wait(150);
  await page.click('#sheet-body .a3-opt >> nth=1'); await wait(250);
  await place(page); a = await st(page); await page.keyboard.down('KeyW'); for (let i = 0; i < 20; i++){ await wait(200); c = await st(page); if (Math.hypot(c.x - a.x, c.z - a.z) > 0.08) break; } await page.keyboard.up('KeyW');   // poll: headless desktop fps is very low under load
  ok((await page.evaluate(() => window.__pick)) === 1 && Math.hypot(c.x - a.x, c.z - a.z) > 0.08, 'desk choice click then WASD walks ' + JSON.stringify([await page.evaluate(() => window.__pick), a, c]));
  console.log('desk errs', errs.length, JSON.stringify(errs.slice(0, 3)), 'miss', JSON.stringify(miss.slice(0, 3))); ok(!errs.length && !miss.length, 'desk 0 errors / 0 missing');
  await page.context().close();
}
(async () => { const b = await L.launch();
  try { if (which === 'phone' || which === 'all') await touchRun(b, 'phone'); if (which === 'land' || which === 'all') await touchRun(b, 'land'); if (which === 'desk' || which === 'all') await deskRun(b); }
  catch (e) { fails.push('EXC ' + (e && e.stack || e).toString().slice(0, 300)); }
  await b.close(); for (const f of fails) console.log('  FAIL', f);
  console.log('controls ' + (fails.length ? 'FAIL ' + fails.length : 'PASS') + ' (' + which + ')'); process.exit(fails.length ? 1 : 0); })();
