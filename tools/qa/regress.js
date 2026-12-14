const L = require('./lib'), K = require('./wk');
const vp = process.argv[2]||'desk';
(async()=>{ const b = await L.launch(); const res = [];
  const {page, errs, miss} = await L.open(b, vp, '?test&q=low'); await L.clockIn(page);
  const active = (id)=>page.waitForFunction((id)=>document.getElementById(id).classList.contains('active'), id, {timeout:120000});
  for (let n=1;n<=5;n++){
    const ok = await page.evaluate(()=>GS3D.skipNight());
    await active('report-screen');
    const rep = await page.evaluate(()=>[GS3D.game.G.night, /SHIFTS KEPT/.test(document.getElementById('report-screen').textContent)]);
    res.push('night '+n+' skip='+ok+' report night='+rep[0]+' kept='+rep[1]);
    await page.click('#btn-next', {force:true});
    if (n<5) await page.waitForFunction(()=>GS3D.game.G.phase==='intro'||GS3D.game.G.phase==='active', null, {timeout:60000});
  }
  await active('weekend-card'); res.push('weekend card shown');
  await page.click('#btn-weekend', {force:true});
  await page.waitForFunction(()=>GS3D.weekend.active && GS3D.weekend.zone==='house', null, {timeout:60000});
  res.push('saturday begins: '+await page.evaluate(()=>GS3D.weekend.zone+' '+Math.round(GS3D.weekend.minute)+' nightBannerVisible='+(()=>{ const e=document.getElementById('night-banner'); const r=e&&e.getBoundingClientRect(); return !!(e && !e.hidden && getComputedStyle(e).display!=='none' && getComputedStyle(e).visibility!=='hidden' && +getComputedStyle(e).opacity>0.05 && r.width>0); })()));
  const waitP1 = async (tag)=>{ const t0=Date.now(); while(Date.now()-t0<150000){ const s = await page.evaluate(()=>({card:document.getElementById('part1-card').classList.contains('active'), p1:!!(GS3D.ledger.d.act2&&GS3D.ledger.d.act2.flags.partOne)}));
      if (s.card){ res.push(tag+': END OF PART ONE card, partOne='+s.p1); return true; }
      await page.evaluate(()=>{ const W=GS3D.weekend; if(W.active && !W.busy){ for(let i=0;i<5;i++){ GS3D.sim(0.1); W.update(0.1); W.late(0.1); } } const s=document.getElementById('cliff-skip'); if(s && !s.hidden) s.click(); });
      await page.waitForTimeout(250); }
    res.push(tag+': TIMEOUT'); return false; };
  // Path 1: stay up, walk to town and back, then punch the clock at the lot after dark
  await K.enter(page, 'main'); await K.wsim(page, 0.5);
  res.push('main ok live='+await page.evaluate(()=>[...GS3D.weekend.npcs.live.keys()].join('/')));
  await page.evaluate(async()=>{ const W=GS3D.weekend; W.minute = 11*60; await W.dinerDoor(); });
  await page.waitForFunction(()=>GS3D.weekend.zone==='diner' && !GS3D.weekend._entering, null, {timeout:60000});
  await page.evaluate(async ()=>{ window.__townPick=[0]; const p = GS3D.weekend.dinerEat('booth'); for(let i=0;i<80;i++){ await new Promise(r=>setTimeout(r,100)); const d = GS3D.game.dlg; if(d && d.res){ const r = d.res; d.res = null; d.wait = false; r(); } } await p; });
  res.push('diner: '+await page.evaluate(()=>{ const W=GS3D.weekend; return JSON.stringify({zone:W.zone, live:[...W.npcs.live.keys()].join('/'), fed:W.w().fed, ticket:W.diner.ticket.visible, m:Math.round(W.minute)}); }));
  await page.evaluate(async()=>{ GS3D.weekend.readNote(8); document.getElementById('sheet').hidden = true; await GS3D.weekend.leaveDiner(); });
  await page.waitForFunction(()=>GS3D.weekend.zone==='main' && !GS3D.weekend._entering, null, {timeout:60000});
  await K.enter(page, 'road', {from:'main'});
  await page.evaluate(async()=>{ const W=GS3D.weekend; W.minute = 22*60; await W.enter('lot',{instant:true}); W.punchClock(); });
  await waitP1('path punch-clock');
  await page.click('#btn-part1', {force:true});
  await page.waitForFunction(()=>GS3D.weekend.active && GS3D.weekend.day==='sun' && GS3D.weekend.zone==='house', null, {timeout:60000});
  res.push('sunday begins: '+await page.evaluate(()=>Math.round(GS3D.weekend.minute)+' '+document.getElementById('hud-clock').dataset.day));
  await page.evaluate(async()=>{ const W=GS3D.weekend; W.minute = 21*60+5; await W.sleep(); });
  await page.waitForFunction(()=>GS3D.weekend.active && GS3D.weekend.day==='mon', null, {timeout:60000});
  res.push('monday begins: '+await page.evaluate(()=>Math.round(GS3D.weekend.minute)+' '+document.getElementById('hud-clock').dataset.day+' | sundayReached='+GS3D.ledger.d.act2.flags.sundayReached+' notes='+GS3D.ledger.d.act2.notes.join(',')));
  await page.evaluate(()=>{ GS3D.weekend.stop(); });
  // Path 2: sleep with the broom up -> 2:40 -> the lot calls you at 3:00
  await page.evaluate(async()=>{ document.getElementById('part1-card').classList.remove('active'); GS3D.weekend.replay(); });
  await page.waitForFunction(()=>GS3D.weekend.active && !GS3D.ledger.d.act2.flags.partOne, null, {timeout:60000});
  await page.evaluate(async()=>{ const W=GS3D.weekend; await W.enter('house',{instant:true}); W.w().broomUp = true; W.w().fed = true; W.minute = 17*60+40; W.sleep(); });
  await page.waitForFunction(()=>!GS3D.weekend.busy && GS3D.weekend.minute >= 26*60+40, null, {timeout:120000}).catch(()=>{});
  res.push('slept broom up -> '+await page.evaluate(()=>Math.round(GS3D.weekend.minute)+' '+GS3D.weekend.zone));
  await page.evaluate(()=>{ GS3D.weekend.minute = 27*60+1; });
  await waitP1('path sleep-broom-up');
  // Path 3: sleep with the broom down -> it gets in, you come to under the canopy
  await page.evaluate(async()=>{ document.getElementById('part1-card').classList.remove('active'); GS3D.weekend.replay(); });
  await page.waitForFunction(()=>GS3D.weekend.active && !GS3D.ledger.d.act2.flags.partOne, null, {timeout:60000});
  await page.evaluate(async()=>{ const W=GS3D.weekend; await W.enter('house',{instant:true}); W.w().broomUp = false; W.minute = 17*60+40; W.sleep(); });
  await page.waitForFunction(()=>!GS3D.weekend.busy && GS3D.weekend.zone==='lot', null, {timeout:120000}).catch(()=>{});
  res.push('slept broom down -> '+await page.evaluate(()=>Math.round(GS3D.weekend.minute)+' '+GS3D.weekend.zone));
  await waitP1('path sleep-broom-down');
  // Forget me
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('gs:ui-forget',{detail:{keepGore:true}})));
  await page.waitForTimeout(1500);
  res.push('forget: '+await page.evaluate(()=>JSON.stringify({keys:Object.keys(localStorage), cont:document.getElementById('btn-continue').hidden, act2:!!(GS3D.ledger.d && GS3D.ledger.d.act2), title:document.getElementById('title').classList.contains('active')})));
  console.log(res.join('\n')); console.log('errs', errs.length, JSON.stringify(errs.slice(0,8)), 'miss', JSON.stringify(miss.slice(0,8))); await b.close(); })();
