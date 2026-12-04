// GRAVE SHIFT integration: the gs:* event catalog (the machine-readable twin of EVENTS.md).
// emit: who fires it. listen: who is expected to react. Payload docs are shapes, not validators (see validateEvent for the light check).

export const EV = Object.freeze({
  RUN_NEW: 'gs:run:new', RUN_END: 'gs:run:end', RUN_EXPIRED: 'gs:run:expired',
  NIGHT_START: 'gs:night:start', NIGHT_END: 'gs:night:end',
  CUSTOMER_ARRIVE: 'gs:customer:arrive',
  DIALOGUE_LINE: 'gs:dialogue:line',
  TALK: 'gs:talk', DECISION: 'gs:decision',
  DEATH: 'gs:death',
  SAVE: 'gs:save', LOAD: 'gs:load', FORGET: 'gs:forget',
  SEED: 'gs:seed',
  NEWGAME_ERROR: 'gs:newgame:error',
  SETTINGS: 'gs:settings',
});

/** type -> { emit: [who], listen: [who], payload: {field: 'type'}, required: [fields] }  (who: integration | p2 | ui | game) */
export const EVENT_SPEC = Object.freeze({
  'gs:run:new':        { emit: ['integration'], listen: ['p2', 'ui', 'game'], required: ['mode', 'seed', 'code', 'name', 'runId'],
                         payload: { mode: "'story'|'endless'|'graveyard'", seed: 'uint32', code: 'string "CXXX-XXXX"', daily: 'string "YYYY-MM-DD"|null', name: 'string', year: 'number', runId: 'string', directorMode: "'off'|'gentle'|'normal'", resumed: 'boolean' } },
  'gs:run:end':        { emit: ['integration'], listen: ['p2', 'ui'], required: ['mode', 'ending'],
                         payload: { mode: 'string', ending: "'dead'|'fired'|'survived'|'tainted'|'perfect'|string", night: 'number', saveCleared: 'boolean' } },
  'gs:run:expired':    { emit: ['integration'], listen: ['ui', 'p2'], required: ['mode', 'daily', 'today'],
                         payload: { mode: "'graveyard'", daily: 'string "YYYY-MM-DD" (the day the save belonged to)', today: 'string "YYYY-MM-DD" (the local date now)', night: 'number', seed: 'uint32', code: 'string', name: 'string' } },
  'gs:night:start':    { emit: ['integration'], listen: ['p2', 'ui', 'game'], required: ['mode', 'night'],
                         payload: { mode: 'string', night: '1..5', resumed: 'boolean', date: 'string|null', weather: 'string|null', state: 'object|null (the game-state snapshot the checkpoint holds)', seed: 'uint32' } },
  'gs:night:end':      { emit: ['integration'], listen: ['p2', 'ui'], required: ['mode', 'night'],
                         payload: { mode: 'string', night: 'number', meters: '{sanity,rep,trust}|null', last: 'boolean' } },
  'gs:customer:arrive':{ emit: ['integration'], listen: ['p2', 'ui'], required: ['customerId', 'night'],
                         payload: { customerId: 'string', name: 'string', archetype: 'string', night: 'number', count: 'number (visits tonight)', mood: 'string|null', isMonster: 'boolean (logic only: the UI must never show it)' } },
  'gs:dialogue:line':  { emit: ['integration'], listen: ['ui', 'p2'], required: ['customerId', 'intent', 'text'],
                         payload: { customerId: 'string', name: 'string', intent: 'greet|order|small|where|date|idle|farewell|served|refused|called', text: 'string', source: "'authored'|'generated'", mood: 'string', tier: '0..3', level: '0..1', tells: '[{kind,detail}] (logbook/debug only, never shown to the player)', night: 'number' } },
  'gs:talk':           { emit: ['integration'], listen: ['p2'], required: ['customerId', 'prompt'],
                         payload: { customerId: 'string', prompt: "'small'|'where'|'date'", night: 'number', first: 'boolean' } },
  'gs:decision':       { emit: ['integration'], listen: ['p2', 'ui'], required: ['customerId', 'decision'],
                         payload: { customerId: 'string', decision: "'serve'|'refuse'|'call'|'none'|'left'", correct: 'boolean|null', seconds: 'number|null', night: 'number', public: 'boolean' } },
  'gs:death':          { emit: ['integration'], listen: ['ui', 'p2', 'game'], required: ['mode', 'cause', 'name', 'night'],
                         payload: { mode: 'string', cause: 'string', name: 'string', night: 'number', stats: '{nights, seed (code), daily?, attempt (1-based: Graveyard New Games today, or Story/Endless deaths on this run)}', attempt: 'number (same as stats.attempt)', instant: 'true', archetypeId: 'string|null', actorId: 'string|null', saveWiped: 'boolean (Graveyard)', retry: 'boolean (Story/Endless: retry the night)', line: 'string|null (the monster\'s last words)', narration: 'string|null' } },
  'gs:save':           { emit: ['integration'], listen: ['ui'], required: ['kind'],
                         payload: { kind: "'night'|'run'|'death'|'clear'", mode: 'string|null', night: 'number|null', ok: 'boolean' } },
  'gs:load':           { emit: ['integration'], listen: ['ui', 'p2'], required: ['found'],
                         payload: { found: 'boolean', mode: 'string|null', night: 'number|null', recovered: 'boolean (the blob was corrupt/partly bad and was repaired)', reason: "'expired'|'corrupt-json'|'repaired'|'newer-version'|null (expired = a Graveyard save whose local day rolled over at midnight)" } },
  'gs:forget':         { emit: ['integration'], listen: ['ui', 'p2'], required: ['removed'],
                         payload: { removed: '[storage keys]', goreLevel: "'explicit'|'implied'", directorReset: 'boolean' } },
  'gs:seed':           { emit: ['integration'], listen: ['ui'], required: ['seed', 'code'],
                         payload: { seed: 'uint32', code: 'string', mode: 'string', daily: 'string|null', label: 'string', shareText: 'string', shareUrl: 'string', shared: 'boolean? (from action:share)', replay: 'boolean? (from action:replay)', from: "'story'|'endless'|'graveyard'? (the run Replay took the seed from)" } },
  'gs:newgame:error':  { emit: ['integration'], listen: ['ui'], required: ['code', 'message'],
                         payload: { code: "'name-required'|'name-invalid'|'bad-mode'|'bad-seed'", message: 'string', input: 'string|null (the rejected seed text, when code is bad-seed)' } },
  'gs:settings':       { emit: ['integration'], listen: ['ui', 'p2'], required: [],
                         payload: { gore: "'explicit'|'implied'", directorMode: "'off'|'gentle'|'normal'" } },
});

/** Light check: unknown types pass (the ui/p2 own many gs:* events); known types must have their required fields. Returns problems[]. */
export function validateEvent(type, payload) {
  const spec = EVENT_SPEC[type]; if (!spec) return [];
  const p = payload || {}; const out = [];
  for (const f of spec.required) if (!(f in p) || p[f] === undefined) out.push(`${type}: missing ${f}`);
  return out;
}

/**
 * Imani's p2 logic emits bare names through adapter.emit(event, payload). Map them to gs:* (UI) names.
 * A null target means "integration handles it" (see session.handleP2Event). Unlisted names pass through as `gs:p2:<name>`.
 */
export const P2_EVENT_MAP = Object.freeze({
  death: 'gs:death',                 // enriched by integration (mode, name, night, stats) before it reaches the UI
  chaseStart: 'gs:chase',            // {on:true}
  chaseEnd: 'gs:chase',              // {on:false}
  chaseWarning: 'gs:p2:chaseWarning',
  lungeStart: 'gs:p2:lungeStart',
  gore: 'gs:p2:gore',
  tell: 'gs:p2:tell',
  monsterState: 'gs:p2:monsterState',
  npcHuntStart: 'gs:p2:npcHuntStart',
  npcTaken: 'gs:p2:npcTaken',
  npcEscaped: 'gs:p2:npcEscaped',
  huntRejected: 'gs:p2:huntRejected',
});
