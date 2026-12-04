/** 17 archetypes as behaviour state machines. Tells emit 2000s-era tell events. */
import { assertAdapter } from "./adapter.js";
import { archetypes, archetypeById } from "./data.js";
import { fillPlayerTokens, requirePlayerName } from "./name.js";

export const STATES = Object.freeze(["idle", "stalk", "tell", "lunge", "chase", "search"]);

export function listArchetypes() {
  return archetypes.slice();
}

export function getArchetype(id) {
  const a = archetypeById[id];
  if (!a) throw new Error(`unknown archetype: ${id}`);
  return a;
}

export function createMonster(archetypeId, adapter, opts = {}) {
  assertAdapter(adapter);
  const arch = typeof archetypeId === "string" ? getArchetype(archetypeId) : archetypeId;
  const playerName = opts.playerName != null ? requirePlayerName(opts.playerName) : null;
  const id = adapter.spawnActor({
    id: opts.id || arch.id,
    kind: "monster",
    archetypeId: arch.id,
    x: opts.x ?? 0,
    z: opts.z ?? 0
  });
  const tells = (arch.tells || []).map((t) => (playerName ? fillPlayerTokens(t, playerName) : { ...t }));
  const machine = {
    id,
    archetype: arch,
    state: "idle",
    tells,
    foundTells: new Set(),
    pos: { x: opts.x ?? 0, z: opts.z ?? 0 },
    target: null,
    lungeT: 0,
    searchT: 0,
    canChase: !!(arch.chaseRules && arch.chaseRules.canChase),
    childSafe: !!(arch.gore && arch.gore.childSafe)
  };

  function emitState(from, to) {
    adapter.playAnim(id, to);
    adapter.emit("monsterState", { actorId: id, archetypeId: arch.id, from, to, canChase: machine.canChase });
  }

  function enter(state, payload) {
    if (!STATES.includes(state)) throw new Error(`unknown state ${state}`);
    const from = machine.state;
    machine.state = state;
    if (state === "lunge") machine.lungeT = (arch.chaseRules && arch.chaseRules.lungeWindupSec) || 0.8;
    if (state === "search") machine.searchT = (arch.chaseRules && arch.chaseRules.givesUpAfterSec) || 8;
    if (state === "tell" && payload && payload.tell) discoverTell(payload.tell, payload);
    emitState(from, state);
    return machine.state;
  }

  function discoverTell(tell, opts2 = {}) {
    const t = typeof tell === "string" ? tells.find((x) => x.id === tell || x.type === tell) : tell;
    if (!t) return null;
    machine.foundTells.add(t.id);
    const subtle = !!opts2.subtle;
    const text = subtle ? t.subtle : t.obvious;
    adapter.emit("tell", {
      actorId: id,
      archetypeId: arch.id,
      tellId: t.id,
      type: t.type,
      location: t.location,
      redHerring: !!t.redHerring,
      requiresProximity: !!t.requiresProximity,
      sanityCost: t.redHerring ? 0 : (t.sanityCost ?? 2),
      subtle,
      text,
      obvious: t.obvious,
      subtleText: t.subtle
    });
    return t;
  }

  function tick(dt, world = {}) {
    if (machine.state === "lunge") {
      machine.lungeT -= dt;
      if (machine.lungeT <= 0) enter("chase");
    } else if (machine.state === "search") {
      machine.searchT -= dt;
      if (machine.searchT <= 0) enter("idle");
    } else if (machine.state === "stalk" && world.playerSeen === false) {
      /* stay stalking until LOS is lost long enough — stay put unless told */
    }
    return machine.state;
  }

  return {
    id,
    arch,
    machine,
    states: STATES,
    enter,
    tick,
    discoverTell,
    get state() { return machine.state; },
    get pos() { return machine.pos; },
    setPos(p) { Object.assign(machine.pos, p); }
  };
}

/** Drive every archetype through every state (used by tests and as a smoke hook). */
export function walkAllStates(adapter, opts = {}) {
  const out = [];
  for (const arch of archetypes) {
    const m = createMonster(arch.id, adapter, { playerName: opts.playerName, id: `walk-${arch.id}` });
    const visited = [];
    for (const s of STATES) {
      m.enter(s, s === "tell" && arch.tells[0] ? { tell: arch.tells[0], subtle: false } : undefined);
      visited.push(m.state);
    }
    out.push({ id: arch.id, visited });
  }
  return out;
}
