// Act III M2: Tuesday daytime (Miss Dess's cake) before night 6.
const L = require('./lib');
const VP = process.env.VP || 'phone', PICK = +(process.env.PICK || 0);
(async()=>{ const b = await L.launch(); const {page, errs, miss} = await L.open(b, VP, '?test&q=low'); await L.clockIn(page);
  page.evaluate(()=>{ window.__beg = GS3D.act3.beginTest({ day: true, handoff: { debt: +3 } }); });
  await page.waitForFunction(()=>document.querySelectorAll('#sheet-body .a3-tue').length===2, null, {timeout:30000});
  const fit = await page.evaluate(()=>[...document.querySelectorAll('#sheet-body .a3-tue')].map(b=>{ const r=b.getBoundingClientRect(); return [Math.round(r.top),Math.round(r.bottom),Math.round(r.left),Math.round(r.right)]; }));
  const txt = await page.evaluate(()=>document.getElementById('sheet-body').innerText.slice(0,120));
  if (process.env.SHOTS) await page.screenshot({path: process.env.SHOTS + '/a3d-' + VP + '.png'});
  const san0 = await page.evaluate(()=>GS3D.game.G.sanity);
  await page.evaluate((i)=>document.querySelectorAll('#sheet-body .a3-tue')[i].scrollIntoView(), PICK);
  await page.click('#sheet-body .a3-tue >> nth=' + PICK, {force:true}); await page.waitForTimeout(300);
  const res = await page.evaluate(()=>document.getElementById('sheet-body').innerText.slice(0,90));
  await page.evaluate(()=>document.querySelector('#sheet-body .a3-tue-go').scrollIntoView());
  await page.click('#sheet-body .a3-tue-go', {force:true});
  await page.waitForFunction(()=>GS3D.game.G.phase==='active', null, {timeout:60000});
  console.log('day', JSON.stringify({ fit, txt, res, san0 }), JSON.stringify(await page.evaluate(()=>{ const s=GS3D.ledger.d.act3; return { tue: s.tuesday, cake: s.flags.dessCake, night: GS3D.game.G.night, date: GS3D.game.G.cfg.date, san: GS3D.game.G.sanity }; })));
  console.log('errs', errs.length, errs.slice(0,5).join(' | '), 'miss', miss.length, miss.slice(0,3).join(' | ')); await b.close(); })();
