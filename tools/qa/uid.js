const L = require('./lib'), K = require('./wk');
const vp = process.argv[2]||'phone';
(async()=>{ const b = await L.launch(); const out = [];
  const {page, errs, miss} = await L.open(b, vp, '?test&q=low'); await L.clockIn(page);
  await K.toWeekend(page, 630); await K.enter(page, 'diner'); await K.wsim(page, 0.3);
  // test shortcut skips night 1 mid-intro, so its banner is still up; the real Saturday comes after night 5's report
  await page.evaluate(()=>{ const nb=document.getElementById('night-banner'); if(nb) nb.style.display='none'; });
  await page.evaluate(()=>{ const P=GS3D.player; P.pos.x=260-0.6; P.pos.z=3.9; if(P.body){P.body.x=P.pos.x;P.body.z=P.pos.z;} P.yaw=Math.PI; P.pitch=0; });
  await page.waitForTimeout(600);
  const W = vp==='phone'?390:vp==='land'?844:1280, H = vp==='phone'?844:vp==='land'?390:800;
  const inside = ()=>page.evaluate(([W,H])=>{ const bad=[]; const chk=(el,n)=>{ if(!el) return; const r=el.getBoundingClientRect(); const cs=getComputedStyle(el); if(el.hidden||cs.display==='none'||cs.visibility==='hidden'||r.width===0) return; if(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1) bad.push(n+' '+[r.left,r.top,r.right,r.bottom].map(Math.round).join(',')); };
      chk(document.getElementById('dialogue'),'dialogue'); document.querySelectorAll('.dlg-choice').forEach((e,i)=>{ chk(e,'choice'+i); const r=e.getBoundingClientRect(); if(r.width && r.height<43.5) bad.push('choice'+i+' h'+r.height); });
      document.querySelectorAll('#hud-layer > *, #hud-layer .hud-top > *').forEach((e,i)=>chk(e,'hud:'+(e.id||e.className||i)));
      chk(document.getElementById('toast'),'toast'); chk(document.getElementById('prompt'),'prompt'); return bad; }, [W,H]);
  out.push('HUD outside screen (idle): '+JSON.stringify(await inside()));
  await page.evaluate(()=>{ const t = GS3D.weekend.npcs.town(); t.sawPhoto = true; t.seen['dess:d1'] = true; }); page.evaluate(()=>{ window.__talkDone=false; GS3D.weekend.npcs.talk('dess').then(()=>window.__talkDone=true); });
  let shot=false;
  for (let i=0;i<40;i++){
    await page.waitForTimeout(500);
    const st = await page.evaluate(()=>({done:window.__talkDone, choices:!document.getElementById('dlg-choices').hidden, n:document.querySelectorAll('.dlg-choice').length, waiting:GS3D.game.dlg && GS3D.game.dlg.waiting, typing:GS3D.game.dlg && GS3D.game.dlg.typing}));
    if (st.done) break;
    if (st.choices){ if(!shot){ shot=true; out.push('choices shown: '+st.n+', outside: '+JSON.stringify(await inside())); await page.screenshot({path:'uid-'+vp+'-choice.png'}); }
      await page.locator('.dlg-choice').first().tap ? await page.locator('.dlg-choice').first().click() : null; continue; }
    if (st.waiting){ out.push('line outside: '+JSON.stringify(await inside())); await page.locator('#dialogue').click({force:true}); continue; }
    if (st.typing) await page.locator('#dialogue').click({force:true});
  }
  out.push('talk finished: '+await page.evaluate(()=>window.__talkDone+' askedPhoto='+GS3D.weekend.npcs.town().askedPhoto+' control='+GS3D.eng.controlOn));
  await page.screenshot({path:'uid-'+vp+'-after.png'});
  // envelope sheet fits
  // eat at the stool: order choice on screen
  page.evaluate(()=>{ window.__eatDone=false; GS3D.weekend.dinerEat('stool').then(()=>window.__eatDone=true); });
  let eshot=false;
  for (let i=0;i<40;i++){ await page.waitForTimeout(400);
    const st = await page.evaluate(()=>({done:window.__eatDone, choices:!document.getElementById('dlg-choices').hidden, waiting:GS3D.game.dlg && GS3D.game.dlg.waiting, typing:GS3D.game.dlg && GS3D.game.dlg.typing}));
    if (st.done) break;
    if (st.choices){ if(!eshot){ eshot=true; out.push('order choice outside: '+JSON.stringify(await inside())); await page.screenshot({path:'uid-'+vp+'-order.png'}); } await page.locator('.dlg-choice').nth(1).click(); continue; }
    if (st.waiting || st.typing) await page.locator('#dialogue').click({force:true});
  }
  out.push('ate: '+await page.evaluate(()=>window.__eatDone+' fed='+GS3D.weekend.w().fed+' control='+GS3D.eng.controlOn+' ticket='+GS3D.weekend.diner.ticket.visible));
  await page.evaluate(()=>{ GS3D.weekend.readNote(8); }); await page.waitForTimeout(400);
  out.push('sheet: '+await page.evaluate(([W,H])=>{ const s=document.getElementById('sheet'); const r=s.querySelector('*')?s.firstElementChild.getBoundingClientRect():s.getBoundingClientRect(); return (s.hidden?'hidden':'shown')+' '+[r.left,r.top,r.right,r.bottom].map(Math.round).join(',')+' in='+(r.left>=-1&&r.right<=W+1&&r.top>=-1&&r.bottom<=H+1); }, [W,H]));
  await page.screenshot({path:'uid-'+vp+'-sheet.png'});
  console.log(out.join('\n')); console.log('errs', errs.length, JSON.stringify(errs.slice(0,6)), 'miss', JSON.stringify(miss.slice(0,6)));
  // trailer: no HUD
  const t = await L.open(b, vp, '?test&q=low&trailer'); await t.page.evaluate(()=>document.getElementById('btn-start').click()); await t.page.waitForSelector('#ng-name', {state:'attached'}); await t.page.evaluate(()=>{ document.getElementById('ng-name').value='Pat'; document.getElementById('ng-start').click(); }); await t.page.waitForFunction(()=>GS3D.game.G.phase==='active'); await K.toWeekend(t.page, 630); await K.enter(t.page, 'diner'); await t.page.waitForTimeout(800);
  console.log('trailer HUD visible elems:', await t.page.evaluate(()=>[...document.querySelectorAll('#hud-layer, #dialogue, .dlg-choices, #toast, #touch-ui, #belt, #perf-hud')].filter(e=>{ const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); return !e.hidden && cs.display!=='none' && cs.visibility!=='hidden' && +cs.opacity>0 && r.width>0; }).map(e=>e.id||e.className)));
  await t.page.screenshot({path:'uid-'+vp+'-trailer.png'});
  console.log('trailer errs', t.errs.length, JSON.stringify(t.errs.slice(0,4)), 'miss', JSON.stringify(t.miss.slice(0,4)));
  await b.close(); })();
