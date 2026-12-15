// helpers for the weekend
async function toWeekend(page, minute){
  await page.evaluate(async (minute)=>{ const W = GS3D.weekend; GS3D.game.G.queue.forEach(c=>{if(c.state==='pending')c.state='done'}); GS3D.actors.list.slice().forEach(a=>GS3D.actors.remove(a));
    await W.begin({fresh:true}); if(minute!=null){ W.minute = minute; W.applyLook(); } }, minute);
  await page.waitForFunction(()=>GS3D.weekend.active && GS3D.weekend.zone);
}
async function enter(page, zone, opt){ await page.evaluate(async ([z,o])=>{ await GS3D.weekend.enter(z, Object.assign({instant:true}, o||{})); }, [zone, opt||{}]); }
async function wsim(page, sec){ await page.evaluate((sec)=>{ for(let t=0;t<sec;t+=0.1){ GS3D.sim(0.1); GS3D.weekend.update(0.1); GS3D.weekend.late(0.1); } }, sec); }
async function wwalk(page, pts, maxSec=60){
  return page.evaluate(([pts,maxSec])=>{ const P=GS3D.player, W=GS3D.weekend; const out=[]; let i=0, t=0; P.enabled = true; const z0 = W.zone;
    while(i<pts.length && t<maxSec){ const [tx,tz]=pts[i]; const dx=tx-P.pos.x, dz=tz-P.pos.z; const d=Math.hypot(dx,dz);
      if(d<0.25){ out.push([+P.pos.x.toFixed(2),+P.pos.z.toFixed(2)]); i++; continue; }
      if(W.zone!==z0 || W._entering) break;
      P.yaw = Math.atan2(-dx,-dz); P.keys = {KeyW:true}; GS3D.sim(0.1); W.update(0.1); W.late(0.1); t+=0.1; }
    P.keys = {}; return {reached:i, of:pts.length, at:[+P.pos.x.toFixed(2),+P.pos.z.toFixed(2)], t:+t.toFixed(1), zone:W.zone, entering:!!W._entering}; }, [pts,maxSec]);
}
module.exports = { toWeekend, enter, wsim, wwalk };
