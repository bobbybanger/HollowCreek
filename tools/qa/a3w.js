// Act III M2: Wednesday night 7: Quiet Accounting, Second Shift, salt/broom/refusal habits, Toll Man, Tyler, report, end.
const L = require('./lib');
const VP = process.env.VP || 'phone', DEBT = +(process.env.DEBT || 1), TOLL = process.env.TOLL || 'serve', TY = +(process.env.TY || 0);
(async()=>{ const b = await L.launch(); const {page, errs, miss} = await L.open(b, VP, '?test&q=' + (process.env.Q || 'low')); await L.clockIn(page);
  await page.evaluate(()=>{ GS3D.game.say = (w,t,o)=>{ (window.__said=window.__said||[]).push(w+': '+t); return Promise.resolve(); }; });
  await page.evaluate(async (o)=>GS3D.act3.beginTest({ night: 7, debt: o.debt, handoff: { flags: { arguedFigure: o.argued } } }), { debt: DEBT, argued: !!process.env.ARGUED });
  await page.waitForFunction(()=>GS3D.game.G.phase==='active', null, {timeout:60000});
  const st = ()=>page.evaluate(()=>{ const s=GS3D.ledger.d.act3; return { debt:s.debt, flags:{ty:s.flags.tylerStopped, loose:s.flags.tylerLoose, toll:s.flags.tollPaid, plat:s.flags.refusedPlatEye}, night:s.nights[s.night], salt:s.saltPackets, sec: GS3D.act3.second && GS3D.act3.second.where, san: Math.round(GS3D.game.G.sanity) }; });
  console.log('begin', JSON.stringify(await page.evaluate(()=>{ const g=GS3D.game; return { night:g.G.night, date:g.G.cfg.date, dvr:g.dvrDate(), queue:g.G.queue.map(c=>c.name+'@'+c.arrivalTime).join(', ') }; })), JSON.stringify(await st()));
  if (process.env.SHOTS && process.env.SECSHOT){ await page.evaluate(()=>{ const V=GS3D.player.pos.constructor, a=GS3D.act3.second; if(a){ const p=a.root.position; GS3D.eng.camOverride={pos:new V(p.x+1.6,1.6,p.z+(a.where==='hall'?2.6:-2.2)), look:new V(p.x,1.2,p.z)}; } }); for(let i=0;i<6;i++) await page.evaluate(()=>GS3D.sim(0.1)); await page.waitForTimeout(800); await page.screenshot({path: process.env.SHOTS + '/a3w-second-' + VP + '.png'}); await page.evaluate(()=>{ GS3D.eng.camOverride=null; }); }
  await page.evaluate(()=>{ const g=GS3D.game; g.G.clock = 6; for(let i=0;i<20;i++) GS3D.sim(0.1); });
  const saltOk = await page.evaluate(()=>{ const i=GS3D.game && window.GS3D; return true; });
  if (!process.env.NOSALT) await page.evaluate(()=>GS3D.act3.laySalt());
  await page.evaluate(()=>{ const g=GS3D.game; g.G.clock = 96; for(let i=0;i<20;i++) GS3D.sim(0.1); });
  const broomDown = await page.evaluate(()=>GS3D.game.story.broomOK);
  if (!process.env.NOBROOM) await page.evaluate(()=>GS3D.game.story.setBroom(true));
  console.log('salt+broom', JSON.stringify({ saltVisible: await page.evaluate(()=>GS3D.act3.salt.visible), broomAfterBeat: broomDown }), JSON.stringify(await st()));
  const clearUpTo = (ord, clk)=>page.evaluate(([ord, clk])=>{ const g=GS3D.game; for (const c of g.G.queue){ if (c.order < ord && c.state!=='done'){ c.state='done'; c.resolved=true; if(c.actor){ try{ g.leave(c); }catch(e){} } } } if (g.G.cur && g.G.cur.order < ord) g.G.cur = null; g.G.clock = Math.max(g.G.clock, clk); for(let i=0;i<20;i++) GS3D.sim(0.1); }, [ord, clk]);
  const toCounter = async (id)=>{ for (let k=0;k<60;k++){ const s = await page.evaluate((id)=>{ const c=GS3D.game.G.queue.find(x=>x.id===id); for(let i=0;i<30;i++) GS3D.sim(0.1); return c.state; }, id); if (s==='counter' || s==='done') return s; await page.waitForTimeout(100); } return 'timeout'; };
  await clearUpTo(4, 201);
  console.log('qa', JSON.stringify(await page.evaluate(()=>({ chore: GS3D.ledger.d.act3.nights[7].qaChore, log: [...document.querySelectorAll('#log *')].map(e=>e.textContent).filter(t=>/CLIPBOARD|check mark/.test(t)).slice(-1)[0] || null }))));
  // the Toll Man
  console.log('toll state', await toCounter('a3-n2-c4-toll-man'));
  await page.evaluate(async (d)=>{ const g=GS3D.game, c=g.G.cur; if(c){ c.greeted=true; await g.decide(d); } }, TOLL);
  await page.waitForTimeout(300); console.log('toll', JSON.stringify(await st()));
  // Tyler
  await clearUpTo(5, 241);
  console.log('tyler state', await toCounter('a3-n2-c5-tyler-boone'));
  console.log('pre-tyler', JSON.stringify(await page.evaluate(()=>{ const g=GS3D.game, c=g.G.cur; return { cur: c && c.id, st: c && c.state, ph: g.G.phase, a3: c && c.a3, panel: g.panelOpen }; })));
  await page.evaluate(()=>{ const g=GS3D.game, c=g.G.cur; if(c){ c.greeted=true; g.decide('serve'); } });
  await page.waitForTimeout(400);
  const tsheet = await page.evaluate(()=>document.querySelectorAll('#sheet-body .a3-tyler').length);
  if (process.env.SHOTS) await page.screenshot({path: process.env.SHOTS + '/a3w-tyler-' + VP + '.png'});
  if (tsheet){ await page.evaluate((i)=>document.querySelectorAll('#sheet-body .a3-tyler')[i].scrollIntoView(), TY); await page.click('#sheet-body .a3-tyler >> nth=' + TY, {force:true}); }
  await page.waitForTimeout(600); for(let i=0;i<5;i++) await page.evaluate(()=>GS3D.sim(0.1));
  console.log('tyler', tsheet, JSON.stringify(await st()));
  // Vivian (Plat-Eye)
  await clearUpTo(6, 301);
  console.log('viv state', await toCounter('a3-n2-c6-vivian-lyle'));
  const vivCur = await page.evaluate(()=>GS3D.game.G.cur && GS3D.game.G.cur.id);
  if (vivCur === 'a3-n2-c6-vivian-lyle'){ await page.evaluate(async ()=>{ const g=GS3D.game, c=g.G.cur; c.greeted=true; await g.decide('refuse'); }); }
  await page.waitForTimeout(400);
  await page.evaluate(()=>{ const g=GS3D.game; g.G.clock += 46; for(let i=0;i<30;i++) GS3D.sim(0.1); });
  console.log('viv', JSON.stringify(await st()));
  await page.evaluate(()=>{ const g=GS3D.game; for (const c of g.G.queue){ if(c.actor){ try{ g.leave(c); }catch(e){} } c.state='done'; c.resolved=true; } g.G.cur=null; g.G.clock = 476; for(let i=0;i<20;i++) GS3D.sim(0.1); });
  await page.waitForTimeout(400);
  console.log('said', await page.evaluate(()=>(window.__said||[]).map(s=>s.slice(0,60)).join(' || ')));
  await page.evaluate(()=>GS3D.skipNight());
  await page.waitForFunction(()=>document.getElementById('report-screen').classList.contains('active'), null, {timeout:90000});
  const rep = await page.evaluate(()=>{ const n=document.querySelector('#report-screen .hc-note'); return { kept:(document.getElementById('report-screen').textContent.match(/SHIFTS KEPT: \d+/)||[''])[0], note: n ? n.innerText.replace(/\n/g,' | ') : '' }; });
  console.log('report', JSON.stringify(rep));
  if (process.env.SHOTS) await page.screenshot({path: process.env.SHOTS + '/a3w-report-' + VP + '.png'});
  await page.click('#btn-next', {force:true}); await page.waitForTimeout(800);
  console.log('end', JSON.stringify(await page.evaluate(()=>({ screen: document.querySelector('.screen.active') && document.querySelector('.screen.active').id, nights: Object.keys(GS3D.ledger.d.act3.nights).join(','), sec: !!GS3D.act3.second }))));
  await page.reload(); await page.waitForTimeout(3000);
  console.log('reload', JSON.stringify(await page.evaluate(()=>{ const s=GS3D.ledger.d.act3; return { act3: !!s, ty: s && s.flags.tylerStopped, n7: !!(s && s.nights[7] && s.nights[7].done), title: document.getElementById('title').classList.contains('active') }; })));
  console.log('errs', errs.length, errs.slice(0,5).join(' | '), 'miss', miss.length, miss.slice(0,3).join(' | ')); await b.close(); })();
