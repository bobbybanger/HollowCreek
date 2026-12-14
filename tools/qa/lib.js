const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8801/index.html';
async function launch(){ return chromium.launch({executablePath:process.env.CHROME || '/usr/bin/google-chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio','--autoplay-policy=no-user-gesture-required']}); }
const VP = { desk:{viewport:{width:1280,height:800}}, phone:{viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true}, land:{viewport:{width:844,height:390},deviceScaleFactor:1,hasTouch:true,isMobile:true} };
async function open(browser, vp='desk', q='?test&q=low', clear=true){
  const ctx = await browser.newContext(VP[vp]); const page = await ctx.newPage(); page.setDefaultTimeout(240000);
  const errs = [], miss = [];
  page.on('pageerror', e=>errs.push('PAGE '+e.message));
  page.on('console', m=>{ if(m.type()==='error') errs.push('CON '+m.text().slice(0,200)); });
  page.on('response', r=>{ if(r.status()>=400) miss.push(r.status()+' '+r.url()); });
  page.on('requestfailed', r=>{ const f = r.failure(); if(f && !/ERR_ABORTED/.test(f.errorText)) miss.push('FAIL '+r.url()+' '+f.errorText); });
  await page.goto(BASE+q); if(clear){ await page.evaluate(()=>localStorage.clear()); await page.reload(); }
  await page.waitForFunction(()=>document.getElementById('title').classList.contains('active') || /JAMMED/.test(document.getElementById('status').textContent));
  return {page, ctx, errs, miss};
}
async function clockIn(page, name='Pat'){
  await page.click('#btn-start',{force:true}); await page.waitForSelector('#ng-name'); await page.fill('#ng-name',name); await page.click('#ng-start');
  await page.waitForFunction(()=>GS3D.game.G.phase==='active');
}
// walk the player through points with the real controller (keys) + guard; returns trace
async function walk(page, pts, maxSec=40){
  return page.evaluate(([pts,maxSec])=>{ const P=GS3D.player; const out=[]; let i=0, t=0;
    P.enabled = true;
    while(i<pts.length && t<maxSec){ const [tx,tz]=pts[i]; const dx=tx-P.pos.x, dz=tz-P.pos.z; const d=Math.hypot(dx,dz);
      if(d<0.25){ out.push([+P.pos.x.toFixed(2),+P.pos.z.toFixed(2)]); i++; continue; }
      P.yaw = Math.atan2(-dx,-dz); P.keys = {KeyW:true}; GS3D.sim(0.1); t+=0.1; }
    P.keys = {}; return {reached:i, of:pts.length, at:[+P.pos.x.toFixed(2),+P.pos.z.toFixed(2)], t:+t.toFixed(1), out}; }, [pts,maxSec]);
}
module.exports = { launch, open, clockIn, walk, BASE };
