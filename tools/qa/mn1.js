const L = require('./lib'), K = require('./wk');
const VP = process.env.VP || 'phone', SHOTS = process.env.SHOTS, LOT = !!process.env.LOT;
(async()=>{ const b = await L.launch(); const {page, errs, miss} = await L.open(b, VP, '?test&q=' + (process.env.Q || 'low')); await L.clockIn(page);
  await K.toWeekend(page, 500);
  await page.evaluate(async ()=>{ const W=GS3D.weekend; W.act().flags.partOne = true; W.stop(); await W.startSunday(); GS3D.game.say = (w,t,o)=>{ (window.__said=window.__said||[]).push(w+': '+t); return Promise.resolve(); }; });
  await page.evaluate(async ()=>{ const W=GS3D.weekend; W.minute=1150; await W.enter('house',{instant:true,quiet:true}); W.readNote(11); document.getElementById('sheet').hidden=true; W.minute=1265; await W.sleep(); });
  await page.waitForFunction(()=>GS3D.weekend.active && GS3D.weekend.day==='mon' && GS3D.weekend.zone==='house', null, {timeout:60000});
  console.log('monday', await page.evaluate(()=>({m:Math.round(GS3D.weekend.minute), day:document.getElementById('hud-clock').dataset.day, plate:GS3D.weekend.house.plate.visible, bucket:GS3D.weekend.house.bucket.visible, fog:GS3D.weekend.fogMul})));
  await page.evaluate(()=>GS3D.weekend.eat());
  // diner closed, main at 10:05 with folder + boone + tyler
  await page.evaluate(async ()=>{ const W=GS3D.weekend; W.minute=595; await W.enter('road',{instant:true,quiet:true}); await W.enter('main',{instant:true}); W.minute=640; });
  await K.wsim(page, 1);
  console.log('main', await page.evaluate(()=>({z:GS3D.weekend.zone, live:[...GS3D.weekend.npcs.live.keys()].join('/'), folder:GS3D.weekend.main.folder.visible, pk:GS3D.weekend.main.halloween.visible, dinerOpen:GS3D.weekend.dinerOpen()})));
  if (SHOTS){ await page.evaluate(()=>{ const W=GS3D.weekend, s=W.main.spots.sheriffDoor, V=GS3D.player.pos.constructor; W._ownCam=true; GS3D.eng.camOverride={pos:new V(s.x+3,1.7,s.z-3), look:new V(s.x,1,s.z+1)}; }); await K.wsim(page,0.2); await page.waitForTimeout(500); await page.screenshot({path:SHOTS+'/mon-main-'+VP+'.png'}); await page.evaluate(()=>{ GS3D.eng.camOverride=null; GS3D.weekend._ownCam=false; }); }
  await page.evaluate(async ()=>{ const W=GS3D.weekend; window.__townPick=[0]; await W.npcs.talk('boone_m'); await W.npcs.talk('tyler_m'); W.readFolder(); });
  console.log('folder', await page.evaluate(()=>({notes:GS3D.weekend.act().notes.join(','), letter:GS3D.weekend.act().flags.readLetter, sheet:document.getElementById('sheet-body')?.textContent?.slice(0,0)})));
  await page.evaluate(()=>{ document.getElementById('sheet').hidden=true; });
  // away at noon -> message
  await page.evaluate(()=>{ GS3D.weekend.minute=721; }); await K.wsim(page, 0.5);
  // trunk or treat
  await page.evaluate(async ()=>{ const W=GS3D.weekend; W.minute=900; await W.enter('church',{instant:true}); });
  await K.wsim(page, 1);
  console.log('church', await page.evaluate(()=>({z:GS3D.weekend.zone, live:[...GS3D.weekend.npcs.live.keys()].join('/'), tot:GS3D.weekend.church.tot.visible, choir:GS3D.weekend.church.choir.mesh.visible})));
  if (SHOTS){ await page.evaluate(()=>{ const V=GS3D.player.pos.constructor; GS3D.weekend._ownCam=true; GS3D.eng.camOverride={pos:new V(320,1.7,-14.5), look:new V(319,1,-9)}; }); await K.wsim(page,0.2); await page.waitForTimeout(600); await page.screenshot({path:SHOTS+'/mon-tot-'+VP+'.png'}); await page.evaluate(()=>{ GS3D.eng.camOverride=null; GS3D.weekend._ownCam=false; }); }
  await page.evaluate(async ()=>{ const W=GS3D.weekend; await W.npcs.talk('otis'); await W.npcs.talk('tamika_m'); });
  // home by 5:00; machine; bernie at 5:15
  await page.evaluate(async ()=>{ const W=GS3D.weekend; W.minute=1000; await W.enter('main',{instant:true,quiet:true}); await W.enter('road',{instant:true,quiet:true}); await W.enter('house',{instant:true}); });
  console.log('house', await page.evaluate(()=>({phone:GS3D.weekend.w().phone, led:GS3D.weekend.machLed.emissiveIntensity})));
  await page.evaluate(async ()=>{ await GS3D.weekend.usePhone(); });
  await page.evaluate(()=>{ window.__townPick=[0,0,0]; GS3D.weekend.minute=1034; }); await K.wsim(page, 25);
  console.log('bernie', await page.evaluate(()=>({live:GS3D.weekend.npcs.live.has('bernie_h'), met:GS3D.weekend.npcs.town().bernieMet, fed:GS3D.weekend.act().fed.mon})));
  if (SHOTS){ await page.evaluate(()=>{ const V=GS3D.player.pos.constructor; GS3D.weekend._ownCam=true; GS3D.eng.camOverride={pos:new V(120.3,1.6,3.2), look:new V(120.5,1.3,7)}; }); await K.wsim(page,0.2); await page.waitForTimeout(600); await page.screenshot({path:SHOTS+'/mon-bernie-'+VP+'.png'}); await page.evaluate(()=>{ GS3D.eng.camOverride=null; GS3D.weekend._ownCam=false; }); }
  // night: note14, bucket, knock
  await page.evaluate(()=>{ const W=GS3D.weekend; W.minute=1261; const p=GS3D.player; p.pos.set(119.5,0,2.5); }); await K.wsim(page, 1);
  console.log('n14', await page.evaluate(()=>({w:GS3D.weekend.w().note14, vis:GS3D.weekend.house.note14.visible})));
  await page.evaluate(()=>GS3D.weekend.readNote(14)); await page.evaluate(()=>{ document.getElementById('sheet').hidden=true; });
  await page.evaluate(()=>{ const p=GS3D.player; p.pos.set(118.6,0,6.0); if(p.body){p.body.x=118.6;p.body.z=6;} }); await K.wsim(page, 6);
  console.log('bucket', await page.evaluate(()=>({mo:GS3D.weekend.house.bucket.userData.mouth.material.opacity.toFixed(2)})));
  if (SHOTS){ await page.evaluate(()=>{ const V=GS3D.player.pos.constructor; GS3D.weekend._ownCam=true; GS3D.eng.camOverride={pos:new V(118.6,1.3,5.9), look:new V(118.5,0.2,6.3)}; }); await K.wsim(page,0.2); await page.waitForTimeout(500); await page.screenshot({path:SHOTS+'/mon-bucket-'+VP+'.png'}); await page.evaluate(()=>{ GS3D.eng.camOverride=null; GS3D.weekend._ownCam=false; }); }
  await page.evaluate(async ()=>{ await GS3D.weekend.useBucket(); GS3D.weekend.minute=1366; }); await K.wsim(page, 0.5);
  console.log('knock', await page.evaluate(()=>{ const W=GS3D.weekend; return {k:W.w().knock, m:W.minute, busy:W.busy, act:W.active, ent:W._entering, talk:!!W.npcs.talking, z:W.zone, sheet:document.getElementById('sheet').hidden, day:W.day}; }));
  if (LOT) await page.evaluate(async ()=>{ const W=GS3D.weekend; W.minute=1400; await W.enter('road',{instant:true,quiet:true}); await W.enter('lot',{instant:true}); });
  // cliff
  await page.evaluate(()=>{ GS3D.weekend.minute=1419.9; }); await K.wsim(page, 0.5);
  const shotsAt = [1500, 5000, 9000, 14000];
  if (SHOTS){ for (const [i,ms] of shotsAt.entries()){ await page.waitForTimeout(i? ms-shotsAt[i-1] : ms); await page.screenshot({path:SHOTS+'/cliff'+i+(LOT?'-lot':'')+'-'+VP+'.png'}); } }
  await page.waitForFunction(()=>document.getElementById('act2-end').classList.contains('active')||document.getElementById('act3-soon').classList.contains('active'), null, {timeout:90000});
  await page.waitForTimeout(800);
  console.log('end', await page.evaluate(()=>({a3:document.getElementById('act3-soon').classList.contains('active'), done:GS3D.weekend.act().flags.act2Complete, h:JSON.stringify(GS3D.weekend.act().act3).slice(0,220), cont:document.getElementById('btn-continue').hidden})));
  if (SHOTS) await page.screenshot({path:SHOTS+'/act3soon-'+VP+'.png'});
  console.log('said', await page.evaluate(()=>(window.__said||[]).filter(s=>!/^(Andre)/.test(s)).map(s=>s.slice(0,60)).join('\n  ')));
  // replay halloween
  await page.click('#btn-a3-halloween', {force:true});
  await page.waitForFunction(()=>GS3D.weekend.active && GS3D.weekend.day==='mon', null, {timeout:60000});
  console.log('replayMon', await page.evaluate(()=>({m:Math.round(GS3D.weekend.minute), done:GS3D.weekend.act().flags.act2Complete, notes:GS3D.weekend.act().notes.join(',')})));
  console.log('errs', errs.length, errs.slice(0,5).join(' | '), 'miss', miss.length, miss.slice(0,3).join(' | ')); await b.close(); })();
