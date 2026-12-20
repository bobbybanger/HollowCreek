// Seeded per-run creature plan + fairness rules (CREATURES.md §4). Pure module: no DOM, no three.js (tools/qa/creatures.js imports it in node).
export function hash(s){ let h = 2166136261 >>> 0; s = String(s); for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
export function rng(seed){ let a = seed >>> 0; return ()=>{ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// existing Act I tell types -> channels (data/customers3d.json)
const CH = { camera:'camera', reflection:'reflection', observe:'behavior', talk:'talk', footprint:'behavior', shadow:'behavior', proximity:'behavior', purchase:'logs', 'delayed-bathroom':'behavior' };
export const channelOf = (t)=> CH[t.type] || t.channel || 'behavior';
function weightedPick(r, pool, n){ const left = pool.slice(), out = []; while(out.length < n && left.length){ const tot = left.reduce((s, p)=>s + (p.w || 1), 0); let x = r() * tot, i = 0; for(; i < left.length; i++){ x -= (left[i].w || 1); if(x <= 0) break; } out.push(left.splice(Math.min(i, left.length - 1), 1)[0]); } return out; }
// Plan one creature instance. existing = the customer's authored tells (canon stays; the plan adds to it).
export function planInstance(type, seed, slot, existing = [], history = []){
  for(let attempt = 0; attempt < 8; attempt++){
    const r = rng(hash(seed + '|' + slot + '|' + type.id + '|' + attempt));
    const [lo, hi] = type.poolDraw || [2, 2]; const n = lo + Math.floor(r() * (hi - lo + 1));
    let drawn = weightedPick(r, type.pool || [], n);
    // rule 1: at least one hard tell. If the signature isn't hard and no drawn pool tell is, swap one in (batch 2 types).
    const hardIds = new Set((type.pool || []).filter(p=>p.strength === 'hard').map(p=>p.tell));
    const needHard = ()=> type.signature.strength !== 'hard' && hardIds.size && !drawn.some(p=>hardIds.has(p.tell));
    if(needHard()){ const hp = (type.pool || []).filter(p=>hardIds.has(p.tell)); drawn = drawn.slice(0, Math.max(0, drawn.length - 1)).concat([hp[Math.floor(r() * hp.length)]]); }
    // rule 1: tells across at least 2 channels (signature + drawn). Swap the last drawn tell for one from another channel if needed.
    { const chans = new Set([type.signature.channel, ...drawn.map(p=>p.channel)]);
      if(chans.size < 2){ const alt = (type.pool || []).filter(p=>p.channel !== type.signature.channel && !drawn.includes(p)); if(alt.length && drawn.length){ // never swap out the only hard tell (that was dropping Mockingbird's repeatsEarlier)
        const hardCount = drawn.filter(p=>hardIds.has(p.tell)).length; let idx = drawn.length - 1;
        if(type.signature.strength !== 'hard' && hardIds.has(drawn[idx].tell) && hardCount === 1){ const j = drawn.findIndex(p=>!hardIds.has(p.tell)); if(j >= 0) idx = j; }
        drawn = drawn.filter((_, i)=> i !== idx).concat([alt[Math.floor(r() * alt.length)]]);
        if(needHard()){ const hp = (type.pool || []).filter(p=>hardIds.has(p.tell) && !drawn.includes(p)); const k = drawn.findIndex(p=>p.channel === type.signature.channel && !hardIds.has(p.tell)); if(hp.length && k >= 0) drawn = drawn.map((p, i)=> i === k ? hp[Math.floor(r() * hp.length)] : p); } } } }
    const pool = drawn.map(p=>p.tell);
    const plan = { slot, type: type.id, tells: [type.signature.tell, ...pool], wording: r() < 0.5 ? 'subtle' : 'obvious' };
    const overlap = history.length ? Math.max(...history.map(h=>{ const hs = new Set(h[slot] || []); return plan.tells.filter(t=>hs.has(t)).length / plan.tells.length; })) : 0;
    if(overlap <= 0.4 || attempt === 7) return Object.assign(plan, { attempt });
  }
}
// Fairness (§4.3 rules 1, 3, 4, 6). tellsDb = data/tells.json. Returns a list of violations (empty = fair).
export function checkInstance(type, plan, existing, tellsDb){
  const v = []; const chans = new Set(existing.filter(t=>!t.redHerring).map(channelOf)); let hard = 0, real = existing.filter(t=>!t.redHerring).length;
  for(const id of plan.tells){ const t = tellsDb.tells[id]; if(!t){ v.push('unknown tell ' + id); continue; } chans.add(t.channel); real++; if(t.strength === 'hard') hard++; }
  if(real < 3) v.push('fewer than 3 real tells'); if(chans.size < 2) v.push('fewer than 2 channels'); if(!hard) v.push('no hard tell');
  if(plan.tells[0] !== type.signature.tell) v.push('signature removed');
  return v;
}
// False positives on innocents: at most one, never hard, from the shared list (rule 3).
export function planInnocent(seed, slot, sharedIds, rate = 0.25){ const r = rng(hash(seed + '|fp|' + slot)); return r() < rate ? sharedIds[Math.floor(r() * sharedIds.length)] : null; }
export function planNight(types, tellsDb, seed, slots, history = []){
  const out = { seed, creatures: [], innocent: {} }; const seen = new Set();
  for(const s of slots){
    if(s.type){ const T = types.find(t=>t.id === s.type); if(!T) continue; let p = planInstance(T, seed, s.id, s.tells || [], history);
      let k = 0; while(seen.has(p.tells.slice().sort().join()) && k++ < 4) p = planInstance(T, seed + '#' + k, s.id, s.tells || [], history); // rule 4
      seen.add(p.tells.slice().sort().join()); p.violations = checkInstance(T, p, s.tells || [], tellsDb); out.creatures.push(p); }
    else if(!s.isMonster && !(s.tells || []).some(t=>t.redHerring)){ const fp = planInnocent(seed, s.id, Object.keys(tellsDb.shared)); if(fp) out.innocent[s.id] = fp; }
  }
  return out;
}
