const L = require('./lib'), K = require('./wk');
const VP = process.env.VP || 'phone';
const combos = [
  {name:'plain', f:{}, acc:0.7, zone:'house'},
  {name:'rider+argued+ruth', f:{riderIn:true, arguedFigure:true, ruthPushed:true}, acc:0.7, zone:'house'},
  {name:'platEye+dig+lowcopy', f:{followedPlatEye:true, triedDig:true}, acc:0.2, zone:'house'},
  {name:'lot+neverLot', f:{}, acc:0.6, zone:'lot', neverLot:true},
  {name:'lot+all', f:{riderIn:true, arguedFigure:true, ruthPushed:true, followedPlatEye:true, triedDig:true}, acc:0.3, zone:'lot'},
];
(async()=>{ const b = await L.launch(); const {page, errs, miss} = await L.open(b, VP, '?test&q=low'); await L.clockIn(page);
  await K.toWeekend(page, 500);
  await page.evaluate(async ()=>{ const W=GS3D.weekend; W.act().flags.partOne = true; W.stop(); await W.startSunday(); GS3D.game.say = (w,t,o)=>{ (window.__said=window.__said||[]).push(w+': '+t); return Promise.resolve(); }; });
  await page.evaluate(async ()=>{ const W=GS3D.weekend; W.minute=1150; await W.enter('house',{instant:true,quiet:true}); W.readNote(11); document.getElementById('sheet').hidden=true; W.minute=1265; await W.sleep(); });
  await page.waitForFunction(()=>GS3D.weekend.active && GS3D.weekend.day==='mon', null, {timeout:60000});
  for (const c of combos){
    await page.evaluate(async (c)=>{ const W=GS3D.weekend, a=W.act(); window.__said=[]; window.__cap=[]; if(!window.__mo){ window.__mo=new MutationObserver(()=>{ const t=document.getElementById('cliff-cap').innerText; if(t) window.__cap.push(t); }); window.__mo.observe(document.getElementById('cliff-cap'),{childList:true,subtree:true,characterData:true}); }
      for (const k of ['riderIn','arguedFigure','ruthPushed','followedPlatEye','triedDig']) a.flags[k]=!!c.f[k];
      a.copyAccuracy=c.acc; a.visits=a.visits||{}; if (c.neverLot) a.visits.lot=0; else a.visits.lot=Math.max(1,a.visits.lot||0);
      W.minute=1400; if (W.zone!=='road') await W.enter('road',{instant:true,quiet:true}); await W.enter(c.zone,{instant:true,quiet:true}); W.minute=1419.9; }, c);
    await K.wsim(page, 0.5);
    await page.waitForFunction(()=>document.getElementById('act3-soon').classList.contains('active'), null, {timeout:120000});
    const r = await page.evaluate(()=>{ const s=(window.__cap||[]).join(' || ')+' || '+(window.__said||[]).join(' || '); return {done:GS3D.weekend.act().flags.act2Complete, h:JSON.stringify(GS3D.weekend.act().act3.flags), inRoom:/In the room with you/.test(s), gate:/ridge road meets the lot/.test(s), off:/looked off/.test(s), route9:/Route 9. This the night clerk/.test(s), cam:/CAM 2/.test(s), kept:/SHIFTS KEPT/.test(s+document.body.innerText), n:(window.__cap||[]).length}; });
    console.log(c.name, JSON.stringify(r));
    await page.click('#btn-a3-halloween', {force:true});
    await page.waitForFunction(()=>GS3D.weekend.active && GS3D.weekend.day==='mon' && !document.getElementById('act3-soon').classList.contains('active'), null, {timeout:60000});
    await page.evaluate(()=>{ GS3D.game.say = (w,t,o)=>{ (window.__said=window.__said||[]).push(w+': '+t); return Promise.resolve(); }; });
  }
  // finish once more then replay weekend
  await page.evaluate(()=>GS3D.weekend.finishAct2());
  await page.waitForFunction(()=>document.getElementById('act3-soon').classList.contains('active'), null, {timeout:30000});
  await page.click('#btn-a3-replay', {force:true});
  await page.waitForFunction(()=>GS3D.weekend.active && GS3D.weekend.day==='sat', null, {timeout:60000});
  console.log('replayWeekend', await page.evaluate(()=>({day:GS3D.weekend.day, m:Math.round(GS3D.weekend.minute), done:!!GS3D.weekend.act().flags.act2Complete, notes:GS3D.weekend.act().notes.join(',')})));
  // back to title after finishing: continue hidden
  await page.evaluate(()=>GS3D.weekend.finishAct2());
  await page.waitForFunction(()=>document.getElementById('act3-soon').classList.contains('active'), null, {timeout:30000});
  await page.click('#btn-a3-back', {force:true}); await page.waitForTimeout(800);
  console.log('title', await page.evaluate(()=>({title:document.getElementById('title').classList.contains('active'), cont:document.getElementById('btn-continue').hidden})));
  await page.reload(); await page.waitForTimeout(3000);
  console.log('reload', await page.evaluate(()=>({cont:document.getElementById('btn-continue').hidden, done:!!(GS3D.ledger.d.act2&&GS3D.ledger.d.act2.flags.act2Complete)}))); await page.click('#btn-continue',{force:true}); await page.waitForTimeout(600); console.log('contAfterEnd', await page.evaluate(()=>document.querySelector('.screen.active')&&document.querySelector('.screen.active').id)); await page.click('#btn-a3-back',{force:true}); await page.waitForTimeout(600);
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('gs:ui-forget',{detail:{keepGore:true}}))); await page.waitForTimeout(800);
  console.log('forget', await page.evaluate(()=>({act2:!!(GS3D.ledger.d&&GS3D.ledger.d.act2), cont:document.getElementById('btn-continue').hidden})));
  console.log('errs', errs.length, errs.slice(0,5).join(' | '), 'miss', miss.length, miss.slice(0,3).join(' | ')); await b.close(); })();
