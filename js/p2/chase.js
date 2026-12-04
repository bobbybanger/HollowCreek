/** Chase controller: A* pathing, fairness numbers, instant death, lot NPC hunts. */
import { assertAdapter } from "./adapter.js";
import { fairness as FAIR, spotsData, isInterior, dist, resolveSpot, flattenSpots, archetypeById } from "./data.js";
import { buildNavGrid, astar, pathLength, nearestNode } from "./nav.js";

export { buildNavGrid, astar, pathLength, nearestNode };
export const fairness = FAIR;
export const CATCH_RADIUS = 0.65;
export const MAX_ACTIVE = 2;

const CHILD = (npc) => !!(
  npc && (npc.child || npc.childSafe || npc.isChild ||
    npc.archetype === "choir-children" || npc.archetypeId === "choir-children" ||
    /child|kid|choir/i.test(String(npc.ageBand || "") + " " + String(npc.archetype || "") + " " + String(npc.name || "")))
);

export function warningLead(pos, spots = spotsData) {
  return isInterior(pos, spots) ? FAIR.warningLeadSecInterior : FAIR.warningLeadSecLot;
}

export function refugeIds(pos, spots = spotsData) {
  return isInterior(pos, spots)
    ? [...FAIR.hideSpots.map((h) => h.spot), ...FAIR.exits]
    : [...FAIR.lotRefuges];
}

export function nearestRefuge(pos, spots = spotsData) {
  let best = null, bestD = Infinity;
  for (const id of refugeIds(pos, spots)) {
    const p = resolveSpot(id, spots.SPOT || spots);
    if (!p) continue;
    const d = dist(pos, p);
    if (d < bestD) { bestD = d; best = { ...p, dist: d }; }
  }
  return best;
}

export function maxRefugeDistance(pos, spots = spotsData) {
  return isInterior(pos, spots) ? FAIR.maxRefugeDistanceMInterior : FAIR.maxRefugeDistanceMLot;
}

export function isFairStart(pos, spots = spotsData) {
  const r = nearestRefuge(pos, spots);
  return !!(r && r.dist <= maxRefugeDistance(pos, spots) + 1e-6);
}

export function sprintMps() { return FAIR.playerWalkMps * FAIR.playerSprintMult; }
export function monsterMps(speedMult) {
  const cap = Math.min(speedMult ?? 1, FAIR.maxMonsterSpeedMult);
  return FAIR.playerWalkMps * cap;
}

export function createChase(adapter, opts = {}) {
  assertAdapter(adapter);
  const spots = opts.spots || spotsData;
  const grid = opts.grid || adapter.getNavGrid() || buildNavGrid(spots);
  if (adapter.setNavGrid) adapter.setNavGrid(grid);
  const director = opts.director || null;
  const active = []; // { monster, phase, lead, lungeT, path, victim? }

  function goreFor(arch, kind) {
    if (director && director.goreText) return { level: director.effectiveGore(arch), text: director.goreText(arch, kind) };
    const mode = (arch.gore && (arch.gore.alwaysImplied || arch.gore.childSafe)) ? "implied" : (opts.goreLevel || "explicit");
    const pack = (mode === "explicit" && arch.gore && arch.gore.explicit) ? arch.gore.explicit : (arch.gore && arch.gore.implied);
    return { level: mode, text: pack && pack[kind] };
  }

  function kill(monster, cause, extra) {
    const arch = monster.arch || monster.archetype || archetypeById[monster.archetypeId];
    const g = goreFor(arch, "catch");
    adapter.emit("gore", { kind: "catch", archetypeId: arch.id, ...g, cause });
    adapter.emit("death", { instant: true, cause: cause || "caught", archetypeId: arch.id, actorId: monster.id, ...extra });
    if (monster.enter) monster.enter("idle");
  }

  function startWarning(monster, fromPos) {
    const pos = fromPos || monster.pos || adapter.getPlayerPos();
    if (active.length >= MAX_ACTIVE) return { ok: false, reason: "budget" };
    if (!isFairStart(pos, spots)) return { ok: false, reason: "unfair-start", refuge: nearestRefuge(pos, spots) };
    const lead = warningLead(pos, spots);
    const arch = monster.arch || monster.archetype;
    const rec = { monster, phase: "warning", lead, lungeT: 0, pos: { ...pos }, victim: null };
    active.push(rec);
    adapter.emit("chaseWarning", {
      actorId: monster.id, archetypeId: arch.id, leadSec: lead,
      interior: isInterior(pos, spots), refuge: nearestRefuge(pos, spots)
    });
    if (monster.enter) monster.enter("stalk");
    adapter.playAnim(monster.id, "warn");
    return { ok: true, lead, rec };
  }

  function beginLunge(rec) {
    rec.phase = "lunge";
    rec.lungeT = FAIR.lungeWindupSec;
    adapter.emit("lungeStart", {
      actorId: rec.monster.id,
      archetypeId: (rec.monster.arch || rec.monster.archetype).id,
      windupSec: FAIR.lungeWindupSec
    });
    if (rec.monster.enter) rec.monster.enter("lunge");
    adapter.playAnim(rec.monster.id, "lunge");
  }

  function tick(dt) {
    const player = adapter.getPlayerPos();
    for (const rec of active.slice()) {
      if (rec.phase === "warning") {
        rec.lead -= dt;
        if (rec.lead <= 0) {
          rec.phase = "chase";
          if (rec.monster.enter) rec.monster.enter("chase");
          adapter.emit("chaseStart", { actorId: rec.monster.id });
        }
        continue;
      }
      if (rec.phase === "lunge") {
        rec.lungeT -= dt;
        // committed: no turning; if still in range when windup ends, catch
        if (rec.lungeT <= 0) {
          const d = dist(rec.pos, rec.victim ? rec.victim : player);
          if (!rec.victim && d <= CATCH_RADIUS) { kill(rec.monster, "caught"); active.splice(active.indexOf(rec), 1); }
          else if (rec.victim && d <= CATCH_RADIUS) { finishHunt(rec, true); }
          else { rec.phase = "chase"; if (rec.monster.enter) rec.monster.enter("chase"); }
        }
        continue;
      }
      if (rec.phase === "chase" || rec.phase === "hunt") {
        const target = rec.victim || player;
        const arch = rec.monster.arch || rec.monster.archetype;
        const speed = monsterMps(arch.chaseRules && arch.chaseRules.speedMult);
        const route = astar(grid, rec.pos, target);
        rec.path = route.path;
        const step = speed * dt;
        if (route.path.length >= 2) {
          const next = route.path[1];
          const d = dist(rec.pos, next);
          const u = Math.min(1, step / Math.max(d, 1e-6));
          rec.pos = { x: rec.pos.x + (next.x - rec.pos.x) * u, z: rec.pos.z + (next.z - rec.pos.z) * u };
          if (rec.monster.setPos) rec.monster.setPos(rec.pos);
        } else {
          // beeline if already at the node
          const d = dist(rec.pos, target);
          const u = Math.min(1, step / Math.max(d, 1e-6));
          rec.pos = { x: rec.pos.x + (target.x - rec.pos.x) * u, z: rec.pos.z + (target.z - rec.pos.z) * u };
          if (rec.monster.setPos) rec.monster.setPos(rec.pos);
        }
        if (dist(rec.pos, target) <= CATCH_RADIUS * 1.4 && rec.phase === "chase" && !rec.victim) {
          beginLunge(rec);
        } else if (rec.victim && dist(rec.pos, rec.victim) <= CATCH_RADIUS) {
          finishHunt(rec, true);
        }
      }
    }
  }

  function catchNow(monster) {
    const rec = active.find((r) => r.monster === monster || r.monster.id === monster.id);
    kill(monster, "caught");
    if (rec) active.splice(active.indexOf(rec), 1);
  }

  function startNpcHunt(monster, npc) {
    if (CHILD(npc)) {
      adapter.emit("huntRejected", { reason: "child", actorId: monster.id, npc: npc.id || npc.name });
      return { ok: false, reason: "child" };
    }
    if (active.length >= MAX_ACTIVE) return { ok: false, reason: "budget" };
    const pos = monster.pos || { x: npc.x, z: npc.z };
    const rec = { monster, phase: "hunt", lead: 0, lungeT: 0, pos: { ...pos }, victim: { x: npc.x, z: npc.z, id: npc.id, name: npc.name } };
    active.push(rec);
    adapter.emit("npcHuntStart", { actorId: monster.id, archetypeId: (monster.arch || monster.archetype).id, npcId: npc.id, npcName: npc.name });
    if (monster.enter) monster.enter("chase");
    return { ok: true, rec };
  }

  function finishHunt(rec, taken) {
    const arch = rec.monster.arch || rec.monster.archetype;
    if (taken) {
      const g = goreFor(arch, "npcHunt");
      adapter.emit("gore", { kind: "npcHunt", archetypeId: arch.id, npcId: rec.victim && rec.victim.id, ...g });
      adapter.emit("npcTaken", { archetypeId: arch.id, npcId: rec.victim && rec.victim.id, instant: false });
    } else {
      adapter.emit("npcEscaped", { archetypeId: arch.id, npcId: rec.victim && rec.victim.id });
    }
    active.splice(active.indexOf(rec), 1);
  }

  function endAll(reason) {
    for (const rec of active.splice(0)) adapter.emit("chaseEnd", { actorId: rec.monster.id, reason });
  }

  function checkAllSpots() {
    const report = [];
    for (const p of flattenSpots(spots.SPOT || spots)) {
      const fair = isFairStart(p, spots);
      const r = nearestRefuge(p, spots);
      report.push({ id: p.id, d: r && r.dist, cap: maxRefugeDistance(p, spots), fair });
    }
    return report;
  }

  return {
    grid, fairness: FAIR,
    startWarning, beginLunge, tick, catchNow, startNpcHunt, endAll,
    warningLead, nearestRefuge, isFairStart, checkAllSpots,
    get active() { return active; }
  };
}
