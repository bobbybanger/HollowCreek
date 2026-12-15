// screenshot bearded customers up close (CHARACTER-FIXES §1 acceptance). env VP, Q, OUT
const L = require('./lib');
const VP = process.env.VP || 'desk', OUT = process.env.OUT || '/tmp';
(async()=>{ const b = await L.launch(); const {page, errs, miss} = await L.open(b, VP, '?test&q=' + (process.env.Q || 'med')); await L.clockIn(page);
  let n = 0;
  for(let k = 0; k < 80 && n < 3; k++){
    const who = await page.evaluate(()=>{ for(let i=0;i<20;i++) GS3D.sim(0.1); const a = GS3D.actors.list.find(a=>a.acc && a.acc.children.some(c=>c.userData.beard) && !a._shot && a.root.position.lengthSq() > 0.5 && a.root.position.z < 3); if(!a) return null; a._shot = true; a.walkTo ? 0 : 0;
      const p = a.root.position, y = a.root.rotation.y; const V = p.constructor; const hp = a.head.getWorldPosition(new V());
      GS3D.eng.camOverride = { pos: new V(hp.x + Math.sin(y + 0.6)*0.8, hp.y, hp.z + Math.cos(y + 0.6)*0.8), look: hp.clone() }; GS3D.sim(0.05); return a.cust.id + ' at ' + p.toArray().map(v=>v.toFixed(1)) + ' paused ' + GS3D.game.G.paused + ' cam ' + GS3D.camera.position.toArray().map(v=>v.toFixed(1)); });
    if(who){ await page.waitForTimeout(400); await page.screenshot({ path: OUT + '/beard-' + who + '-' + VP + '.png' }); console.log('shot', who); n++; }
    else await page.evaluate(()=>{ GS3D.game.G.clock += 10; });
  }
  console.log('errs', errs.length, errs.slice(0,3).join(' | '), 'miss', miss.length); await b.close(); })();
