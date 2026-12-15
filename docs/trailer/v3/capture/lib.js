// HOLLOW CREEK trailer v2: capture library. Deterministic fixed-step capture of the LIVE game (1/24 s per frame, every frame screenshotted).
// Tool only: it never changes the game. Needs playwright + google-chrome (swiftshader). See docs/trailer/v2/README.md.
const { chromium } = require(process.env.PW || '/workspace/hc-music-work/tools/qa/node_modules/playwright');
const fs = require('fs');
const BASE = process.env.BASE || 'https://grave-shift-3d.vercel.app/';
const W = +(process.env.W || 1920), H = +(process.env.H || 804), DT = 1 / 24;
const OUT = process.env.OUT || '/workspace/hc-trailer-v3/frames/';
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), ease = t => t * t * (3 - 2 * t);
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
// virtual clock: performance.now, rAF and setTimeout only advance when __hcStep(dt) is called, so the game runs exactly 1/24 s per captured frame
const INIT = '(()=>{ const pn=performance.now.bind(performance), raf=window.requestAnimationFrame.bind(window); let manual=false, fake=0; const q=[];' +
 'performance.now=()=>manual?fake:pn(); window.requestAnimationFrame=cb=>{ if(!manual) return raf(cb); q.push(cb); return q.length; };' +
 'const st=window.setTimeout.bind(window), ct=window.clearTimeout.bind(window); let vt=[], vid=1e7;' +
 'window.__hcManual=on=>{ if(on&&!manual){ fake=pn(); manual=true; } else if(!on&&manual){ manual=false; q.splice(0).forEach(f=>raf(f)); const r=vt.splice(0); r.forEach(t=>st(()=>t.fn(...t.a),Math.max(0,t.due-fake))); } };' +
 'window.setTimeout=(fn,ms,...a)=>{ if(!manual) return st(fn,ms,...a); const id=++vid; vt.push({id,due:fake+(+ms||0),fn,a}); return id; };' +
 'window.clearTimeout=id=>{ if(id>1e7){ vt=vt.filter(t=>t.id!==id); } else ct(id); };' +
 'window.__hcStep=dt=>{ fake+=dt*1000; for(let g=0;g<20;g++){ const due=vt.filter(t=>t.due<=fake); if(!due.length) break; vt=vt.filter(t=>t.due>fake); due.sort((x,y)=>x.due-y.due).forEach(t=>{ try{ typeof t.fn==="function"&&t.fn(...t.a); }catch(e){ console.error(e); } }); } q.splice(0).forEach(f=>{ try{ f(fake); }catch(e){ console.error(e); } }); };' +
 '})();';
const HIDE = 'body *{visibility:hidden!important} #gl{visibility:visible!important}';
const ev = (page, f, arg) => page.evaluate(f, arg);
async function boot(browser, opts = {}){
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await ctx.addInitScript(INIT);
  const page = await ctx.newPage(); page.setDefaultTimeout(300000);
  const errs = [];
  page.on('pageerror', e => { errs.push(e.message); log('PAGEERROR', e.message.slice(0, 200)); });
  page.on('console', m => { if(m.type() === 'error') { errs.push(m.text()); log('CONERR', m.text().slice(0, 200)); } });
  await page.goto(BASE + '?test&trailer&q=' + (process.env.Q || 'med') + '&seed=' + (opts.seed || 4242)); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.waitForFunction(() => document.getElementById('title') && document.getElementById('title').classList.contains('active'), null, { timeout: 300000, polling: 500 });
  await page.evaluate(() => document.getElementById('btn-start').click()); await page.waitForSelector('#ng-name', { state: 'attached' });
  await page.evaluate(() => { document.getElementById('ng-name').value = 'Pat'; document.getElementById('ng-name').dispatchEvent(new Event('input', { bubbles: true })); setTimeout(() => document.getElementById('ng-start').click(), 0); });
  await page.waitForFunction(() => GS3D.game.G.phase === 'active' && GS3D.monsterTypes && GS3D.monsterTypes().length >= 8, null, { timeout: 240000, polling: 300 });
  return { page, errs };
}
const hide = (page, on = true) => page.evaluate(([on, css]) => { let s = document.getElementById('hc-hide'); if(!s){ s = document.createElement('style'); s.id = 'hc-hide'; s.textContent = css; document.head.appendChild(s); } s.disabled = !on; }, [on, HIDE]);
const step = (page, n = 1) => page.evaluate(([n, dt]) => { for(let i = 0; i < n; i++) window.__hcStep(dt); }, [n, DT]);
// capture n frames. cam(t, i) -> [pos, look] | null ; each(i) async hook ; stop(i) -> bool
async function shot(page, name, n, cam, opts = {}){
  const ONLY = (process.env.ONLY || '').split(',').filter(Boolean); if(ONLY.length && !ONLY.includes(name)) return;
  const dir = OUT + name + '/'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const t0 = Date.now(); let k = 0;
  if(opts.pre){ for(let i = 0; i < 900; i++){ if(await opts.pre(i)) break; } }
  for(let i = 0; i < n; i++){
    if(cam){ const c = await cam(i / Math.max(1, n - 1), i); if(c) await page.evaluate(c => GS3D.cine.to(c[0], c[1]), c); }
    if(opts.each) await opts.each(i);
    await step(page, 1);
    if(opts.stop && await opts.stop(i)) break;
    if(i < (opts.skip || 0)) continue;
    for(let r = 0; r < 3; r++){ try{ await page.screenshot({ path: dir + String(k).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 92, timeout: 90000 }); break; }catch(e){ log('shot retry', name, i, r); } }
    k++;
  }
  log(name, k, 'frames', ((Date.now() - t0) / Math.max(1, k) | 0) + 'ms/frame');
}
const wait = async (page, n) => { for(let i = 0; i < n; i += 12) await step(page, Math.min(12, n - i)); };
const launch = () => chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
module.exports = { launch, boot, hide, step, shot, wait, ev, lerp, ease, log, INIT, W, H, DT };

