// Per-NPC memory stored in profile.npcs. Humans may only recall their OWN visits in the CURRENT run;
// monsters may additionally "know" other NPCs, prior runs, and private habits (see engine/tells).
import { LIMITS } from './save.js';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export class NpcMemory {
  constructor(profile, now = () => Date.now()) { this.profile = profile; this.now = now; }
  get(npcId) { return this.profile.npcs[npcId] || null; }

  ensure(npc) {
    const p = this.profile;
    let m = p.npcs[npc.id];
    if (!m) m = p.npcs[npc.id] = { name: npc.name, archetype: npc.archetype, isMonster: !!npc.isMonster, firstSeen: null, visits: [], facts: {} };
    m.name = npc.name; m.archetype = npc.archetype; m.isMonster = !!npc.isMonster;
    return m;
  }

  /** Start (or reuse) the visit for this run+night. Returns the visit object. */
  visit(npc, { runId, night, mood = null, item = null }) {
    const m = this.ensure(npc);
    let v = m.visits.find(x => x.runId === runId && x.night === night);
    if (!v) {
      v = { runId, night, t: this.now(), count: 1, ordered: item, mood, said: [], asked: [], decision: null, correct: null };
      m.visits.push(v);
      if (!m.firstSeen) m.firstSeen = { runId, night };
      if (m.visits.length > LIMITS.visitsPerNpc) m.visits.shift();
    }
    if (item && !v.ordered) v.ordered = item;
    if (mood && !v.mood) v.mood = mood;
    return v;
  }
  /** Same NPC came back to the counter again in the same night. */
  revisit(npc, where) { const v = this.visit(npc, where); v.count++; return v; }

  current(npcId, runId, night) { const m = this.get(npcId); return m ? m.visits.find(x => x.runId === runId && x.night === night) || null : null; }

  /** Earlier visits by this NPC in this run (strictly before `night`). Newest first. */
  pastVisits(npcId, runId, night) {
    const m = this.get(npcId); if (!m) return [];
    return m.visits.filter(v => v.runId === runId && v.night < night).sort((a, b) => b.night - a.night);
  }
  /** Visits from previous runs (monster-only knowledge). */
  otherRunVisits(npcId, runId) { const m = this.get(npcId); return m ? m.visits.filter(v => v.runId !== runId) : []; }

  recordLine(npcId, runId, night, text) {
    const v = this.current(npcId, runId, night); if (!v) return;
    v.said.push(text); if (v.said.length > LIMITS.saidPerVisit) v.said.shift();
  }
  recordAsked(npcId, runId, night, prompt) { const v = this.current(npcId, runId, night); if (v && !v.asked.includes(prompt)) v.asked.push(prompt); }
  recordDecision(npcId, runId, night, decision, correct = null) {
    const v = this.current(npcId, runId, night); if (!v) return;
    v.decision = decision; v.correct = correct;
    const m = this.get(npcId); m.facts.lastDecision = decision;
  }

  /** Other NPCs seen this run (excluding `npcId`), optionally only those with a decision in `decisions`. */
  othersThisRun(npcId, runId, { beforeNight = Infinity, decisions = null } = {}) {
    const out = [];
    for (const [id, m] of Object.entries(this.profile.npcs)) {
      if (id === npcId) continue;
      for (const v of m.visits) {
        if (v.runId !== runId || v.night > beforeNight) continue;
        if (decisions && !decisions.includes(v.decision)) continue;
        out.push({ id, name: m.name, archetype: m.archetype, visit: v });
      }
    }
    return out.sort((a, b) => a.id.localeCompare(b.id) || a.visit.night - b.visit.night);
  }
}

/** Human phrasing for "when" relative to the current night. nightDays maps night -> weekday name. */
export function whenPhrase(pastNight, night, nightDays = {}) {
  const d = night - pastNight;
  if (d <= 0) return 'earlier';
  if (d === 1) return 'last night';
  const day = nightDays[pastNight];
  return day ? `${day} night` : 'the other night';
}

export function dayNameFromDate(dateStr) {
  // "Thu Oct 27" -> "Thursday"
  const ab = String(dateStr || '').slice(0, 3).toLowerCase();
  return DAYS.find(d => d.slice(0, 3).toLowerCase() === ab) || null;
}
