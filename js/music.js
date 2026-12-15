// HOLLOW CREEK: the score. Nine ElevenLabs Music tracks (instrumental, loop-crossfaded, see docs/handoff/MUSIC.md) driven by one small director.
// Scene cues crossfade; a tension layer rides on top when a creature has been noticed, sanity is low or a chase is on; everything ducks under
// dialogue and under creature reveals. Tracks are lazy-loaded (decoded on first use, freed when a cue ends) so phone load time and memory stay flat.
// The three radio stations use the same loader (js/radio.js) and keep their AM radio filter. If a file fails to load the game stays silent (or the old procedural radio plays).
import { Audio as AU } from './audio.js';
const BASE = 'assets/audio/music/';
export const TRACKS = {
  title:(typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches) ? 'hc-theme-dark-radio.mp3' : 'hc-theme-dark.mp3', radio_theme:'hc-theme-dark-radio.mp3',  // the dark theme: stereo on desktop, mono on phones (decoded size)
  night:'hc-night-counter.mp3', tense:'hc-night-tense.mp3', town:'hc-town-day.mp3', records:'hc-records.mp3', ending:'hc-ending.mp3',
  radio_WHCR:'hc-radio-whcr.mp3', radio_WGHC:'hc-radio-wghc.mp3', radio_WSOL:'hc-radio-wsol.mp3'
};
// per-cue loudness trim on top of the file's own LUFS target (night beds sit under dialogue; the town bed is the liveliest)
const CUE = { title:{ g:0.9, loop:true }, night:{ g:0.85, loop:true }, town:{ g:0.8, loop:true }, records:{ g:0.85, loop:true }, ending:{ g:0.9, loop:false } };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export const Music = {
  game:null, eng:null, vol:0.5, bufs:{}, pending:{}, main:null, tense:null, want:null, wantId:null, _duckUntil:0, _duckLvl:1, tenseLvl:0, timer:null, disabled:false, last:{},
  init(game, eng){ this.game = game; this.eng = eng; this.disabled = document.body.classList.contains('cinematic');
    if(this.timer) return; this.timer = setInterval(() => { try{ this.tick(); }catch(e){ if(!this._w){ this._w = 1; console.warn('music', e && e.message); } } }, 250); },
  ready(){ return !!(AU.started && AU.ctx && AU.master); },
  graph(){ if(this.out) return true; if(!this.ready()) return false; const ctx = AU.ctx;
    this.duck_ = ctx.createGain(); this.duck_.gain.value = 1; this.out = ctx.createGain(); this.out.gain.value = this.vol; this.duck_.connect(this.out); this.out.connect(AU.master); return true; },
  // lazy load + decode (cached; resolves null on any failure so callers can fall back)
  load(id){
    if(this.bufs[id]) return Promise.resolve(this.bufs[id]); if(this.pending[id]) return this.pending[id]; if(!AU.ctx || !TRACKS[id]) return Promise.resolve(null);
    const p = fetch(BASE + TRACKS[id]).then(r => { if(!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(ab => new Promise((res, rej) => { const q = AU.ctx.decodeAudioData(ab, res, rej); if(q && q.catch) q.catch(rej); }))
      .then(b => { this.bufs[id] = b; delete this.pending[id]; return b; }).catch(e => { delete this.pending[id]; this.failed = this.failed || {}; this.failed[id] = 1; console.warn('music load', id, e && e.message); return null; });
    return (this.pending[id] = p);
  },
  free(id){ if(!id.startsWith('radio_') && this.bufs[id] && !(this.main && this.main.id === id) && !(this.tense && this.tense.id === id)) delete this.bufs[id]; },
  mk(id, loop, gain, fade){ const ctx = AU.ctx, b = this.bufs[id]; if(!b) return null; const s = ctx.createBufferSource(); s.buffer = b; s.loop = loop; const g = ctx.createGain(); const t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + fade); s.connect(g); g.connect(this.duck_); s.start(t); return { id, s, g, gain }; },
  kill(L, fade){ if(!L) return; const ctx = AU.ctx, t = ctx.currentTime; try{ L.g.gain.cancelScheduledValues(t); L.g.gain.setValueAtTime(Math.max(L.g.gain.value, 0.0001), t); L.g.gain.linearRampToValueAtTime(0.0001, t + fade); L.s.stop(t + fade + 0.1); }catch(e){}
    L.s.onended = () => { try{ L.g.disconnect(); }catch(e){} this.free(L.id); }; },
  // crossfade to a cue (null = fade to silence)
  play(id, fade = 3){
    if(id === this.wantId) return; this.wantId = id;
    if(!id){ this.kill(this.main, fade); this.main = null; return; }
    this.load(id).then(b => { if(!b || this.wantId !== id || !this.graph()) return; if(this.main && this.main.id === id) return; const c = CUE[id] || { g:0.85, loop:true };
      const old = this.main; this.main = this.mk(id, c.loop, c.g, fade); this.kill(old, fade); });
  },
  // dialogue ducks softly; creature reveals duck hard (reveal.js calls eng.audio.duck(db, seconds))
  duck(db, secs = 2){ this._duckLvl = Math.pow(10, db / 20); this._duckUntil = performance.now() + secs * 1000; },
  tension(){
    const g = this.game, G = g.G || {}, eng = this.eng; let t = 0;
    if(G.sanity < 50 && G.phase !== 'idle') t = Math.max(t, (50 - G.sanity) / 50 * 0.6);
    if(document.body.classList.contains('threat')) t = Math.max(t, 0.85);
    const cr = (c) => c && c.creature ? ({ noticed:0.55, reveal:1, aftermath:0.7 })[c.creature.state] || 0 : 0;
    if(G.phase === 'active' && G.cur) t = Math.max(t, cr(G.cur));
    const am = eng && eng.creatures && eng.creatures.ambient; if(am) t = Math.max(t, cr(am));
    return clamp(t, 0, 1);
  },
  // which bed belongs to the scene
  scene(){
    const g = this.game, G = g.G || {}, ph = G.phase, W = g.weekend;
    if(ph === 'idle' || !ph) return 'title';
    if(ph === 'ending') return 'ending';
    if(ph === 'weekend' && W){
      if(W.zone === 'church') return null;                                   // the hymn and the congregation own the church
      if(W.a3day) return 'records';                                          // Act III days: grave, reverent
      return (W.minute || 0) >= 19 * 60 ? 'night' : 'town';                  // Act II: warm by day, the night bed after dark
    }
    return 'night';                                                          // shifts, intros, reports, resolving
  },
  tick(){
    if(this.disabled || !this.ready() || !this.game || !this.graph()) return; const ctx = AU.ctx, t = ctx.currentTime, G = this.game.G || {};
    if(G.paused) return;
    const sc = this.scene(); this.play(sc, sc === 'title' ? 2 : 3.5);
    // under dialogue / radio, and a hard duck during reveals
    const d = this.game.dlg, talking = !!(d && (d.timer || d.wait)) || !!(G.cur && G.cur.state === 'counter' && G.phase === 'active');
    let lvl = talking ? 0.5 : 1; if(this.radioOn()) lvl *= 0.75; if(performance.now() < this._duckUntil) lvl = Math.min(lvl, this._duckLvl);
    this.duck_.gain.setTargetAtTime(lvl, t, performance.now() < this._duckUntil ? 0.2 : talking ? 0.35 : 0.9);
    // tension layer: only on the night/town beds, never the title, records room or ending
    const tl = (sc === 'night' || sc === 'town') ? this.tension() : 0; this.tenseLvl += (tl - this.tenseLvl) * 0.35;
    if(this.tenseLvl > 0.04 && !this.tense && !this._tl){ this._tl = true; this.load('tense').then(b => { this._tl = false; if(b && this.tenseLvl > 0.02 && this.graph() && !this.tense) this.tense = this.mk('tense', true, 0.0001, 0.5); }); }
    if(this.tense){ this.tense.g.gain.setTargetAtTime(this.tenseLvl * 0.9, t, 1.2);
      if(this.tenseLvl < 0.02 && (this._quiet = (this._quiet || 0) + 1) > 80){ const L = this.tense; this.tense = null; this._quiet = 0; this.kill(L, 2); delete this.bufs.tense; } else if(this.tenseLvl >= 0.02) this._quiet = 0; }
  },
  radioOn(){ try{ return !!(window.GS3D && window.GS3D.radio && window.GS3D.radio.on); }catch(e){ return false; } },
  setVolume(v){ this.vol = v; if(this.out) this.out.gain.value = v; }
};
