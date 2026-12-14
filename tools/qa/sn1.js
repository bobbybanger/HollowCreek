const L = require('./lib'), K = require('./wk');
const VP = process.env.VP || 'phone', SHOTS = process.env.SHOTS;
(async()=>{ const b = await L.launch(); const {page, errs, miss} = await L.open(b, VP, '?test&q=' + (process.env.Q || 'low')); await L.clockIn(page);
  await K.toWeekend(page, 500);
  await page.evaluate(async ()=>{ const W=GS3D.weekend; W.act().flags.partOne = true; W.stop(); await W.startSunday(); GS3D.game.say = (w,t,o)=>{ (window.__said=window.__said||[]).push(w+': '+t); return Promise.resolve(); }; });
  // sunday continues past 18:00
  await page.evaluate(()=>{ GS3D.weekend.minute = 1079.5; }); await K.wsim(page, 3);
  console.log('past18', await page.evaluate(()=>({m:Math.round(GS3D.weekend.minute), active:GS3D.weekend.active, done:GS3D.weekend.act().sunday.done, card:document.getElementById('part2-card').classList.contains('active')})));
  // note 11 at the house
  await page.evaluate(async ()=>{ const W=GS3D.weekend; W.minute=1150; await W.enter('house',{instant:true,quiet:true}); });
  console.log('note11 vis', await page.evaluate(()=>GS3D.weekend.house.note11.visible));
  await page.evaluate(()=>GS3D.weekend.readNote(11));
  console.log('note11 read', await page.evaluate(()=>({notes:GS3D.weekend.act().notes.join(','), vis:GS3D.weekend.house.note11.visible, sheet:!document.getElementById('sheet').hidden})));
  await page.evaluate(()=>{ document.getElementById('sheet').hidden = true; });
  // creek closed before 20:00, open after
  await page.evaluate(async ()=>{ const W=GS3D.weekend; await W.enter('road',{instant:true,quiet:true}); await W.enter('creek',{instant:true}); });
  console.log('creek@19', await page.evaluate(()=>GS3D.weekend.zone));
  await page.evaluate(async ()=>{ const W=GS3D.weekend; W.minute=1205; await W.enter('creek',{instant:true}); });
  console.log('creek@20', await page.evaluate(()=>({z:GS3D.weekend.zone, vis:GS3D.weekend.creek.group.visible, x:GS3D.player.pos.x.toFixed(1), z2:GS3D.player.pos.z.toFixed(1)})));
  await page.waitForTimeout(1500);
  for (const look of [[380,0.5,10],[376,0.5,2],[384,0.5,-14]]){ const ri0 = await page.evaluate(async (lk)=>{ const p=GS3D.player; p.yaw=Math.atan2(-(lk[0]-p.pos.x), -(lk[2]-p.pos.z)); await new Promise(r=>setTimeout(r,500)); const i=GS3D.renderer.info; return {calls:i.render.calls, tris:i.render.triangles, progs:(i.programs||[]).length}; }, look); console.log('creek perf', JSON.stringify(ri0)); }
  if (SHOTS){ await page.evaluate(()=>{ GS3D.weekend._ownCam=true; const V=GS3D.player.pos.constructor; GS3D.eng.camOverride={pos:new V(380,1.6,-11), look:new V(377,0.3,3)}; }); await K.wsim(page,0.3); await page.waitForTimeout(400); await page.screenshot({path:SHOTS+'/creek-a-'+VP+'.png'}); }
  // open mouths: stand by puddle, accelerate
  await page.evaluate(()=>{ const W=GS3D.weekend; W.mouthAt=2; const p=GS3D.player; p.pos.set(379.1,0,-4); if(p.body){p.body.x=379.1;p.body.z=-4;} });
  await K.wsim(page, 10);
  console.log('mouths', await page.evaluate(()=>({wt:GS3D.weekend.waterT.toFixed(1), vis:GS3D.weekend.creek.mouths.filter(m=>m.visible).length, op:GS3D.weekend.creek.mouths[0].material.opacity.toFixed(2), san:GS3D.game.G.sanity})));
  if (SHOTS){ await page.evaluate(()=>{ const V=GS3D.player.pos.constructor; GS3D.weekend._ownCam=true; GS3D.eng.camOverride={pos:new V(379.5,1.7,-7.5), look:new V(379.2,0,-5.2)}; }); await K.wsim(page,0.2); await page.waitForTimeout(400); await page.screenshot({path:SHOTS+'/creek-mouth-'+VP+'.png'}); 
    await page.evaluate(()=>{ const V=GS3D.player.pos.constructor; GS3D.eng.camOverride={pos:new V(377,1.7,-1.5), look:new V(377,0.2,4)}; }); await K.wsim(page,0.2); await page.waitForTimeout(400); await page.screenshot({path:SHOTS+'/creek-found-'+VP+'.png'});
    await page.evaluate(()=>{ GS3D.eng.camOverride=null; GS3D.weekend._ownCam=false; }); }
  // shovel
  await page.evaluate(async ()=>{ await GS3D.weekend.takeShovel(); });
  console.log('shovel', await page.evaluate(()=>({dig:GS3D.weekend.act().flags.triedDig, debt:GS3D.weekend.act().debt, san:GS3D.game.G.sanity, held:GS3D.weekend.w().shovelHeld})));
  // bernie at 21:30
  await page.evaluate(()=>{ GS3D.weekend.minute = 1291; }); await K.wsim(page, 14);
  console.log('bernie', await page.evaluate(()=>({live:GS3D.weekend.npcs.live.has('bernie_c'), met:GS3D.weekend.w().bernieMet, taken:GS3D.weekend.w().shovelTaken, flash:GS3D.weekend.creek.flash.intensity})));
  await page.waitForTimeout(1500); await K.wsim(page, 2);
  if (SHOTS){ await page.screenshot({path:SHOTS+'/creek-bernie-'+VP+'.png'}); }
  console.log('said', await page.evaluate(()=>(window.__said||[]).map(s=>s.slice(0,70)).join('\n  ')));
  const ri = await page.evaluate(()=>{ const i=GS3D.renderer.info; return {calls:i.render.calls, tris:i.render.triangles, progs:(i.programs||[]).length}; }); console.log('render', JSON.stringify(ri));
  // walk out
  await page.evaluate(async ()=>{ await GS3D.weekend.enter('road',{instant:true}); });
  console.log('back', await page.evaluate(()=>({z:GS3D.weekend.zone, fog:GS3D.weekend.fogMul})));
  // radio at 21:00+ on porch
  await page.evaluate(async ()=>{ const W=GS3D.weekend; await W.enter('house',{instant:true,quiet:true}); W.radioOn=false; W.porchRadio(); });
  // sleep -> card
  await page.evaluate(async ()=>{ await GS3D.weekend.sleep(); }); await page.waitForTimeout(500);
  await page.waitForFunction(()=>GS3D.weekend.active && GS3D.weekend.day==='mon', null, {timeout:60000}); console.log('end', await page.evaluate(()=>({day:GS3D.weekend.day, zone:GS3D.weekend.zone, m:Math.round(GS3D.weekend.minute), slept:GS3D.weekend.act().slept.sun, done:GS3D.weekend.act().sunday.done, dig:GS3D.weekend.act().flags.triedDig})));
  if (SHOTS){ await page.screenshot({path:SHOTS+'/card-'+VP+'.png'}); }
  console.log('errs', errs.length, errs.slice(0,5).join(' | '), 'miss', miss.length, miss.slice(0,3).join(' | ')); await b.close(); })();
