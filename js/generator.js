// Imani's Endless Week generator (ESM wrap). Always pass {playerName, monsters, chores}.
// generateRun throws if playerName is blank.
/* from design/generator.js */

const GSGen = (() => {
  "use strict";
  const GEN_VERSION = 1;
  const SEED_KEY = "gs3d.overhaul.seed.v1";

  // ---------- PRNG ----------
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // string -> 32-bit seed (cyrb-style), so players can type "GRAVE-2005" as a seed
  function hashSeed(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function normSeed(s) { return typeof s === "number" ? s >>> 0 : hashSeed(String(s)); }
  function newSeed() {
    try { const a = new Uint32Array(1); (globalThis.crypto).getRandomValues(a); return a[0]; }
    catch (e) { return (Date.now() ^ (Math.random() * 4294967296)) >>> 0; }
  }
  // Store/restore the run seed. Graceful fallback when storage is missing or blocked.
  function storeSeed(seed, storage) {
    try { (storage || globalThis.localStorage).setItem(SEED_KEY, JSON.stringify({ v: GEN_VERSION, seed })); return true; } catch (e) { return false; }
  }
  function loadSeed(storage) {
    try { const o = JSON.parse((storage || globalThis.localStorage).getItem(SEED_KEY) || "null"); return o && o.v === GEN_VERSION ? o.seed : null; } catch (e) { return null; }
  }

  function R(seed) {
    const f = mulberry32(seed);
    const r = {
      f, next: f,
      int: (a, b) => a + Math.floor(f() * (b - a + 1)),
      pick: (arr) => arr[Math.floor(f() * arr.length)],
      chance: (p) => f() < p,
      shuffle: (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
      weighted: (arr, w) => { const tot = arr.reduce((s, x) => s + w(x), 0); let t = f() * tot; for (const x of arr) { t -= w(x); if (t <= 0) return x; } return arr[arr.length - 1]; }
    };
    return r;
  }

  // ---------- content pools (October 2005, Harlan County KY) ----------
  const FIRST_M = ["Earl","Walter","Tom","Vic","Loyd","Ellis","Ray","Dale","Cecil","Harlan","Otis","Wendell","Buck","Amos","Clyde","Roy","Virgil","Lester","Dwight","Homer"];
  const FIRST_F = ["Diane","Clara","Helen","Vivian","Ivy","Mabel","Darlene","Ruth","Faye","Loretta","Opal","Bonnie","Wanda","Peggy","Irene","June","Nadine","Edna"];
  const LAST = ["Hodge","Hale","Briggs","Whitlock","Harlan","Osterman","Calhoun","Lyle","Reeve","Quinn","Cole","Turner","Sizemore","Napier","Caudill","Blevins","Combs","Noble","Shepherd","Pennington","Asher","Mullins","Fugate","Hensley"];
  const OCC = {
    trucker:   { needs: ["coffee","energydrink","jerky","charger"], usual: ["coffee","energydrink"], look: "a trucker cap, a quilted vest, and a flip phone on his belt", vehicle: "a Peterbilt rig" },
    miner:     { needs: ["cigarettes","coffee","soda","aspirin"], usual: ["cigarettes","coffee"], look: "coal-black creases in the knuckles and a hard hat under one arm", vehicle: "a rusted Ford pickup" },
    nurse:     { needs: ["dietcola","aspirin","coffee","water"], usual: ["dietcola","aspirin"], look: "scrubs, a zip hoodie, and a staff badge on a retractable reel", vehicle: "a Honda Civic with a County Hospital sticker" },
    farmer:    { needs: ["ice","bait","coffee","motoroil"], usual: ["ice","bait"], look: "overalls, a seed cap, and muddy work boots", vehicle: "a flatbed with hay in the back" },
    teen:      { needs: ["soda","candy","rollingpapers","blankcds","dispcamera"], usual: ["soda","candy"], look: "a hoodie, wired earbuds, and a flip phone on a lanyard", vehicle: "a Civic with a loud muffler" },
    parent:    { needs: ["milk","diapers","aspirin","water"], usual: ["milk","diapers"], look: "a tired face, a diaper bag, and a flip phone in one hand", vehicle: "a minivan with a cracked taillight" },
    preacher:  { needs: ["candles","coffee","matches","salt"], usual: ["candles","coffee"], look: "a black suit, a worn Bible, and a prepaid phone", vehicle: "a church van" },
    hippie:    { needs: ["granola","matches","rollingpapers","soda"], usual: ["granola","matches"], look: "long hair, a frayed vest, and a wallet of burned CDs", vehicle: "a faded VW bus" },
    retiree:   { needs: ["catfood","prunes","milk","phonecard"], usual: ["catfood","prunes"], look: "a windbreaker and a snap coin purse", vehicle: "a Buick driven at 30 mph" },
    traveler:  { needs: ["map","gum","coffee","charger","dispcamera"], usual: ["map","gum"], look: "a printed MapQuest page and a rental-car key fob", vehicle: "a rental Taurus with Ohio plates" },
    deputy:    { needs: ["coffee","candy","batteries"], usual: ["coffee"], look: "a county deputy's tan uniform, off duty, a radio and a cell on his belt", vehicle: "a cruiser" }
  };
  const AGE = ["late teens","twenties","thirties","forties","fifties","sixties","seventies"];
  const BUILD = ["stocky","wiry","heavyset","tall and stooped","small","broad-shouldered","thin"];
  const TEMPER = {
    friendly: { start: 2, talkDelta: 1, greet: ["Evenin'! Cold one, ain't it?","Hey there, hon. Just grabbin' a couple things."] },
    tired:    { start: 0, talkDelta: 0, greet: ["...Evenin'. Long night.","Just need {usual}. Been up since five."] },
    surly:    { start: -1, talkDelta: -1, greet: ["Just {usual}. Make it quick.","Don't talk to me, just ring me up."] },
    nervous:  { start: 0, talkDelta: -1, greet: ["Is it... is it always this quiet out here?","Sorry, sorry. You open? The sign's flickering."] },
    chatty:   { start: 1, talkDelta: 2, greet: ["Well look at you, workin' the graveyard! Guess what happened to me tonight.","Howdy! You the new kid? I knew the last fella."] }
  };
  const QUIRK = ["hums a country song under his breath","counts change twice","keeps glancing at the lot","smells like woodsmoke","has a fresh bandage on one hand","won't take off sunglasses (cataracts, they say)","keeps flipping a prepaid phone open and closed","jingles keys constantly","sniffles from a cold","has wired earbuds in, music leaking faintly"];
  // Red herrings: human oddities that look like tells (follow customers3d.json herring style)
  const HERRING = [
    { type: "observe", obvious: "{name}'s breath doesn't fog. Then you notice the menthol cough drop; the cold air in here just isn't biting {them}.", subtle: "You can't see {their} breath clearly." },
    { type: "purchase", obvious: "{qty} of the same thing. \"For the whole crew,\" {they} say, nodding at the lot. On CAM 1 the crew is really there.", subtle: "An odd amount of one item. {They} nod at the lot." },
    { type: "observe", obvious: "Grey skin, shaking hands, eyes ringed dark. {They} just pulled a double at the mine and look like death. {They} are very much alive.", subtle: "{They} look pale and grey. Sick, maybe." },
    { type: "talk", obvious: "{They} get the date wrong, then laugh: \"Lord, I lose track on the night shift too.\"", subtle: "{They} hesitate about the date." },
    { type: "camera", obvious: "On CAM 2 {they} are a little blurry, but so is the gum rack behind {them}. The lens is fogged.", subtle: "{Their} image on CAM 2 is soft." }
  ];
  const TALK = {
    small: { friendly: "Cold? This ain't cold. {memory}", tired: "I guess. Hadn't noticed.", surly: "It's November.", nervous: "Real cold. You hear something out there just now?", chatty: "Cold enough to freeze the creek! {memory}" },
    where: { any: ["Home to {spouse}, same as always.","Up the holler to my sister's.","Hazard, if the road's clear.","Nowhere. Just drivin'.","Back to the night shift at the hospital."] },
    date: { human: "{year}, last I checked. Bush is president. You lose a day back there?" }
  };
  const MEMORIES = ["The '03 ice storm took the power for a week.","After the plant shut down in '01 the holler got quiet.","Y2K we bought every battery in the county.","Katrina this summer, and we're still sending water down south."];

  // How an item is said mid-sentence. Lowercase, except words the stock data lists in keepCaps (brands/places, e.g. "Tab", "Kentucky").
  const SAY = {
    cigarettes: "a pack of cigarettes", menthols: "a pack of menthols", coffee: "a coffee", energydrink: "an energy drink", aspirin: "some aspirin",
    dietcola: "a diet cola", soda: "a soda", milk: "a quart of milk", ice: "a bag of ice", bait: "some bait worms", jerky: "some beef jerky",
    candy: "a candy bar", gum: "a pack of gum", granola: "some granola", catfood: "a can of cat food", prunes: "a box of prunes",
    diapers: "a box of diapers", map: "a map of Kentucky", matches: "a box of matches", candles: "a pair of candles", salt: "a can of salt",
    batteries: "a pack of AA batteries", motoroil: "a quart of motor oil", rollingpapers: "some rolling papers",
    phonecard: "a prepaid phone card", blankcds: "a pack of blank CDs", dispcamera: "a disposable camera", charger: "a car phone charger", water: "a bottled water"
  };
  function sayItem(sku, stock) {
    const it = (stock && stock.items.find(x => x.sku === sku)) || { name: sku };
    const keep = new Set(it.keepCaps || []);
    const fix = (str) => str.split(" ").map(w => (keep.has(w) ? w : w.toLowerCase())).join(" ");
    if (SAY[sku]) return fix(SAY[sku]);
    return fix(String(it.name).replace(/\s*\(.*?\)\s*/g, " ").trim());   // fallback for new skus: "Foo Bar (pack)" -> "foo bar"
  }
  function sayList(skus, stock) { const p = skus.map(k => sayItem(k, stock)); return p.length > 1 ? p.slice(0, -1).join(", ") + " and " + p[p.length - 1] : p[0] || ""; }

  const MOOD_RULES = [
    { trigger: "waitedAtCounterMin>5", delta: -1, note: "per 5 game minutes left waiting" },
    { trigger: "wantedItemOutOfStock", delta: -2 },
    { trigger: "substitutedItem", delta: -1 },
    { trigger: "talkedTo", delta: "temperament.talkDelta" },
    { trigger: "served", delta: 1 },
    { trigger: "refused", delta: -3 },
    { trigger: "dirtyFloorOrTrash", delta: -1 },
    { trigger: "sawMonsterOrChase", delta: -2 },
    { trigger: "freshCoffee", delta: 1, only: ["trucker","miner","deputy"] }
  ];
  const MOOD_MIN = -3, MOOD_MAX = 3;
  // Applies a mood event to a live customer object. Returns {mood, leaves}.
  function moodStep(c, event) {
    const rule = MOOD_RULES.find(r => r.trigger === event || r.trigger.startsWith(event));
    if (!rule) return { mood: c.mood.current, leaves: false };
    if (rule.only && !rule.only.includes(c.traits.occupation)) return { mood: c.mood.current, leaves: false };
    const d = typeof rule.delta === "number" ? rule.delta : (TEMPER[c.traits.temperament] || {}).talkDelta || 0;
    c.mood.current = Math.max(MOOD_MIN, Math.min(MOOD_MAX, c.mood.current + d));
    return { mood: c.mood.current, leaves: !c.isMonster && c.mood.current <= MOOD_MIN };
  }

  // ---------- night ramp (matches validate.js in grave-shift-3d-data) ----------
  const RAMP = {
    1: { count: [5, 5], monsters: [1, 1], herrings: [0, 0], subtle: false, tellsPerMonster: [1, 2], need: [] },
    2: { count: [6, 6], monsters: [2, 2], herrings: [0, 1], subtle: false, tellsPerMonster: [2, 2], need: ["camera", "reflection"] },
    3: { count: [7, 7], monsters: [2, 3], herrings: [1, 2], subtle: false, tellsPerMonster: [2, 2], need: [["shadow", "footprint"]] },
    4: { count: [7, 7], monsters: [3, 3], herrings: [2, 3], subtle: true, tellsPerMonster: [1, 2], need: [], mimic: true, powerFlicker: true },
    5: { count: [5, 6], monsters: [3, 4], herrings: "allHumans", subtle: true, tellsPerMonster: [1, 1], need: [], boss: true, sheriffSlow: 30 }
  };
  const fmt = (m) => { const t = (22 * 60 + m) % 1440; return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); };
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const fill = (s, ctx) => s.replace(/\{(\w+)\}/g, (m, k) => (ctx[k] !== undefined ? ctx[k] : m));

  function loadDefaults() {
    throw new Error("Pass {monsters, chores} data in the browser");
  }

  function makePerson(r, usedNames, occupation, sex) {
    const fem = sex === "f" ? true : sex === "m" ? false : r.chance(0.45);
    let name, guard = 0;
    do { name = r.pick(fem ? FIRST_F : FIRST_M) + " " + r.pick(LAST); } while (usedNames.has(name) && ++guard < 50);
    usedNames.add(name);
    const occ = occupation || r.pick(Object.keys(OCC).filter(o => o !== "deputy"));
    const temperament = r.pick(Object.keys(TEMPER));
    return {
      name, pron: fem ? { they: "she", them: "her", their: "her", They: "She", Their: "Her" } : { they: "he", them: "him", their: "his", They: "He", Their: "His" },
      traits: { ageBand: r.pick(AGE), build: r.pick(BUILD), occupation: occ, temperament, quirk: r.pick(QUIRK), sex: fem ? "f" : "m" }
    };
  }

  function makeNeeds(r, occ, stock, usual) {
    const pool = OCC[occ].needs;
    const n = usual ? 0 : r.int(0, 1);
    const skus = (usual || [r.pick(pool)]).slice();
    for (let i = 0; i < n; i++) { const s = r.pick(pool); if (!skus.includes(s)) skus.push(s); }
    return skus.map(sku => { const it = stock.items.find(x => x.sku === sku); return { sku, name: it ? it.name : sku, qty: sku === "coffee" ? 1 : r.int(1, 2), price: it ? it.price : 0, substitute: r.chance(0.5) }; });
  }

  function dialogueFor(r, p, ctx, monsterTalk) {
    const T = TEMPER[p.traits.temperament];
    const greeting = fill(r.pick(T.greet), ctx);
    const talk = [
      { id: "small", prompt: "Cold one tonight, huh?", answer: fill(TALK.small[p.traits.temperament], ctx) },
      { id: "where", prompt: "Where you headed this late?", answer: fill(r.pick(TALK.where.any), ctx) },
      { id: "date", prompt: "Settle a bet for me. What year is it, and who's president?", answer: fill(TALK.date.human, ctx) }
    ];
    if (monsterTalk) for (const mt of monsterTalk) { const slot = talk.find(t => t.id === mt.slot); if (slot) slot.answer = mt.answer; }
    return { greeting, talk };
  }

  // Wrong talk answers for monsters with a talk tell (the tell text explains it; this is what the NPC says)
  const MONSTER_TALK = {
    echo: { slot: "where", answer: "\"Where you headed this late?\" ...Where you headed this late." },
    wrongUsual: { slot: "small", answer: "Cold? I wouldn't know. Give me the red ones, {fullname}." },
    wrongMemory: { slot: "where", answer: "Home. She's fine. She waits. She always waits." },
    wrongWeather: { slot: "small", answer: "Good weather for it. Harvest came in heavy this year." },
    wrongPrice: { slot: "date", answer: "Nineteen-and-... what does it matter? Coffee's a nickel." },
    unison: { slot: "small", answer: "\"We don't feel the cold,\" all three say together." },
    knowsTooMuch: { slot: "date", answer: "It's the fifth night, {player}. You've done well. Mostly." },
    default: { slot: "date", answer: "It's... late. Isn't it always late?" }
  };

  // Required at New Game. No built-in name: an empty or missing playerName throws.
  function requirePlayerName(opts) {
    const n = opts && opts.playerName;
    if (typeof n !== "string" || !n.trim()) {
      throw new Error("playerName is required (no default). The player must enter a name at New Game.");
    }
    return n.trim();
  }

  function generateRun(seedIn, opts) {
    opts = opts || {};
    const data = opts.monsters && opts.chores ? { monsters: opts.monsters, chores: opts.chores } : loadDefaults();
    const seed = normSeed(seedIn === undefined ? newSeed() : seedIn);
    const r = R(seed);
    const weights = (opts.director && opts.director.archetypeWeights) || {};
    const player = requirePlayerName(opts);
    const intro = data.monsters.tellNightIntro;
    const ARCH = data.monsters.archetypes;
    const stock = data.chores.stock;
    const used = new Set();
    const runTag = seed.toString(36);

    // Regulars: 3 per run, each with a usual order and a usual time. They anchor the mimic on N4.
    const regulars = [];
    const regOcc = r.shuffle(["miner", "trucker", "farmer", "retiree", "nurse", "preacher"]).slice(0, 3);
    for (let i = 0; i < 3; i++) {
      const p = makePerson(r, used, regOcc[i]);
      regulars.push({ regularId: `reg-${i + 1}`, ...p, usualSkus: OCC[regOcc[i]].usual.slice(), usualMinute: r.int(20, 420), spouse: r.pick(FIRST_F), memory: r.pick(MEMORIES), nickname: r.pick(["kid", "son", "hon", "chief", "partner"]) });
    }

    const nights = [];
    const archUseCount = {};
    for (let n = 1; n <= 5; n++) {
      const rule = RAMP[n];
      const count = r.int(rule.count[0], rule.count[1]);
      let mCount = r.int(rule.monsters[0], rule.monsters[1]);
      if (n === 5) mCount = Math.min(mCount, count - 2);
      const subtle = rule.subtle;
      const available = (m) => m.nightRange[0] <= n && n <= m.nightRange[1] && !m.boss;
      const usableTells = (m) => m.tells.filter(t => !t.redHerring && intro[t.type] <= n && (n > 1 || t.type === "observe"));

      // --- pick monster archetypes (weighted by director, novelty, and ramp requirements) ---
      let picks = null;
      for (let attempt = 0; attempt < 200 && !picks; attempt++) {
        const slots = [];
        if (rule.boss) slots.push(ARCH.find(m => m.boss));
        const needMimic = rule.mimic;
        let pool = ARCH.filter(m => available(m) && usableTells(m).length);
        if (needMimic) { const mim = r.weighted(pool.filter(m => m.canMimicRegulars), m => (weights[m.id] || 1) * m.weight); slots.push(mim); }
        while (slots.length < mCount) {
          const cand = pool.filter(m => !slots.includes(m));
          slots.push(r.weighted(cand, m => (weights[m.id] || 1) * (m.weight || 1) / (1 + (archUseCount[m.id] || 0))));
        }
        const types = new Set(slots.flatMap(m => usableTells(m).map(t => t.type)));
        const okNeed = rule.need.every(req => Array.isArray(req) ? req.some(t => types.has(t)) : types.has(req));
        if (okNeed) picks = slots;
      }
      picks.forEach(m => archUseCount[m.id] = (archUseCount[m.id] || 0) + 1);

      // --- arrival schedule: spread over 22:00-06:00, boss after 04:00, nothing after 05:40 ---
      const span = 460, gap = Math.floor(span / count);
      let minutes = [];
      for (let i = 0; i < count; i++) minutes.push(Math.min(455, 8 + i * gap + r.int(0, Math.max(1, gap - 15))));
      // Which slots are monsters: shuffle, but the boss takes a post-04:00 slot.
      let order = r.shuffle([...Array(count).keys()]);
      let monsterSlots = order.slice(0, mCount);
      if (rule.boss) {
        const late = [...Array(count).keys()].filter(i => minutes[i] >= 360);
        if (!late.length) minutes[count - 1] = r.int(365, 420);
        const bossSlot = late.length ? r.pick(late) : count - 1;
        monsterSlots = [bossSlot, ...monsterSlots.filter(s => s !== bossSlot)].slice(0, mCount);
      }
      // N1-N3: two regulars per night (each regular is seen twice before the N4 mimic can wear one)
      const regTonight = n <= 3 ? [regulars[(2 * (n - 1)) % 3], regulars[(2 * (n - 1) + 1) % 3]] : [];
      const seenRegs = regulars.filter(g => g.seenNights && g.seenNights.length);

      const customers = [];
      let mi = 0;
      for (let i = 0; i < count; i++) {
        const isMonster = monsterSlots.includes(i);
        let arch = null;
        if (isMonster) { arch = rule.boss && i === monsterSlots[0] ? picks[0] : picks[(rule.boss ? 1 : 0) + (mi++)]; if (!arch) arch = picks[picks.length - 1]; }
        let p, lineage = { role: "procedural" }, usual = null, ctxExtra = {};
        let mimicOf = null;
        const already = customers.filter(c => c.lineage.role === "mimic").map(c => c.lineage.sourceRegularId);
        const wantsMimic = isMonster && arch.canMimicRegulars && (arch.sex === "asSource" ||
          ((rule.mimic || arch.boss) && !already.length && !picks.some(m => m.sex === "asSource")));
        const mimicPool = (seenRegs.length ? seenRegs : regulars).filter(g => !already.includes(g.regularId));
        if (wantsMimic && mimicPool.length) {
          mimicOf = r.pick(mimicPool);
          p = { name: mimicOf.name, pron: mimicOf.pron, traits: { ...mimicOf.traits, temperament: "friendly" } };
          lineage = { role: "mimic", sourceRegularId: mimicOf.regularId, note: `Wears ${mimicOf.name}. Contrast with N1-3: usual order ${mimicOf.usualSkus.join("+")}, calls you ${mimicOf.nickname}, talks about ${mimicOf.spouse}.` };
          usual = null; // mimic orders wrong
        } else if (!isMonster && regTonight.length) {
          const g = regTonight.shift();
          p = g; usual = g.usualSkus; (g.seenNights = g.seenNights || []).push(n);
          lineage = { role: "source", regularId: g.regularId };
        } else p = makePerson(r, used, null, isMonster && (arch.sex === "m" || arch.sex === "f") ? arch.sex : null);
        if (isMonster && arch.sex === "group") p = { ...p, name: "The " + p.name.split(" ")[1] + " children", pron: { they: "they", them: "them", their: "their", They: "They", Their: "Their" } };
        const occ = p.traits.occupation;
        const ctx = { name: p.name, fullname: p.name, usual: "", spouse: p.spouse || r.pick(FIRST_F), PLAYER: player, playerName: player,
          regName: mimicOf ? mimicOf.name : "", regUsual: mimicOf ? sayList(mimicOf.usualSkus, stock) : "", regNick: mimicOf ? mimicOf.nickname : "", regSpouse: mimicOf ? mimicOf.spouse : "", memory: (p.memory || r.pick(MEMORIES)), year: "2005", player, ...p.pron };
        const needs = makeNeeds(r, occ, stock, usual);
        if (lineage.role === "mimic") needs.splice(0, needs.length, { sku: "cigarettes", name: "PACK OF... THE RED ONES", qty: 1, price: 3.5, substitute: false, wrongUsual: true });
        // {usual}: regulars say their usual order; everyone else says a concrete item from tonight's needs (never "the usual")
        ctx.usual = lineage.role === "mimic" ? "a pack of... the red ones" : sayList(usual || needs.map(x => x.sku), stock);

        // tells
        let tells = [];
        if (isMonster) {
          const avail = r.shuffle(usableTells(arch));
          const k = Math.min(avail.length, r.int(rule.tellsPerMonster[0], rule.tellsPerMonster[1]));
          // Ramp-required types first so the night actually introduces them
          const req = rule.need.flat();
          avail.sort((a, b) => (req.includes(b.type) ? 1 : 0) - (req.includes(a.type) ? 1 : 0));
          tells = avail.slice(0, Math.max(1, k)).map(t => ({ ...t, id: `${slug(p.name)}-${t.id}`, archetypeTell: t.id, obvious: fill(t.obvious, ctx), subtle: fill(t.subtle, ctx) }));
        }
        const wantHerring = !isMonster && (rule.herrings === "allHumans" || false);
        customers.push({ _i: i, isMonster, arch, p, lineage, needs, tells, ctx, wantHerring, minute: minutes[i] });
      }
      // herrings on humans (N3+ guaranteed count; never on the source regular in N1)
      if (rule.herrings !== "allHumans") {
        const humans = r.shuffle(customers.filter(c => !c.isMonster && c.lineage.role !== "source"));
        const h = r.int(rule.herrings[0], rule.herrings[1]);
        humans.slice(0, h).forEach(c => c.wantHerring = true);
      }
      for (const c of customers) if (c.wantHerring) {
        const opts2 = HERRING.filter(hh => intro[hh.type] <= n);
        const hh = r.pick(opts2);
        const qty = r.int(12, 24);
        c.tells.push({ id: `${slug(c.p.name)}-herring-${hh.type}`, type: hh.type, redHerring: true, location: hh.type === "camera" ? "office-crt" : "counter", requiresProximity: false, sanityCost: 0, obvious: fill(hh.obvious, { ...c.ctx, qty }), subtle: fill(hh.subtle, { ...c.ctx, qty }) });
      }

      const out = customers.map((c, k) => {
        const p = c.p, occ = p.traits.occupation;
        const monsterTalk = c.isMonster ? c.tells.filter(t => t.type === "talk").map(t => { const mt = MONSTER_TALK[t.archetypeTell] || MONSTER_TALK.default; return { slot: mt.slot, answer: fill(mt.answer, c.ctx) }; }) : null;
        const look = c.isMonster ? (subtle ? c.arch.appearanceCues.subtle : c.arch.appearanceCues.obvious) : "";
        const appearance = `${p.traits.build[0].toUpperCase() + p.traits.build.slice(1)} ${p.traits.sex === "f" ? "woman" : "man"} in ${p.pron.their} ${p.traits.ageBand}, ${OCC[occ].look}. ${p.pron.They} ${p.traits.quirk}.${look ? " " + look : ""}`;
        const dwell = c.isMonster && c.tells.some(t => t.type === "delayed-bathroom") ? r.int(14, 24) : r.int(4, 12);
        const route = ["door", ...r.shuffle(["aisle", "cooler", "aisle"]).slice(0, r.int(1, 2)), ...(r.chance(0.2) || c.tells.some(t => t.type === "delayed-bathroom") ? ["bathroom"] : []), "counter", "door", "pumps"];
        const mstart = Math.max(MOOD_MIN, Math.min(MOOD_MAX, TEMPER[p.traits.temperament].start + r.int(-1, 1)));
        const id = `r${runTag}-n${n}-c${k + 1}-${slug(p.name)}`;
        return {
          id, night: n, order: k + 1,
          arrivalWindow: { earliest: fmt(Math.max(0, c.minute - 10)), latest: fmt(Math.min(470, c.minute + 10)) },
          arrivalTime: fmt(c.minute), dwellMinutes: dwell, route,
          name: p.name, isMonster: c.isMonster, boss: !!(c.arch && c.arch.boss),
          archetype: c.isMonster ? c.arch.id : occ,
          traits: { ...p.traits }, appearance,
          vehicle: c.isMonster && c.tells.some(t => /noRig|noParentCar|camOnly/.test(t.archetypeTell || "")) ? "none" : OCC[occ].vehicle,
          needs: c.needs, purchase: { item: c.needs.map(x => x.name.toUpperCase()).join(" + "), money: r.pick(["EXACT CHANGE", "A FIVE", "A TEN", "QUARTERS"]), sale: +c.needs.reduce((s, x) => s + x.price * x.qty, 0).toFixed(2) },
          mood: { start: mstart, current: mstart, min: MOOD_MIN, max: MOOD_MAX, rules: "MOOD_RULES" },
          dialogue: dialogueFor(r, p, c.ctx, monsterTalk),
          tells: c.tells.map(({ archetypeTell, ...t }) => t),
          lineage: c.lineage,
          cameraCaption: c.isMonster
            ? { obvious: `CAM 2: ${p.name} at the counter. ${c.arch.appearanceCues.obvious}`, subtle: `CAM 2: a customer at the counter. ${c.arch.appearanceCues.subtle}` }
            : { obvious: `CAM 2: ${p.name} at the counter, ${OCC[occ].look}. The timestamp holds.`, subtle: `CAM 2: a customer, ${p.traits.build}. The DVR likes ${p.pron.them} fine.` }
        };
      });
      nights.push({ night: n, subtle, sheriffSlow: rule.sheriffSlow || false, sheriffCallMinutes: n === 5 ? 30 : 20, powerFlicker: !!rule.powerFlicker, delivery: n >= 2 ? "01:00" : null, customers: out });
    }
    return { genVersion: GEN_VERSION, seed, seedLabel: typeof seedIn === "string" ? seedIn : String(seed), directorApplied: Object.keys(weights).length > 0, regulars: regulars.map(g => ({ regularId: g.regularId, name: g.name, occupation: g.traits.occupation, usualSkus: g.usualSkus, nickname: g.nickname, spouse: g.spouse, usualTime: fmt(g.usualMinute) })), nights };
  }

  // Stable fingerprint of a run's content (ignores seed and ids), used to prove runs differ.
  function fingerprint(run) {
    return run.nights.map(n => n.customers.map(c => `${c.name}|${c.archetype}|${c.arrivalTime}|${c.needs.map(x => x.sku).join(",")}|${c.tells.map(t => t.type).join(",")}`).join(";")).join("#");
  }

  return { GEN_VERSION, SEED_KEY, RAMP, MOOD_RULES, OCC, SAY, sayItem, sayList, mulberry32, hashSeed, normSeed, newSeed, storeSeed, loadSeed, generateRun, requirePlayerName, fingerprint, moodStep };
})();
export const generateRun = GSGen.generateRun;
export const requirePlayerName = GSGen.requirePlayerName;
export const fingerprint = GSGen.fingerprint;
export const GEN_VERSION = GSGen.GEN_VERSION;
export const normSeed = GSGen.normSeed;
export { GSGen };
