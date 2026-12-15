// Act III M3: walkable Tuesday + Wednesday daytime, records room, H9 gate, night transitions.
const L = require('./lib');
const VP = process.env.VP || 'phone';
(async()=>{ const b = await L.launch(); const {page, errs, miss} = await L.open(b, VP, '?test&q=low'); await L.clockIn(page); page.on('crash', ()=>console.log('PAGE CRASHED'));
  const errsAt = [];
  page.evaluate(()=>{ window.__b = GS3D.act3.beginTest({ day: true, handoff: { debt: 3 } }); });
  await page.waitForFunction(()=>GS3D.game.weekend && GS3D.game.weekend.a3day === 'tue' && GS3D.game.weekend.active, null, {timeout:60000});
  const hud = ()=>page.evaluate(()=>{ const el=document.getElementById('hud-clock'); const w=GS3D.game.weekend; return { day: el.dataset.day, clock: el.textContent, dvr: GS3D.fx && GS3D.fx.dvrTime ? GS3D.fx.dvrTime.toDateString() : null, zone: w.zone, a3: w.a3day, phase: GS3D.game.G.phase }; });
  await page.waitForTimeout(800);
  console.log('tue', JSON.stringify(await hud()));
  if (process.env.SHOTS) await page.screenshot({path: process.env.SHOTS + '/m3-tue-house-' + VP + '.png'});
  // walk around: road, main
  for (const z of ['road','main']){ await page.evaluate((z)=>GS3D.game.weekend.enter(z, {instant:true}), z); await page.waitForTimeout(300); }
  console.log('walk', JSON.stringify(await hud()));
  await page.evaluate(()=>GS3D.game.weekend.enter('house', {instant:true}));
  // 1:00 Dess
  await page.evaluate(()=>{ const w=GS3D.game.weekend; w.minute = 13*60 + 1; for(let i=0;i<10;i++) w.update(0.05); });
  await page.waitForTimeout(300);
  console.log('dess', JSON.stringify(await page.evaluate(()=>{ const w=GS3D.game.weekend; const a=w.a3people && w.a3people.dess; return { here: !!a, pos: a && a.root.position.toArray().map(v=>+v.toFixed(2)), moved: w.w().moved }; })));
  if (process.env.SHOTS){ await page.evaluate(()=>{ const V=GS3D.player.pos.constructor, a=GS3D.game.weekend.a3people.dess; if(a){ const p=a.root.position; GS3D.eng.camOverride={pos:new V(p.x+0.3,1.6,p.z-2.4), look:new V(p.x,1.2,p.z)}; } }); await page.waitForTimeout(500); await page.screenshot({path: process.env.SHOTS + '/m3-dess-' + VP + '.png'}); await page.evaluate(()=>{ GS3D.eng.camOverride=null; }); }
  await page.evaluate(()=>{ window.__d = GS3D.act3.talkDess(); });
  await page.waitForFunction(()=>document.querySelectorAll('#sheet-body .a3-opt').length===2, null, {timeout:10000});
  await page.click('#sheet-body .a3-opt >> nth=' + (+(process.env.PICK||0)), {force:true}); await page.waitForTimeout(300);
  await page.evaluate(()=>GS3D.game.closeSheet());
  console.log('cake', JSON.stringify(await page.evaluate(()=>{ const s=GS3D.ledger.d.act3; return { cake: s.days.tue.cake, flag: s.flags.dessCake, san: Math.round(GS3D.game.G.sanity) }; })));
  // evening -> Tuesday night
  await page.evaluate(()=>{ GS3D.game.weekend.minute = 21*60 + 31; });
  await page.waitForFunction(()=>GS3D.game.G.phase==='active' && GS3D.game.G.night===6, null, {timeout:60000});
  console.log('night6', JSON.stringify(await hud()), JSON.stringify(await page.evaluate(()=>({ n: GS3D.game.G.night, date: GS3D.game.G.cfg.date, tueDone: GS3D.ledger.d.act3.days.tue.done }))));
  await page.evaluate(()=>GS3D.skipNight());
  await page.waitForFunction(()=>document.getElementById('report-screen').classList.contains('active'), null, {timeout:90000});
  await page.click('#btn-next', {force:true});
  await page.waitForFunction(()=>GS3D.game.weekend && GS3D.game.weekend.a3day === 'wed' && GS3D.game.weekend.active, null, {timeout:60000});
  await page.waitForTimeout(600);
  console.log('wed', JSON.stringify(await hud()));
  await page.evaluate(()=>GS3D.game.weekend.enter('main', {instant:true})); await page.waitForTimeout(300);
  if (process.env.SHOTS) await page.screenshot({path: process.env.SHOTS + '/m3-wed-main-' + VP + '.png'});
  await page.evaluate(()=>GS3D.game.weekend.enter('records', {instant:true})); await page.waitForTimeout(800);
  console.log('records', JSON.stringify(await hud()), JSON.stringify(await page.evaluate(()=>{ const w=GS3D.game.weekend; return { people: Object.keys(w.a3people||{}).filter(k=>w.a3people[k]), vis: w.records.group.visible, ledger: w.records.ledger.visible }; })));
  if (process.env.SHOTS){ await page.evaluate(()=>{ for(let i=0;i<6;i++) GS3D.sim && GS3D.sim(0.1); }); await page.waitForTimeout(800); await page.screenshot({path: process.env.SHOTS + '/m3-records-' + VP + '.png'});
    await page.evaluate(()=>{ const V=GS3D.player.pos.constructor; GS3D.eng.camOverride={pos:new V(460+0.3,2.3,1.6), look:new V(460,0.8,3.6)}; }); await page.waitForTimeout(600); await page.screenshot({path: process.env.SHOTS + '/m3-table-' + VP + '.png'}); await page.evaluate(()=>{ GS3D.eng.camOverride=null; }); }
  const sheetText = ()=>page.evaluate(()=>{ const e=document.getElementById('sheet-body'); return e ? e.innerText.replace(/\s+/g,' ').slice(0,160) : ''; });
  const pick = async (i)=>{ await page.waitForFunction(()=>document.querySelectorAll('#sheet-body .a3-opt').length>0, null, {timeout:10000}); await page.evaluate((i)=>{ const b=document.querySelectorAll('#sheet-body .a3-opt'); b[i].scrollIntoView(); b[i].click(); }, i); await page.waitForTimeout(250); };
  const closePlain = async ()=>{ await page.evaluate(()=>GS3D.game.closeSheet()); await page.waitForTimeout(200); };
  await page.evaluate(()=>{ window.__j = GS3D.act3.talkJudith(); });
  await pick(0); console.log('judith map', await sheetText()); await closePlain();
  await pick(1); console.log('refused', await sheetText()); await pick(0);
  await pick(0); console.log('form', await sheetText()); await closePlain();
  await pick(2); await page.evaluate(()=>window.__j);
  await page.evaluate(()=>GS3D.act3.readLetters()); console.log('letters', await sheetText()); await closePlain();
  if (!process.env.NOSHOW){
    await page.evaluate(()=>{ window.__r = GS3D.act3.talkRayRecords(); });
    await pick(0); await pick(0);
    await pick(0);
    await pick(0); await page.waitForTimeout(300);
    console.log('h9seen', await sheetText()); await page.evaluate(()=>GS3D.game.closeSheet()); await page.waitForTimeout(300); console.log('h9', await page.evaluate(()=>document.getElementById('sheet-title').textContent + ' :: ' + document.getElementById('sheet-body').innerText.replace(/\s+/g,' ')));
    if (process.env.SHOTS) await page.screenshot({path: process.env.SHOTS + '/m3-h9-' + VP + '.png'});
    await closePlain();
    await page.waitForTimeout(300);
    if (await page.evaluate(()=>document.querySelectorAll('#sheet-body .a3-opt').length>0 && !document.getElementById('sheet').hidden)) await pick(2); await page.evaluate(()=>window.__r);
  }
  console.log('gate', JSON.stringify(await page.evaluate(()=>{ const s=GS3D.ledger.d.act3; return { notes: s.notes.join(','), showed: !!s.flags.rayShowed, h9: !!s.flags.h9Shown, ledger: GS3D.game.weekend.records.ledger.visible }; })));
  // back out, then night 7 at 9:30 PM
  await page.evaluate(()=>GS3D.game.weekend.enter('main', {instant:true, from:'records'})); await page.waitForTimeout(300);
  await page.evaluate(()=>{ GS3D.game.weekend.minute = 21*60 + 31; });
  await page.waitForFunction(()=>GS3D.game.G.phase==='active' && GS3D.game.G.night===7, null, {timeout:60000});
  console.log('night7', JSON.stringify(await page.evaluate(()=>({ n: GS3D.game.G.night, date: GS3D.game.G.cfg.date, wedDone: GS3D.ledger.d.act3.days.wed.done }))));
  console.log('errs', errs.length, errs.slice(0,6).join(' | '), 'miss', miss.length, miss.slice(0,3).join(' | ')); await b.close(); })();
