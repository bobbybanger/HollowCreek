// Seeded RNG (mulberry32). One run seed -> per-night / per-system streams, so every game differs but a seed replays exactly.
export function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function hashStr(s){ let h = 2166136261 >>> 0; for(let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export class RNG {
  constructor(seed){ this.seed = seed >>> 0; this.f = mulberry32(this.seed); }
  next(){ return this.f(); }
  range(a, b){ return a + (b - a) * this.f(); }
  int(a, b){ return Math.floor(this.range(a, b + 1)); }          // inclusive
  chance(p){ return this.f() < p; }
  pick(arr){ return arr[Math.floor(this.f() * arr.length)]; }
  shuffle(arr){ for(let i = arr.length - 1; i > 0; i--){ const j = Math.floor(this.f() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
  weighted(items, w){ const tot = items.reduce((s, x) => s + w(x), 0); let r = this.f() * tot; for(const x of items){ r -= w(x); if(r <= 0) return x; } return items[items.length - 1]; }
  fork(tag){ return new RNG(hashStr(this.seed + ':' + tag)); }      // independent stream per system
}
export function newSeed(){ const p = new URLSearchParams(location.search).get('seed'); if(p) return (/^\d+$/.test(p) ? +p : hashStr(p)) >>> 0;
  try{ const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0]; }catch(e){ return (Math.random() * 2**32) >>> 0; } }
// shared runtime streams (re-seeded per night by the game); systems call R.<name>.next()
export const R = { run:new RNG(1), night:new RNG(2), traffic:new RNG(3), stock:new RNG(4), mess:new RNG(5), npc:new RNG(6), fx:new RNG(7) };
export function seedAll(seed, night){ const base = new RNG(seed); R.run = base; ['night','traffic','stock','mess','npc','fx'].forEach(k=> R[k] = base.fork(k + ':' + night)); }
