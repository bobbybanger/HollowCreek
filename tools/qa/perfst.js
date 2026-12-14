// station perf: Act I nights (and Act III night 6 when ACT3=1). calls/tris per frame on the current quality. env VP, Q, NIGHTS
const L = require('./lib');
const VP = process.env.VP || 'phone';
(async()=>{ const b = await L.launch(); const {page, errs, miss} = await L.open(b, VP, '?test&q=' + (process.env.Q || 'low')); await L.clockIn(page);
  const frames = async ()=>{ await page.evaluate(()=>{ const r=GS3D.renderer; r.info.autoReset=false; r.info.reset(); window.__f0=performance.now(); window.__fc=0; const tick=()=>{ window.__fc++; if(performance.now()-window.__f0<1500) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }); await page.waitForTimeout(1700);
    return page.evaluate(()=>{ const r=GS3D.renderer; const o={calls:Math.round(r.info.render.calls/Math.max(1,window.__fc)), tris:Math.round(r.info.render.triangles/Math.max(1,window.__fc)), fps:Math.round(window.__fc/1.5), programs:r.info.programs.length, actors:GS3D.game.e.actors.list.length}; r.info.autoReset=true; return o; }); };
  await page.waitForFunction(()=>GS3D.game.G.phase==='active', null, {timeout:60000});
  const views = { counter:[0,1.6,-2, 0,1.2,4], floor:[0,1.6,3, 0,1.2,-6], lot:[0,1.6,6, 0,1.2,20] };
  for (const n of (process.env.NIGHTS || '1,5').split(',')){
    await page.evaluate(async (n)=>{ const g=GS3D.game; if (n==='a3'){ await GS3D.act3.beginTest(); } else if (n==='a3w'){ await GS3D.act3.beginTest({ night: 7, debt: 8 }); } else if (+n !== g.G.night){ g.G.phase='report'; await g.startNight(+n); } }, n);
    await page.waitForFunction(()=>GS3D.game.G.phase==='active', null, {timeout:60000});
    await page.evaluate(()=>{ const g=GS3D.game; g.G.clock = 150; for (let i=0;i<40;i++) GS3D.sim(0.1); });
    for (const [k,v] of Object.entries(views)){
      await page.evaluate((v)=>{ const V=GS3D.player.pos.constructor; GS3D.eng.camOverride={pos:new V(v[0],v[1],v[2]), look:new V(v[3],v[4],v[5])}; }, v);
      await page.waitForTimeout(300); const f = await frames(); console.log('night', n, k.padEnd(7), JSON.stringify(f));
    }
    await page.evaluate(()=>{ GS3D.eng.camOverride=null; });
  }
  console.log('errs', errs.length, errs.slice(0,4).join(' | '), 'miss', miss.length, miss.slice(0,3).join(' | ')); await b.close(); })();
