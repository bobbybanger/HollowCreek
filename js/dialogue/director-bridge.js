// GRAVE SHIFT dialogue <-> Imani's adaptive director (design/director.js, key "gs3d.director.v1").
//
// The director OWNS habit learning. Dialogue only READS it, through a "habit source":
//   1. a live director instance  (GSDirector.create())        -> snapshot().profile, dominant(), pressure()
//   2. the director's localStorage blob ("gs3d.director.v1")  -> read-only, same thresholds as director.js
//   3. a fallback learner (below) that writes the SAME habit ids into the dialogue profile,
//      so dialogue still adapts in tests / before the director is wired into game.js.
// Dialogue additionally tracks one habit the director doesn't: asksTheDate (the "date" talk prompt).

export const DIRECTOR_KEY = 'gs3d.director.v1';
// Mirrors design/director.js CFG so storage-read dominance matches the live director.
export const DIRECTOR_CFG = { threshold: 0.55, margin: 0.10, maxPressure: 0.75, mercyAfterLoss: 0.5 };

/**
 * Habit catalog (ids = design/director.js HABITS, plus dialogue-only asksTheDate).
 * witnessed: a human customer could plausibly have seen it or heard it as county gossip.
 * Humans may only mention witnessed habits. Monsters may mention any habit; naming an
 * unwitnessed one (camCheck, hideBack) is itself a "knows too much" tell.
 */
export const HABITS = {
  camCheck:     { witnessed: false, label: 'checks the office CRTs before deciding' },
  alwaysRefuse: { witnessed: true,  label: 'turns customers away (county gossip)' },
  alwaysServe:  { witnessed: true,  label: 'rings anyone up' },
  sheriffSpam:  { witnessed: true,  label: 'calls the sheriff a lot (county gossip)' },
  observeSpam:  { witnessed: true,  label: 'stares customers over' },
  talkSpam:     { witnessed: true,  label: 'questions everybody' },
  hideBack:     { witnessed: false, label: 'hides in the back room / restroom' },
  doorCamp:     { witnessed: true,  label: 'stands by the front door' },
  choreHeavy:   { witnessed: true,  label: 'always mopping or stocking' },
  leaveCounter: { witnessed: true,  label: 'leaves the register unattended' },
  asksTheDate:  { witnessed: true,  label: 'asks customers what year it is', dialogueOnly: true },
};
export const DIRECTOR_HABITS = Object.keys(HABITS).filter(h => !HABITS[h].dialogueOnly);

const clamp01 = v => Math.max(0, Math.min(1, v));
const conf = (n, k = 4) => 1 - Math.exp(-n / k);
const inc = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };

/** Dominant habit with director.js rules (>= threshold and leads runner-up by margin). */
export function dominantOf(scores) {
  const sorted = DIRECTOR_HABITS.map(h => [h, scores[h] || 0]).sort((a, b) => b[1] - a[1]);
  const [top, second = ['', 0]] = sorted;
  if (top && top[1] >= DIRECTOR_CFG.threshold && top[1] - second[1] >= DIRECTOR_CFG.margin) return { habit: top[0], strength: top[1] };
  return null;
}
export function pressureOf(scores, lastLoss = false) {
  const d = dominantOf(scores); if (!d) return 0;
  let p = clamp01((d.strength - DIRECTOR_CFG.threshold) / (1 - DIRECTOR_CFG.threshold)) * DIRECTOR_CFG.maxPressure + 0.15;
  if (lastLoss) p *= DIRECTOR_CFG.mercyAfterLoss;
  return Math.min(DIRECTOR_CFG.maxPressure, p);
}

/**
 * Build the habit source the engine reads.
 * @param {{director?:object, storage?:{getItem:Function}, profile:object}} o
 * @returns {{kind:'director'|'storage'|'fallback', scores():Object<string,number>, dominant():{habit,strength}|null, pressure():number}}
 */
export function createHabitSource({ director = null, storage = null, profile }) {
  const local = () => Object.fromEntries(Object.entries(profile.player.habits || {}).map(([k, v]) => [k, v.score || 0]));
  if (director && typeof director.snapshot === 'function') {
    return {
      kind: 'director',
      scores: () => ({ ...director.snapshot().profile, asksTheDate: local().asksTheDate || 0 }),
      dominant: () => director.dominant(),
      pressure: () => director.pressure(),
    };
  }
  const readBlob = () => {
    if (!storage) return null;
    try { const o = JSON.parse(storage.getItem(DIRECTOR_KEY) || 'null'); return o && o.profile && typeof o.profile === 'object' ? o : null; } catch (e) { return null; }
  };
  return {
    get kind() { return readBlob() ? 'storage' : 'fallback'; },
    scores() { const b = readBlob(); return b ? { ...local(), ...b.profile, asksTheDate: local().asksTheDate || 0 } : local(); },
    dominant() { return dominantOf(this.scores()); },
    pressure() { const b = readBlob(); return pressureOf(this.scores(), b ? !!b.lastLoss : false); },
  };
}

/**
 * Fallback learner. Writes profile.player.patterns + profile.player.habits[id] = {score, evidence, ...}
 * using the director's habit ids and (cumulative) versions of its nightScores formulas.
 * action.type:
 *   'customer'                      a customer reached the counter
 *   'cameras'  {seconds}            CRT viewed (>= 1.5 s marks the current customer as cam-checked)
 *   'observe' | 'mirrors' | 'items' | 'wait'
 *   'talk'     {prompt}             small|where|date
 *   'decision' {decision, correct, seconds}   serve|refuse|call
 *   'tick'     {dt, zone, chore, counterUnattended}   (same shape as director track.tick)
 *   'event'    {handled}
 * When a live director is attached, the engine only calls this for the dialogue-only habit.
 */
export function recordPlayerAction(profile, action, where = {}, { onlyDialogueHabits = false } = {}) {
  const pat = profile.player.patterns, c = pat.counts;
  const t = action.type;
  inc(c, t);
  if (t === 'customer') pat.camSeenForCurrent = false;
  if (t === 'cameras' && (action.seconds == null || action.seconds >= 1.5)) pat.camSeenForCurrent = true;
  if (t === 'talk' && action.prompt) inc(c, 'talk_' + action.prompt);
  if (t === 'event') inc(c, action.handled ? 'eventsHandled' : 'eventsIgnored');
  if (t === 'decision') {
    inc(c, action.decision);
    if (pat.camSeenForCurrent) inc(c, 'camBeforeDecision');
    if (action.correct === true) inc(c, 'correct'); else if (action.correct === false) inc(c, 'wrong');
    if (typeof action.seconds === 'number' && isFinite(action.seconds)) { const d = pat.decisionSeconds; d.n++; d.mean += (action.seconds - d.mean) / d.n; }
  }
  if (t === 'tick' && action.dt > 0) {
    const z = pat.zoneSec || (pat.zoneSec = {});
    inc(c, 'totalSec', action.dt); inc(z, action.zone || 'counter', action.dt);
    if (action.chore) inc(c, 'choreSec', action.dt);
    if (action.counterUnattended) inc(c, 'unattendedSec', action.dt);
  }
  if (action.first && t !== 'customer') inc(pat.firstAction, t);
  recomputeHabits(profile, where, { onlyDialogueHabits });
  return profile;
}

export function recomputeHabits(profile, { runId = profile.currentRunId, night = null } = {}, { onlyDialogueHabits = false } = {}) {
  const pat = profile.player.patterns, c = pat.counts, z = pat.zoneSec || {};
  const dec = Math.max(1, (c.serve || 0) + (c.refuse || 0) + (c.call || 0)), decN = (c.serve || 0) + (c.refuse || 0) + (c.call || 0);
  const cust = Math.max(1, c.customer || decN), T = Math.max(1, c.totalSec || 0), talks = c.talk || 0;
  const raw = {
    camCheck:     [(c.camBeforeDecision || 0) / dec, decN],
    alwaysRefuse: [((c.refuse || 0) / dec - 0.4) / 0.5, decN],
    alwaysServe:  [((c.serve || 0) / dec - 0.6) / 0.35, decN],
    sheriffSpam:  [((c.call || 0) / cust) / 0.4, decN],
    observeSpam:  [((c.observe || 0) / cust - 1.5) / 2.5, c.observe || 0],
    talkSpam:     [(talks / cust - 2) / 3, talks],
    hideBack:     [(((z.back || 0) + (z.bathroom || 0)) / T) / 0.35, (c.totalSec || 0) / 60],
    doorCamp:     [((z.door || 0) / T) / 0.35, (c.totalSec || 0) / 60],
    choreHeavy:   [((c.choreSec || 0) / T) / 0.4, (c.totalSec || 0) / 60],
    leaveCounter: [((c.unattendedSec || 0) / T) / 0.4, (c.totalSec || 0) / 60],
    asksTheDate:  [talks ? ((c.talk_date || 0) / talks) * 1.6 : 0, c.talk_date || 0],
  };
  const habits = profile.player.habits;
  for (const [id, [ratio, evidence]] of Object.entries(raw)) {
    if (onlyDialogueHabits && !HABITS[id].dialogueOnly) continue;
    const prev = habits[id] || {};
    if (prev.locked) continue;
    habits[id] = { ...prev, score: +(clamp01(ratio) * conf(evidence)).toFixed(3), evidence: +(+evidence).toFixed(2), lastRunId: runId, lastNight: night ?? prev.lastNight ?? null };
  }
  return habits;
}

/** Habits from a source at or above `min`, strongest first; the dominant habit is flagged. */
export function getHabits(source, { min = 0.35, witnessedOnly = false } = {}) {
  const scores = source.scores(), dom = source.dominant();
  const out = [];
  for (const [id, score] of Object.entries(scores)) {
    const meta = HABITS[id]; if (!meta || score < min) continue;
    if (witnessedOnly && !meta.witnessed) continue;
    out.push({ id, score, witnessed: meta.witnessed, label: meta.label, dominant: !!(dom && dom.habit === id) });
  }
  return out.sort((a, b) => (b.dominant - a.dominant) || (b.score - a.score) || a.id.localeCompare(b.id));
}

/** 0..1: how well "the station" has learned the player. Director pressure when a habit dominates. */
export function habitPressure(source) {
  const fromDirector = source.pressure() / DIRECTOR_CFG.maxPressure;
  const top = Object.values(source.scores()).sort((a, b) => b - a).slice(0, 4);
  const spread = top.length ? clamp01(top.reduce((s, v) => s + v, 0) / 2.4) * 0.6 : 0;
  return clamp01(Math.max(fromDirector, spread));
}
