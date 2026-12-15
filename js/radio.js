// HOLLOW CREEK: the counter radio. Original, procedural 2005-style beds for the three fictional stations (WHCR 101.3, WGHC 1170, WSOL 96.9).
// Since the score update each station plays its own ElevenLabs instrumental (assets/audio/music/hc-radio-*.mp3, lazy-loaded) through this same radio chain;
// the procedural sequencer below is kept as the fallback if a file fails to load.
// No real songs, melodies, lyrics or samples: every "track" is a seeded chord/pattern table that is played by a tiny WebAudio step sequencer
// (808 kick/sub, clap/snare, shuffled hats, Rhodes, organ + claps, choir "ahh" pad, bass) through a band-limited AM radio chain.
import { Audio as AU } from './audio.js';
import { Music } from './music.js';

export const STATIONS = [
  { id:'WHCR', dial:'FM 101.3', tag:'The Creek', style:'rnb', bpm:[84, 96], titles:[
    ['Porch Light Love', "Ky'Mari"], ['Sweet Tea & You', 'Tamia Rae'], ['Windows Down, Radio Up', 'Lil Dre & Co'], ['Slide Over Slowly', 'Vaughn'], ['Cadillac Sunday', 'Big Moe Tolliver'],
    ['Twenty-Two Inches', 'Spinz Jr.'], ['Stay Till the Fog Lifts', 'Marcus Dupree'], ['Pay Me in Peaches', 'Southern Hush'], ['Crunk Cornbread', 'Dirty Dozen Dre'], ['Back Road Bounce', 'T-Tone']] },
  { id:'WGHC', dial:'AM 1170', tag:'Gospel 1170', style:'gospel', bpm:[72, 88], titles:[
    ['Cool Water', 'The Hargrove Singers'], ['Let the Light Stay On', 'Mt. Zion Mass Choir'], ['Bring It to the Altar', 'Sister Bell & Co'], ['Hold On to the Rail', 'The Gospel Five'], ["Mama's Plate", 'Ms. Pearl'], ['Choir Practice Love', 'Danielle Ashe']] },
  { id:'WSOL', dial:'FM 96.9', tag:'Old School 96.9', style:'soul', bpm:[66, 78], titles:[
    ['Blue Door Blues', "Lightnin' Pete Calloway"], ["Ain't No Hurry Now", 'Cleo Banks'], ['Third Shift Soul', "Mr. Cleo's pick"], ['Count the Stars Twice', 'Aisha Monroe'], ['Slide Over Slowly (slow jam)', 'Vaughn']] }
];
const hash = (s) => { let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = (seed) => () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
// progressions as semitone offsets of the chord root + chord quality (7 = minor 7th, M = major 7th, d = dominant 7th)
const PROGS = {
  rnb:    [[[0,'7'],[5,'M'],[3,'M'],[7,'d']], [[9,'7'],[5,'M'],[0,'M'],[7,'d']], [[0,'7'],[3,'M'],[8,'M'],[7,'d']]],
  gospel: [[[0,'M'],[5,'M'],[0,'M'],[7,'d']], [[0,'M'],[9,'7'],[2,'7'],[7,'d']], [[5,'M'],[0,'M'],[5,'M'],[7,'d']]],
  soul:   [[[0,'d'],[5,'d'],[0,'d'],[7,'d']], [[0,'7'],[10,'M'],[8,'M'],[7,'d']], [[0,'M'],[9,'7'],[5,'M'],[7,'d']]]
};
const QUAL = { '7':[0,3,7,10], 'M':[0,4,7,11], 'd':[0,4,7,10] };

export const Radio = {
  on:false, idx:0, vol:0.5, ducked:false, timer:null, step:0, nextT:0, song:null, songAt:0, glitchUntil:0, glitchMode:null, bleed:null,
  init(){
    if(this.ready || !AU.started) return !!this.ready; const ctx = AU.ctx; this.ready = true;
    // radio chain: band-limit, soft clip, AM hiss, positional at the counter set
    this.bus = ctx.createGain(); this.bus.gain.value = 1;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 260; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600; lp.Q.value = 0.6;
    const sh = ctx.createWaveShaper(); const c = new Float32Array(257); for(let i = 0; i < 257; i++){ const x = i / 128 - 1; c[i] = Math.tanh(x * 2.2) / Math.tanh(2.2); } sh.curve = c;
    this.out = ctx.createGain(); this.out.gain.value = 0;
    this.bus.connect(hp); hp.connect(lp); lp.connect(sh); sh.connect(this.out);
    const hissSrc = ctx.createBufferSource(); hissSrc.buffer = AU.nb; hissSrc.loop = true; const hf = ctx.createBiquadFilter(); hf.type = 'highpass'; hf.frequency.value = 3000; this.hiss = ctx.createGain(); this.hiss.gain.value = 0;
    hissSrc.connect(hf); hf.connect(this.hiss); this.hiss.connect(this.out); hissSrc.start();
    this.pan = AU.panner(-5.65, 1.1, -1.05, 1.2, 14); this.out.connect(this.pan);
    return true;
  },
  levelNow(){ return (this.on ? this.vol * (this.ducked ? 0.35 : 1) : 0); },
  // move the set (the station counter by default; a porch, a diner back bar, a car dash in Act II)
  place(x, y, z){ if(!this.ready || !this.pan) return; const k = x + ',' + y + ',' + z; if(this._at === k) return; this._at = k;
    const p = this.pan, t = AU.ctx.currentTime; if(p.positionX){ p.positionX.setValueAtTime(x, t); p.positionY.setValueAtTime(y, t); p.positionZ.setValueAtTime(z, t); } else p.setPosition(x, y, z); },
  apply(){ if(!this.ready) return; const t = AU.ctx.currentTime; this.out.gain.setTargetAtTime(this.levelNow(), t, 0.15); this.hiss.gain.setTargetAtTime(this.on ? 0.022 + (this.glitchUntil > t ? 0.05 : 0) : 0, t, 0.1); },
  start(idx){ if(!AU.started) return false; if(!this.init()) return false; if(idx !== undefined) this.idx = idx; this.on = true; this.newSong(); this.apply(); this.loadFile();
    if(!this.timer){ this.nextT = AU.ctx.currentTime + 0.1; this.timer = setInterval(() => this.pump(), 30); } return true; },
  stop(){ this.on = false; this.apply(); this.stopFile(); if(this.timer){ clearInterval(this.timer); this.timer = null; } },
  // ---- file playback (the score's three radio tracks) ----
  loadFile(){
    const id = this.station().id; this.stopFile(); this.fileState = 'loading'; this.fileFor = id;
    // the dark Hollow Creek theme sometimes bleeds in on WGHC or WSOL (about 1 tune in 4); the title and the unlisted-artist line mark it as no real station's song
    const theme = (id === 'WGHC' || id === 'WSOL') && Math.random() < 0.25; this.themeOn = theme; const key = theme ? 'radio_theme' : 'radio_' + id;
    if(theme && this.song){ this.song = Object.assign({}, this.song, { title:'Hollow Creek', artist:'no station ID' }); }
    Music.load(key).then(buf => {
      if(!this.on || this.station().id !== id || this.fileFor !== id) return;
      if(!buf){ this.fileState = 'fail'; this.nextT = AU.ctx.currentTime + 0.05; return; }
      const ctx = AU.ctx, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.loop = true; g.gain.value = 0.0001; g.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 0.5);
      s.connect(g); g.connect(this.bus); s.start(0, Math.random() * buf.duration); this.fileSrc = { s, g }; this.fileState = 'ok';
    });
  },
  stopFile(){ if(this.themeOn){ this.themeOn = false; try{ delete Music.bufs.radio_theme; }catch(e){} } const f = this.fileSrc; this.fileSrc = null; this.fileState = null; this.fileFor = null; if(!f) return; try{ const t = AU.ctx.currentTime; f.g.gain.cancelScheduledValues(t); f.g.gain.setValueAtTime(f.g.gain.value, t); f.g.gain.linearRampToValueAtTime(0.0001, t + 0.15); f.s.stop(t + 0.2); f.s.onended = () => { try{ f.g.disconnect(); }catch(e){} }; }catch(e){} },
  duck(d){ if(this.ducked !== d){ this.ducked = d; this.apply(); } },
  mute(m){ this._muted = m; if(this.ready) this.out.gain.setTargetAtTime(m ? 0 : this.levelNow(), AU.ctx.currentTime, 0.1); },
  station(){ return STATIONS[this.idx]; },
  // tap the dial: next station, or off after the last one. Returns a short "now playing" line.
  next(){
    if(!AU.started) return null; const ctx = AU.ctx;
    if(this.on && this.idx === STATIONS.length - 1){ this.stop(); AU.noise(0.25, 0.1, 1800, [-5.65, 1.1, -1.05, 1, 12]); return 'RADIO OFF'; }
    const i = this.on ? this.idx + 1 : this.idx; AU.noise(0.35, 0.16, 2200, [-5.65, 1.1, -1.05, 1, 12]); this.start(i); return this.nowPlaying();
  },
  nowPlaying(){ const s = this.station(), t = this.song; return t ? `${s.id} ${s.dial}: "${t.title}" (${t.artist})` : `${s.id} ${s.dial}`; },
  newSong(){
    const s = this.station(), r = rng(hash(s.id + (this.songCount = (this.songCount || 0) + 1)) ^ (Date.now() & 0xffff)), pick = (a) => a[Math.floor(r() * a.length)];
    const [title, artist] = pick(s.titles), h = rng(hash(title));                 // the arrangement belongs to the title, so a song is the same song every time it plays
    const prog = PROGS[s.style][Math.floor(h() * PROGS[s.style].length)], key = 38 + Math.floor(h() * 7), bpm = s.bpm[0] + Math.floor(h() * (s.bpm[1] - s.bpm[0]));
    this.song = { title, artist, prog, key, bpm, style:s.style, swing: s.style === 'soul' ? 0.62 : s.style === 'rnb' ? 0.56 : 0.5, v: Math.floor(h() * 3), len: 64 }; this.step = 0;
  },
  pump(){
    if(!this.on || !AU.started || AU.ctx.state !== 'running'){ if(AU.started) this.nextT = Math.max(this.nextT, AU.ctx.currentTime); return; }
    const ctx = AU.ctx, S = this.song; if(!S) return;
    if(this.fileState === 'loading' || this.fileState === 'ok'){ this.nextT = ctx.currentTime + 0.1; return; } // a file is playing (or about to): the sequencer stays quiet
    while(this.nextT < ctx.currentTime + 0.14){
      const spb = 60 / S.bpm / 4; const sw = (this.step % 2) ? (S.swing - 0.5) * 2 * spb : 0;
      const g = ctx.currentTime < this.glitchUntil && this.glitchMode === 'stutter';
      this.playStep(S, g ? (this.step - (this.step % 4)) : this.step, this.nextT + sw);
      this.step++; if(this.step >= S.len * 4){ this.newSong(); } this.nextT += spb;
    }
  },
  // ---- instruments ----
  env(g, t, a, d, peak){ g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); },
  osc(type, f, t, dur, peak, a = 0.005, dest = this.bus, detune = 0){ const ctx = AU.ctx, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if(detune) o.detune.value = detune; o.connect(g); g.connect(dest); this.env(g, t, a, dur, peak); o.start(t); o.stop(t + a + dur + 0.05); return o; },
  noiseHit(t, dur, peak, freq, q = 1, type = 'bandpass'){ const ctx = AU.ctx, s = ctx.createBufferSource(); s.buffer = AU.nb; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ctx.createGain(); s.connect(f); f.connect(g); g.connect(this.bus); this.env(g, t, 0.002, dur, peak); s.start(t, Math.random()); s.stop(t + dur + 0.05); },
  kick(t, p = 0.9){ const ctx = AU.ctx, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14); o.connect(g); g.connect(this.bus); this.env(g, t, 0.003, 0.42, p); o.start(t); o.stop(t + 0.5); },
  clap(t, p = 0.5){ for(let i = 0; i < 3; i++) this.noiseHit(t + i * 0.011, 0.07, p * (i === 2 ? 1 : 0.6), 1500, 1.2); },
  snare(t, p = 0.4){ this.noiseHit(t, 0.14, p, 2200, 0.8); this.osc('triangle', 190, t, 0.07, p * 0.5); },
  hat(t, p = 0.12, open){ this.noiseHit(t, open ? 0.16 : 0.03, p, 7500, 0.7, 'highpass'); },
  bass(t, m, dur, p = 0.5, type = 'sine'){ this.osc(type, mtof(m), t, dur, p, 0.01); },
  rhodes(t, ms, dur, p = 0.11){ ms.forEach((m, i) => { const f = mtof(m); this.osc('sine', f, t + i * 0.012, dur, p, 0.006); this.osc('sine', f * 2, t + i * 0.012, dur * 0.4, p * 0.35, 0.003); this.osc('triangle', f * 4.02, t, dur * 0.12, p * 0.12, 0.002); }); },
  organ(t, ms, dur, p = 0.07){ ms.forEach(m => { const f = mtof(m); [1, 2, 3, 4].forEach((h, i) => this.osc('sine', f * h, t, dur, p * [1, 0.7, 0.4, 0.25][i], 0.03)); }); },
  choir(t, ms, dur, p = 0.05){ const ctx = AU.ctx; ms.forEach(m => { [-7, 0, 6].forEach(dt => { const o = ctx.createOscillator(), g = ctx.createGain(), f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = dt;
    f1.type = 'bandpass'; f1.frequency.value = 760; f1.Q.value = 3; f2.type = 'bandpass'; f2.frequency.value = 1180; f2.Q.value = 4; const mix = ctx.createGain(); mix.gain.value = 1; o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(this.bus);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(p * 0.5, t + 0.35); g.gain.setValueAtTime(p * 0.5, t + dur * 0.8); g.gain.linearRampToValueAtTime(0.0001, t + dur); o.start(t); o.stop(t + dur + 0.05); }); }); },
  voicing(S, bar){ const [root, q] = S.prog[bar % 4], r = S.key + root; return { root: r, notes: QUAL[q].map(x => r + 12 + x) }; },
  playStep(S, step, t){
    const st = step % 16, bar = Math.floor(step / 16), ch = this.voicing(S, bar), beat = st % 4 === 0, ctx = AU.ctx;
    if(S.style === 'rnb'){
      if(st === 0 || st === 10 || (S.v === 1 && st === 7) || (S.v === 2 && st === 6 && bar % 2)) this.kick(t, 0.95);
      if(st === 4 || st === 12){ this.clap(t, 0.5); if(S.v === 0) this.snare(t, 0.2); }
      if(st % 2 === 0 || (S.v === 2 && st % 4 === 3)) this.hat(t, st % 4 === 2 ? 0.14 : 0.08, st === 14);
      if(st === 0) this.rhodes(t, ch.notes, 1.8); if(st === 8 && S.v) this.rhodes(t, ch.notes.slice(1), 1.2, 0.08);
      if(st === 0 || st === 3 || st === 10) this.bass(t, ch.root - 12 + (st === 3 ? 12 : 0), 0.4, 0.55, 'sine');
    } else if(S.style === 'gospel'){
      if(st === 0 || st === 8) this.kick(t, 0.5);
      if(st === 4 || st === 12){ this.clap(t, 0.55); this.clap(t + 0.02, 0.3); }
      if(st === 0){ this.organ(t, ch.notes, 60 / S.bpm * 3.8, 0.075); this.choir(t, [ch.notes[0], ch.notes[2]], 60 / S.bpm * 3.9, 0.05); }
      if(st === 0 || st === 8) this.bass(t, ch.root - 12, 0.5, 0.45, 'triangle'); if(st === 12 && bar % 4 === 3) this.bass(t, ch.root - 7, 0.4, 0.4, 'triangle');
      if(st % 4 === 2) this.hat(t, 0.05);
    } else {
      if(st === 0 || st === 10) this.kick(t, 0.55); if(st === 8) this.snare(t, 0.22); if(st === 4 || st === 12) this.noiseHit(t, 0.1, 0.1, 2800, 0.6);
      if(st % 4 === 0 || st % 8 === 6) this.hat(t, 0.06, false);
      if(st === 0 || st === 6 || st === 10) this.rhodes(t, ch.notes, 1.1, 0.1);
      if(st % 4 === 0) this.bass(t, ch.root - 12 + [0, 4, 7, 10][(st / 4) | 0] * (bar % 2 ? 1 : 0), 0.45, 0.5, 'sine');
      if(st === 0 && bar % 4 === 2) this.osc('sawtooth', mtof(ch.notes[1] + 12), t, 0.9, 0.025, 0.05);
    }
  },
  // ---- the Hollow leaking into the signal (SPEC 6: bleed / repeat / dead air) ----
  glitch(kind = 'bleed', secs = 3.0){
    if(!this.ready || !this.on) return; const ctx = AU.ctx, t = ctx.currentTime; this.glitchMode = kind; this.glitchUntil = t + secs; this.apply();
    if(this.fileSrc && this.fileSrc.s.detune){ const d = this.fileSrc.s.detune; d.cancelScheduledValues(t); d.setValueAtTime(0, t); d.linearRampToValueAtTime(kind === 'stutter' ? -700 : -350, t + secs * 0.35); d.linearRampToValueAtTime(0, t + secs); } // the signal sags like a dragging tape
    if(kind === 'dead'){ this.out.gain.setTargetAtTime(0, t, 0.03); this.hiss.gain.setTargetAtTime(0.09, t, 0.05); setTimeout(() => this.apply(), secs * 1000); }
    else if(kind === 'bleed'){ AU.noise(secs, 0.1, 1900, [-5.65, 1.1, -1.05, 1, 12]); AU.tone(mtof(this.song ? this.song.key + 19 : 60), secs, 'sine', 0.025, 0.2, [-5.65, 1.1, -1.05, 1, 12]); }
    setTimeout(() => this.apply(), secs * 1000 + 50);
  }
};
