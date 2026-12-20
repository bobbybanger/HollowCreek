// Randomized casual counter chat (Bobby, Dec 19 2026): the TALK sheet no longer shows the same three questions every time.
// Each customer visit draws a fresh set of 4 casual small-talk options from a pool of topics; options used earlier in the
// shift are avoided where possible, and already-asked options drop out for that customer. Answers depend on who is talking:
// humans answer like rural Georgia folks in October 2005; monsters answer with subtle tells tied to their creature type
// (or archetype for monsters without a creature). The three authored prompts (small / where / date) stay in the pool and keep
// their authored answers, and the existing talk-tell reveals in Game.ask are unchanged.

export const CASUAL_TOPICS = {
  weather: [
    { id: 'small', prompt: 'Cold one tonight, huh?' },
    { id: 'rain', prompt: 'That rain ever gonna let up?' },
    { id: 'fog', prompt: 'Fog get thick out on the road?' },
    { id: 'wind', prompt: 'Wind picking up out there?' } ],
  road: [
    { id: 'route9', prompt: 'How\'s Route 9 tonight?' },
    { id: 'bridge', prompt: 'Creek bridge still washed out on the low side?' },
    { id: 'far', prompt: 'You come far tonight?' } ],
  late: [
    { id: 'where', prompt: 'Where you headed this late?' },
    { id: 'lateout', prompt: 'What\'s got you out this late?' },
    { id: 'waiting', prompt: 'Anybody waiting up for you?' } ],
  buy: [
    { id: 'find', prompt: 'Find everything you were after?' },
    { id: 'usual', prompt: 'You want your usual, or trying something new?' } ],
  radio: [
    { id: 'radio', prompt: 'You hear anything good on the radio tonight?' },
    { id: 'song', prompt: 'They keep playing that same old song, you notice?' } ],
  town: [
    { id: 'local', prompt: 'You from around Hollow Creek?' },
    { id: 'diner', prompt: 'Diner still serving this late?' },
    { id: 'church', prompt: 'You make it to church Sunday?' } ],
  self: [
    { id: 'name', prompt: 'I\'m sorry, remind me your name?' },
    { id: 'doing', prompt: 'How\'s your night treating you?' },
    { id: 'look', prompt: 'You doing all right? You look a little tired.' } ],
  time: [
    { id: 'date', prompt: 'Settle a bet for me. What year is it, and who\'s president?' },
    { id: 'day', prompt: 'What day is it today, anyway? Nights run together in here.' },
    { id: 'clock', prompt: 'You got the time? That clock over the coffee never runs right.' } ]
};
export const CASUAL_ALL = Object.entries(CASUAL_TOPICS).flatMap(([topic, list]) => list.map(o => ({ ...o, topic })));
export const AUTHORED_IDS = new Set(['small', 'where', 'date']);
const TOPIC_KEYS = Object.keys(CASUAL_TOPICS);

// small deterministic PRNG so a seeded QA run (?seed=) draws the same options
function rngFrom(seed){ let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(s){ let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const pick = (arr, r) => arr[Math.floor(r() * arr.length)];
function shuffle(arr, r){ const a = arr.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/** Draw the options for one opening of the TALK sheet.
 *  mem = { shift:Set(ids offered this shift), visits:Map(customerId -> { offered:Set, n }) } kept on the Game. */
export function drawCasualOptions(c, mem, { night = 1, count = 4, seed = null } = {}){
  const v = mem.visits.get(c.id) || { offered: new Set(), asked: new Set(), n: 0 };
  mem.visits.set(c.id, v); v.n++;
  const r = seed != null ? rngFrom(hash(`${seed}|${night}|${c.id}|${v.n}`)) : Math.random;
  const asked = id => v.asked.has(id) || !!(c.asked && c.asked[id]);
  const fresh = CASUAL_ALL.filter(o => !asked(o.id));
  const topics = shuffle(TOPIC_KEYS, r);
  const out = [], usedTopics = new Set();
  const take = pred => {
    for (const t of topics){
      if (out.length >= count) return;
      if (usedTopics.has(t)) continue;
      const cands = shuffle(fresh.filter(o => o.topic === t && !out.includes(o) && pred(o)), r);
      if (cands.length){ out.push(cands[0]); usedTopics.add(t); }
    }
  };
  take(o => !mem.shift.has(o.id) && !v.offered.has(o.id));   // never offered this shift
  take(o => !v.offered.has(o.id));                           // not offered to this customer yet
  take(() => true);                                          // anything not asked yet
  // one of the three authored prompts is kept in most draws so the classic tell checks stay reachable
  if (!out.some(o => AUTHORED_IDS.has(o.id))){
    const au = shuffle(fresh.filter(o => AUTHORED_IDS.has(o.id)), r)[0];
    if (au && out.length){ out[out.length - 1] = au; }
  }
  for (const o of out){ mem.shift.add(o.id); v.offered.add(o.id); }
  return shuffle(out, r);
}
export function markAsked(c, mem, id){ const v = mem.visits.get(c.id); if (v) v.asked.add(id); }

/* ---------------- answers ---------------- */
const H = {
  small: ["Cold? Nah, this is jacket weather. Wait till January.", "Little nippy. Truck heater quit on me back in August, figures.", "Mm-hm. My knees knew it before the radio did."],
  rain: ["Radio says it clears by morning. Radio says a lot of things.", "Been on and off since supper. My yard's a swamp.", "Hope so. I left the wash on the line like a fool."],
  fog: ["Thick down by the creek, thin up on the hill. Always is.", "Some. Kept it slow coming past the bottoms.", "Not too bad. Worst part's the deer this time of year."],
  wind: ["Yeah, heard it banging the screen door all evening.", "Blowing leaves across 9 like crazy. Had to use the wipers.", "Bit. Supposed to turn colder behind it."],
  route9: ["Fine, 'cept the pothole by the feed store. County won't fix it.", "Quiet. Saw one pulpwood truck and a deputy sitting dark.", "Slow. Somebody's cows got out again past the mile marker."],
  bridge: ["Low side's still got the barricade, yeah. Go around by the church road.", "They patched it in September. Still rattles when you cross.", "Wouldn't know, I come the other way."],
  far: ["Just from town. Could've walked it, if I was twenty.", "Came over from the county line. Long drive for cigarettes.", "Not far. Live up past the water tower."],
  where: ["Home. Bed. That's the plan, anyway.", "Back to the house. Early start tomorrow.", "Heading on up the road. Got people expecting me."],
  lateout: ["Couldn't sleep. Figured I'd get gas and quit thinking about it.", "Got off late. Boss don't care what time it is.", "Ran out of milk. Ain't that always the way."],
  waiting: ["Just the dog, and he's mad about it.", "My wife. She'll be up with the porch light on.", "Nobody. Kind of nice, honestly."],
  find: ["Got it. Y'all moved the bread, though.", "Yeah. Coffee's fresh? Good.", "Mostly. Out of the good jerky again, huh."],
  usual: ["Usual. Don't fix what ain't broke.", "Trying something new. Doctor says cut back on the coffee.", "Whatever's cheapest, tonight."],
  radio: ["WGHC's playing the oldies. Fine by me.", "Mostly static past the creek. Same as ever.", "Talk radio. Some fella yelling about football."],
  song: ["Ha. Yeah, third time tonight. DJ must be asleep.", "Didn't notice. Had the windows down and the heat up.", "Probably a scratched CD. They play those till they die."],
  local: ["Born and raised. Went to school with half this town.", "Moved here from Macon a few years back. Still 'the new folks.'", "Just passing through, but I've stopped here before."],
  diner: ["Miss Dess keeps the coffee on late, yeah.", "Closed at ten on weeknights now. Shame.", "Think so. Truckers keep it going."],
  church: ["Sure did. Sat in the back so I could slip out early.", "Meant to. Don't tell my mama.", "Every Sunday. Mama would have my hide if I didn't."],   // ordinary Southern idiom, not a creature tell
  name: ["{first}. You asked me that last time, too.", "{first} {last}. Same as on my license.", "It's {first}. Long night, huh?"],
  doing: ["Can't complain. Well, I could, but nobody'd listen.", "Tired, but that's the job.", "Better now I'm somewhere warm."],
  look: ["I'm fine, hon. Just a long day.", "Do I? Thanks a lot.", "Yeah, I'm all right. Appreciate you asking."],
  date: ["2005, last I checked. Bush. You lose a day back here?", "It's '05. October. Why, you miss a birthday?", "Two thousand five. Don't make me feel old."],
  day: ["{dow}. Pretty sure. Let me think... yeah, {dow}.", "{dow}, all day.", "It's {dow}. I know 'cause it's trash day tomorrow... or was that yesterday."],
  clock: ["Quarter past something. My watch says so.", "Late. That's all I know.", "About {time}. Give or take." ]
};

// monster tells by flavour. Each is subtle: an observant player can spot it, nobody announces it.
const M = {
  echo: { // delayed / repeated phrasing
    small: ["Cold one. Cold one tonight, huh. Yes."], rain: ["Let up. Let up. It'll let up."], route9: ["Route 9. Route 9 tonight is... fine. Fine."],
    where: ["Headed. Headed where you headed."], name: ["Your name. Remind me your name."], day: ["What day. What day is it. It's the same day."],
    doing: ["Treating me. Treating me fine. Fine."], find: ["Everything. Found everything. Everything."], _default: ["{echo}"] },
  wet: { // drowned / creek
    small: ["Cold. I don't feel the cold so much anymore."], rain: ["The water always lets up. Then it comes back."], fog: ["Thick. It comes up off the water."],
    bridge: ["The creek's higher than they think."], lateout: ["I was down by the water."], waiting: ["They stopped waiting a long time ago."],
    look: ["Do I look tired? My hair's just wet."], local: ["I know the creek better than the town."], _default: ["It's damp out. It's always damp."] },
  decade: { // wrong decade
    date: ["'52, isn't it? Eisenhower's the man.", "It's 1953. Why, what year do you think it is?"], day: ["It's Thursday. It's always Thursday when I make my calls."],
    radio: ["The radio plays the war news and the ball game. Same as always."], route9: ["Route 9? It's still gravel past the mill, far as I know."],
    clock: ["My watch stopped. Doesn't matter."], usual: ["Whatever's a nickel."], _default: ["Same as it was last time I came through. Years back."] },
  count: { // off-by-one / counting
    find: ["Three things. No. Four."], clock: ["It's one minute to. Always one minute to."], day: ["The eighth day. No, the one before."],
    far: ["Twelve miles. Eleven. Twelve."], waiting: ["Two. There's two waiting."], _default: ["That's the fourth time tonight. Or the fifth."] },
  static: {
    radio: ["The radio? I hear it fine. I hear it from inside."], song: ["It isn't a song. It's the part between songs."], name: ["It's... [a hiss] ...you know it."],
    small: ["Cold. Can you hear that? The buzzing?"], _default: ["Sorry. Say that again. Say it again."] },
  mirror: {
    name: ["Names are for people who get looked at."], look: ["Don't look at me too long."], local: ["I'm from wherever you're looking from."],
    _default: ["You'd see better in the glass than I would."] },
  polite: { // too-neat rehearsed cheerfulness
    small: ["A lovely evening. Truly lovely. Thank you for asking, friend."], waiting: ["Everyone is waiting for someone. How kind of you to ask."],
    name: ["You may call me whatever makes you comfortable."], doing: ["Wonderfully well. And you? You look well. You look very well."],
    where: ["Where I'm invited. One hopes to be invited."], _default: ["How thoughtful of you to ask. Everything is exactly as it should be."] },
  memory: { // mimic: wrong memories
    name: ["You know me. You know my name."], local: ["Always been here. You remember.", "I'm from... here. Same as you."],
    usual: ["The usual. What is the usual?"], waiting: ["Mabel. She leaves the light on. That's right, isn't it?"], church: ["Sunday. I went. I think I went."],
    _default: ["Same as last time. You remember last time."] },
  still: { // no breath, no life in it
    small: ["Cold. Yes."], look: ["I am fine. I am always fine."], doing: ["Waiting."], clock: ["It is the time it is."],
    radio: ["I do not listen to the radio."], _default: ["Yes.", "No.", "The same."] },
  animal: { // the Yard Dog's person
    waiting: ["Just him. He isn't mine. He follows me."], local: ["I've been around. He came with me, I guess."], look: ["Don't mind him staring. He does that."],
    _default: ["He won't stop looking at you. Sorry."] },
  lure: { // voices that want you off your post
    where: ["Out back. Come see."], lateout: ["Somebody's calling you from out by the pumps."], waiting: ["They're waiting for you. Out there."],
    _default: ["Come on out. Just for a minute."] },
  angle: { // geometry wrong
    look: ["Do I?"], doing: ["Fine. Fine."], _default: ["Hm."] },
  shadow: {
    small: ["Could be colder. Could be darker."], look: ["The lights in here are too bright."], doing: ["Staying out of the light."],
    _default: ["Mind if it stays dim in here?"] },
  name: {
    name: ["You know my name. I know yours."], local: ["Everybody here knows everybody. Don't they, {first}?"], doing: ["Better now that I've seen you."],
    _default: ["You already know. You wrote it down."] },
  child: {
    name: ["I don't have one."], waiting: ["Mama's at the church by the water."], where: ["Inside. If you say I can."], local: ["I'm from here."],
    _default: ["Can I come in?"] },
  sweet: {
    find: ["The sweet stuff. All of it."], usual: ["Something sweet. A whole tray, if you've got it."], doing: ["Hungry."],
    _default: ["You got anything sweet?"] },
  watched: { // Between-the-Lights, if it ever talks
    route9: ["Quiet. I've been sitting out there a while."], _default: ["I've been watching."] },
  borrow: { // Slipped Skin: wearing someone badly
    day: ["Yesterday? I don't... what did I say yesterday?"], church: ["I was somewhere. Ask somebody else."], name: ["You know who I am."],
    _default: ["It's late. I have to be gone before light."] },
  haint: {
    church: ["Not that door. Not the blue one."], local: ["From the low side, past the water."], _default: ["Some doors I don't go through."] },
  visitor: { // Creep-Up
    doing: ["Waiting. Go on, check your stock. I'll wait."], find: ["Take your time. Look away, I'll be here."], _default: ["Go ahead. I'll wait right here."] },
  cold: {
    small: ["Cold doesn't bother me."], look: ["Tired? No. I don't get tired."], doing: ["The same as every night."], _default: ["Fine. Everything's fine."] }
};
const TYPE_FLAVOUR = {
  'skipping-record': 'echo', 'mockingbird': 'echo', 'drowned-hitcher': 'wet', 'creek-chill': 'wet', 'old-clock': 'decade', 'static-man': 'static',
  'one-in-the-glass': 'mirror', 'borrowed-face': 'memory', 'somebodys-cousin': 'memory', 'the-tally': 'count', 'book-keeper': 'count', 'company-smile': 'polite',
  'toll-man': 'polite', 'name-taker': 'name', 'stone-still': 'still', 'yard-dog': 'animal', 'porch-whisper': 'lure', 'crooked-man': 'angle',
  'long-shadow': 'shadow', 'lost-lamb': 'child', 'sweet-tooth': 'sweet', 'between-the-lights': 'watched', 'slipped-skin': 'borrow', 'haint': 'haint',
  'creep-up': 'visitor', 'barefoot-pilgrim': 'wet', 'second-shift': 'memory' };
const ARCH_FLAVOUR = { 'salesman-from-1952': 'decade', 'drowned-woman': 'wet', 'mimic-regular': 'memory', 'the-gentleman': 'polite', 'kid-in-mask': 'echo' };
export function monsterFlavour(c){ return (c.creature && TYPE_FLAVOUR[c.creature.type]) || ARCH_FLAVOUR[c.archetype] || 'cold'; }

const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function fill(t, c, ctx){ const parts = String(c.name || '').replace(/^(Rev\.|Mr\.|Mrs\.|Miss)\s+/, '').split(/\s+/);
  const night = ctx.night || 1; const dow = DOW[(3 + night) % 7];   // night 1 = Thursday Oct 27 2005
  return t.replace(/\{first\}/g, parts[0] || 'Friend').replace(/\{last\}/g, parts.slice(1).join(' ') || parts[0] || '')
    .replace(/\{dow\}/g, dow).replace(/\{time\}/g, ctx.time || 'midnight').replace(/\{echo\}/g, () => { const p = String(ctx.prompt || 'That').replace(/["?.,!]/g, '').trim(); return p + '. ' + p + '.'; }); }

/** Answer for a casual option. Returns null for an authored prompt's first asking so the caller keeps the authored line. */
export function casualAnswer(c, opt, ctx = {}, mem = null){
  const r = Math.random;
  let pool;
  if (c.isMonster){
    const f = M[monsterFlavour(c)] || M.cold;
    pool = f[opt.id] || f._default;
    // monster consistency: same customer + option always answers the same way within a visit
    const i = hash(`${c.id}|${opt.id}`) % pool.length;
    return { text: fill(pool[i], c, { ...ctx, prompt: opt.prompt }), tell: true };
  }
  pool = H[opt.id] || H.doing;
  // humans are consistent: remember the answer they gave to this option
  const key = `${c.id}|${opt.id}`;
  if (mem && mem.answers.has(key)) return { text: mem.answers.get(key), tell: false };
  const text = fill(pick(pool, r), c, ctx);
  if (mem) mem.answers.set(key, text);
  return { text, tell: false };
}
