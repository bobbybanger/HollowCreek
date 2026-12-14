// per-zone perf on the current day: calls/tris per frame, program growth after prewarm. env DAY=sun|mon, VP, Q
const L = require('./lib'), K = require('./wk');
const VP = process.env.VP || 'phone', DAY = process.env.DAY || 'sun';
(async()=>{ const b = await L.launch(); const {page, errs, miss} = await L.open(b, VP, '?test&q=' + (process.env.Q || 'low')); await L.clockIn(page);
  await K.toWeekend(page, 500);
  await page.evaluate(async (day)=>{ const W=GS3D.weekend; if (day==='sat') return; W.act().flags.partOne = true; W.stop(); await W.startSunday(); GS3D.game.say=()=>Promise.resolve();
    if (day==='mon' && W.startMonday){ W.act().sunday.done = true; W.stop(); await W.startMonday(); } }, DAY);
  const frames = async ()=>{ await page.evaluate(()=>{ const r=GS3D.renderer; r.info.autoReset=false; r.info.reset(); window.__f0=performance.now(); window.__fc=0; const tick=()=>{ window.__fc++; if(performance.now()-window.__f0<1500) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }); await page.waitForTimeout(1700);
    return page.evaluate(()=>{ const r=GS3D.renderer; const o={calls:Math.round(r.info.render.calls/Math.max(1,window.__fc)), tris:Math.round(r.info.render.triangles/Math.max(1,window.__fc)), fps:Math.round(window.__fc/1.5), programs:r.info.programs.length}; r.info.autoReset=true; return o; }); };
  const p0 = await page.evaluate(()=>GS3D.renderer.info.programs.length);
  const plan = (process.env.PLAN || (DAY==='mon' ? 'house:600,road:600,main:600,church:900,road:1200,lot:1300,house:1400' : 'house:600,road:1210,creek:1300,road:1300,main:700,diner:700,church:700,lot:1300,house:1300')).split(',');
  for (const st of plan){ const [z,m] = st.split(':');
    await page.evaluate(async ([z,m])=>{ const W=GS3D.weekend; W.minute=+m; await W.enter(z,{instant:true,quiet:true}); }, [z,m]);
    await page.waitForTimeout(400);
    const f = await frames(); console.log(z.padEnd(7), m, JSON.stringify(f), 'Δprog', f.programs - p0);
  }
  console.log('errs', errs.length, errs.slice(0,4).join(' | '), 'miss', miss.length); await b.close(); })();
