// Score suite (js/music.js): scene cues, lazy loading, tension layer, radio files, ducking. Needs the release build (assets/audio/music). 0 errors / 0 missing files.
const L = require('./lib'); const WK = require('./wk'); const VP = process.env.VP || 'phone';
(async()=>{ let fail = 0; const bad = (m)=>{ fail++; console.log('FAIL', m); };
  const b = await L.launch(); const {page, errs, miss} = await L.open(b, VP, '?test&q=low&seed=4242');
  const st = ()=>page.evaluate(()=>{ const M = GS3D.music; return { ctx: M && M.ready() ? (window.__ctxState||'ok') : 'off', want: M.wantId, main: M.main && M.main.id, tense: !!M.tense, tl: +M.tenseLvl.toFixed(2), duck: M.duck_ ? +M.duck_.gain.value.toFixed(2) : null, bufs: Object.keys(M.bufs).join(','), failed: M.failed ? Object.keys(M.failed).join(',') : '' }; });
  const until = async (fn, arg, ms=12000)=>{ try{ await page.waitForFunction(fn, arg, {timeout:ms}); return true; }catch(e){ return false; } };
  await page.waitForFunction(()=>window.GS3D && GS3D.music && GS3D.game, null, {timeout:120000});
  // title: nothing plays before the first gesture, then the title cue loads lazily
  let s = await st(); console.log('boot', JSON.stringify(s)); if(s.bufs) bad('audio decoded before any gesture: ' + s.bufs);
  await page.mouse.click(10, 10); await page.keyboard.press('Shift');
  if(!await until(()=>GS3D.music.main && GS3D.music.main.id === 'title')) bad('title cue did not start'); console.log('title', JSON.stringify(await st()));
  // clock in: night bed, radio file
  await L.clockIn(page);
  if(!await until(()=>GS3D.music.main && GS3D.music.main.id === 'night')) bad('night bed did not start'); console.log('night', JSON.stringify(await st()));
  if(!await until(()=>GS3D.radio.on && GS3D.radio.fileState === 'ok')) bad('radio file did not play: ' + await page.evaluate(()=>GS3D.radio.on + '/' + GS3D.radio.fileState));
  // the dark theme bleeding in on WGHC (forced): file plays, then is freed on stop
  await page.evaluate(()=>{ const rr = Math.random; window.__rr = rr; Math.random = ()=>0.1; GS3D.radio.start(1); Math.random = rr; });
  if(!await until(()=>GS3D.radio.themeOn && GS3D.radio.fileState === 'ok')) bad('radio theme did not play'); console.log('radio theme', await page.evaluate(()=>GS3D.radio.nowPlaying()));
  await page.evaluate(()=>{ GS3D.radio.start(0); }); await until(()=>GS3D.radio.fileState === 'ok'); if(await page.evaluate(()=>!!GS3D.music.bufs.radio_theme)) bad('radio theme buffer not freed');
  // tension: a noticed creature at the counter brings the layer in; clearing it lets it go
  await page.evaluate(()=>{ const g = GS3D.game; g.G.phase = 'active'; g.G.cur = { state:'counter', creature:{ state:'noticed' } }; });
  if(!await until(()=>GS3D.music.tense, null, 15000)) bad('tension layer did not start'); console.log('tense', JSON.stringify(await st()));
  await page.evaluate(()=>{ GS3D.game.G.cur = null; });
  // reveal duck
  await page.evaluate(()=>GS3D.eng.audio.duck(-12, 1.5)); await page.waitForTimeout(700); s = await st(); if(!(s.duck < 0.5)) bad('reveal duck did not apply: ' + s.duck);
  // Act II town by day, then after dark
  await WK.toWeekend(page, 12 * 60); await until(()=>GS3D.music.main && GS3D.music.main.id === 'town', null, 15000); s = await st(); console.log('act2 day', JSON.stringify(s)); if(s.main !== 'town') bad('town bed missing in Act II day: ' + s.main);
  // ending card
  await page.evaluate(()=>{ GS3D.game.G.phase = 'ending'; });
  if(!await until(()=>GS3D.music.main && GS3D.music.main.id === 'ending')) bad('ending cue did not play'); console.log('ending', JSON.stringify(await st()));
  s = await st(); if(s.failed) bad('failed loads: ' + s.failed);
  console.log('errs', errs.length, errs.slice(0,3).join(' | '), 'miss', miss.length, miss.slice(0,3).join(' | ')); if(errs.length || miss.length) fail++;
  await b.close(); console.log(fail ? 'music FAIL' : 'music PASS'); process.exit(fail ? 1 : 0);
})();
