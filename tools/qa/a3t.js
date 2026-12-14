// Act III M1: enter Act III (test only), Tuesday night 6: calendar, handoff, payroll envelope, Ray in person, beats, report, end.
const L = require('./lib');
const VP = process.env.VP || 'phone', PICK = +(process.env.PICK || 0);
(async()=>{ const b = await L.launch(); const {page, errs, miss} = await L.open(b, VP, '?test&q=' + (process.env.Q || 'low')); await L.clockIn(page);
  await page.evaluate(()=>{ GS3D.game.say = (w,t,o)=>{ (window.__said=window.__said||[]).push(w+': '+t); return Promise.resolve(); }; });
  const hidden = await page.evaluate(()=>({ act3InTitle: !!document.querySelector('#title [id*=act3], #title [data-act3]'), beginNoTest: typeof GS3D.act3.begin }));
  const ok = await page.evaluate(async (flags)=>GS3D.act3.beginTest({ handoff: { debt: +flags.debt, flags: { arguedFigure: flags.argued } } }), { debt: process.env.DEBT || 1, argued: !!process.env.ARGUED });
  await page.waitForFunction(()=>GS3D.game.G.phase==='active', null, {timeout:60000});
  console.log('begin', ok, JSON.stringify(await page.evaluate(()=>{ const g=GS3D.game, s=GS3D.ledger.d.act3; return { night:g.G.night, date:g.G.cfg.date, dvr:g.dvrDate(), clock:document.getElementById('hud-clock') && document.getElementById('hud-clock').textContent, queue:g.G.queue.map(c=>c.name+'@'+c.arrivalTime).join(', '), debt:s.debt, copy:s.copyAccuracy, notes:s.notes.join(','), ss:s.flags.secondShiftAtRegister, env:GS3D.act3.env.visible }; })));
  // payroll
  await page.evaluate(()=>GS3D.act3.openPayroll());
  const fit = await page.evaluate(()=>{ const r=[...document.querySelectorAll('#sheet-body .a3-pay')].map(b=>b.getBoundingClientRect()); return r.map(x=>[Math.round(x.top),Math.round(x.bottom),Math.round(x.left),Math.round(x.right)]); });
  if (process.env.SHOTS) await page.screenshot({path: process.env.SHOTS + '/a3-payroll-' + VP + '.png'});
  await page.evaluate((i)=>{ const btns=document.querySelectorAll('#sheet-body .a3-pay'); btns[i].scrollIntoView(); }, PICK);
  await page.click('#sheet-body .a3-pay >> nth=' + PICK, {force:true});
  console.log('payroll', JSON.stringify(fit), JSON.stringify(await page.evaluate(()=>{ const s=GS3D.ledger.d.act3; return { p:s.payroll, debt:s.debt, copy:s.copyAccuracy, pay:GS3D.game.G.pay, sheet:document.getElementById('sheet').hidden, env:GS3D.act3.env.visible }; })));
  // beats: Bernie plate at 10:05
  await page.evaluate(()=>{ const g=GS3D.game; g.G.clock = 6; for(let i=0;i<20;i++) GS3D.sim(0.1); });
  await page.waitForTimeout(500);
  // Ray at 00:30: resolve the first three
  await page.evaluate(()=>{ const g=GS3D.game; for (const c of g.G.queue){ if (c.order < 4){ c.state='done'; c.resolved=true; if(c.actor){ try{ g.leave(c); }catch(e){} } } } g.G.cur = null; g.G.clock = 151; for(let i=0;i<60;i++) GS3D.sim(0.1); });
  await page.waitForTimeout(1500);
  await page.evaluate(()=>{ for(let i=0;i<80;i++) GS3D.sim(0.1); });
  const ray = await page.evaluate(()=>{ const g=GS3D.game, c=g.G.queue.find(x=>x.id==='a3-n1-c4-ray-boone'); return { state:c.state, actor:!!c.actor, cur:g.G.cur && g.G.cur.name, greet:c.dialogue.greeting.slice(0,80), hat: c.actor ? !!c.actor.root.getObjectByName && c.actor.root.children.length : 0 }; });
  console.log('ray', JSON.stringify(ray));
  if (process.env.SHOTS){ await page.evaluate(()=>{ const V=GS3D.player.pos.constructor, g=GS3D.game, c=g.G.queue.find(x=>x.id==='a3-n1-c4-ray-boone'); if(c.actor){ const p=c.actor.root.position, ry=c.actor.root.rotation.y; GS3D.eng.camOverride={pos:new V(p.x+Math.sin(ry)*2.4,1.6,p.z+Math.cos(ry)*2.4), look:new V(p.x,1.25,p.z)}; } }); for(let i=0;i<6;i++){ await page.evaluate(()=>GS3D.sim(0.1)); } await page.waitForTimeout(800); await page.screenshot({path: process.env.SHOTS + '/a3-ray-' + VP + '.png'}); await page.evaluate(()=>{ GS3D.eng.camOverride=null; }); }
  // radio 2:15 and Dale 5:55
  await page.evaluate(()=>{ const g=GS3D.game; for (const c of g.G.queue){ if(c.actor){ try{ g.leave(c); }catch(e){} } c.state='done'; c.resolved=true; } g.G.cur=null; g.G.clock = 256; for(let i=0;i<20;i++) GS3D.sim(0.1); });
  await page.waitForTimeout(400);
  await page.evaluate(()=>{ const g=GS3D.game; g.G.clock = 476; for(let i=0;i<20;i++) GS3D.sim(0.1); });
  await page.waitForTimeout(400);
  console.log('said', await page.evaluate(()=>(window.__said||[]).map(s=>s.slice(0,70)).join(' || ')));
  await page.evaluate(()=>GS3D.skipNight());
  await page.waitForFunction(()=>document.getElementById('report-screen').classList.contains('active'), null, {timeout:90000});
  const rep = await page.evaluate(()=>{ const t=document.getElementById('report-screen').textContent; return { kept:(t.match(/SHIFTS KEPT: [^ A-Z]*\d+/)||[''])[0], debt:(t.match(/DEBT [\d.]+ \/ 10/)||[''])[0], pay:(t.match(/PAYROLL[^.]*\./)||[''])[0] }; });
  console.log('report', JSON.stringify(rep));
  if (process.env.SHOTS) await page.screenshot({path: process.env.SHOTS + '/a3-report-' + VP + '.png'});
  await page.click('#btn-next', {force:true}); await page.waitForTimeout(800);
  console.log('end', JSON.stringify(await page.evaluate(()=>({ screen: document.querySelector('.screen.active') && document.querySelector('.screen.active').id, nights: Object.keys(GS3D.ledger.d.act3.nights).join(','), cur: GS3D.act3 && GS3D.ledger.d.act3.night }))));
  await page.reload(); await page.waitForTimeout(2500);
  console.log('reload', JSON.stringify(await page.evaluate(()=>({ act3: !!GS3D.ledger.d.act3, debt: GS3D.ledger.d.act3 && GS3D.ledger.d.act3.debt, cashed: GS3D.ledger.d.act3 && GS3D.ledger.d.act3.flags.checkCashed, title: document.getElementById('title').classList.contains('active') }))));
  console.log('errs', errs.length, errs.slice(0,5).join(' | '), 'miss', miss.length, miss.slice(0,3).join(' | ')); await b.close(); })();
