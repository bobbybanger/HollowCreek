// Death + aftermath pools, and the content rules that police them.
// Content rules (owner decisions, design/DECISIONS.md #1, #5, #11):
//   - Getting caught is instant death: no "woke up at the register", blackout, or survived-being-caught content anywhere.
//   - Gore may be explicit for ADULT deaths and aftermath (Settings: Explicit default / Implied).
//   - Anything involving the Choir (children) stays IMPLIED in both settings. Child victims are implied too.
// Vars: #playerName#, #victim#, #sheriff#.

/** Monster's last words as it kills an adult player (intent 'death', gore: 'explicit'). */
export const DEATH_EXPLICIT = [
  'Hold still, #playerName#. The throat is the quiet way.', 'I\'ll open you along the seam, like a feed sack.',
  'Your blood is so warm. Nobody ever says how warm.', 'Don\'t scream. It only fills your lungs with blood.',
  'I\'ll wear your face to the morning shift.', 'Your ribs come apart easier than the register drawer.',
  'Shh. I\'ll be quick with the spine.', 'All that blood on the linoleum. You mopped for nothing.',
  'I\'ve wanted your insides since Thursday.', 'Let me in. All the way in, under the skin.',
];
/** Death-screen / logbook narration for an adult player (narrate('death')). */
export const DEATH_NARRATION_EXPLICIT = [
  'It takes you by the jaw and pulls until something gives. The last thing you hear is the coffee maker gurgling.',
  'Your blood sheets across the counter and runs into the open register drawer, pooling over the quarters.',
  'It opens you from collarbone to belt. Steam comes off your insides under the fluorescent tubes.',
  'Teeth close on your throat. CAM 2 records the rest, without sound.',
  'It folds you backward over the counter. Your spine goes like kindling.',
  'It drags you into the back room by the ankle. The mop bucket fills, and not with water.',
  'Your scream stops halfway, when your throat does.',
  'By sunup the deputies are photographing what\'s left of you in three different aisles.',
];
/** A human telling the player about an adult victim the next night (intent 'aftermath'). */
export const AFTERMATH_EXPLICIT = [
  'They found #victim# in the lot. Throat torn clean out, they said. #sheriff# threw up behind his cruiser.',
  '#victim#\'s truck was still running. What was left of #victim# was spread across the bench seat.',
  'Radio said they pulled #victim# out of Miller\'s Pond. Skinned, they\'re saying. Lord help us.',
  'Deputies hosed blood off the pumps half the morning. That was #victim#.',
  'They knew it was #victim# by the wedding ring. There wasn\'t enough face left to tell.',
  'Somebody found #victim#\'s arm in the ditch on Route 9. Just the arm.',
  'The coroner told my cousin #victim# was opened up like a deer in season.',
  '#victim# was hanging in the tipple by morning. The crows got there before #sheriff# did.',
];

/** Implied versions (gore: 'implied', child victims, and any fallback). */
export const DEATH_IMPLIED = [
  'Hush now, #playerName#. It won\'t take long.', 'Close your eyes. That\'s better.', 'I\'ll turn the lights off for you.',
  'Nobody will hear, #playerName#. Nobody ever does.', 'It\'s time to go, #playerName#.',
];
export const DEATH_NARRATION_IMPLIED = [
  'The tubes buzz off. When they come back on, the counter is empty.', 'CAM 2 shows the counter, then static, then an empty store.',
  'The coffee maker keeps gurgling long after there\'s no one left to pour it.', 'In the morning, the register is open and the door is unlocked. That\'s all anyone finds.',
];
export const AFTERMATH_IMPLIED = [
  '#victim# didn\'t make it home last night. Nobody\'s saying more than that.', 'They closed the road by #victim#\'s place. #sheriff# won\'t say what they found.',
  'Folks are keeping their kids inside. On account of #victim#.', 'Church is holding a vigil for #victim#. Closed casket, they said.',
  '#victim#\'s car is still in the lot at the diner. Nobody\'s come for it.',
];

/** The Choir (choir-children). ALWAYS implied, never graphic — enforced by lintChoir. */
export const CHOIR_DEATH = [
  'Sing with us, #playerName#. Close your eyes for the last verse.', 'We\'ll hold your hands. All of us at once.',
  'Hush now. It\'s time for the benediction.', 'Mother says we may keep you.', 'One more hymn, and then the dark.',
  'Don\'t be afraid. We\'ll walk you home.',
];
export const CHOIR_NARRATION = [
  'Three small voices begin the hymn. The tubes buzz off. By the second verse, the counter is empty on the tape.',
  'In the morning there\'s only a hymnal on the counter, open to "Abide With Me."',
  'The singing goes on in the dark for a long time. Then it stops, and the store is quiet.',
  'CAM 1 shows four small figures walking back into the treeline. There were three when they came in.',
];
export const CHOIR_AFTERMATH = [
  'They found #victim#\'s car outside the church. Doors open, radio on a hymn. Nobody\'s said anything else.',
  'Folks say the choir van sat outside #victim#\'s place all night. #victim# hasn\'t been seen since.',
  'Preacher won\'t talk about it. Just says #victim# went with the children.', '#victim#\'s house was empty this morning. Somebody\'d left the hymnals open on the table.',
];

// ---------- content rules ----------
/** Explicit-gore vocabulary. Choir-tagged lines and child-victim lines must match none of it. */
export const GORE_TERMS = /\b(blood\w*|bleed\w*|bled|gore|gory|guts?|entrails|intestin\w*|innards|insides|organs?|flesh|skin(ned|ning|s)?|skull\w*|bones?|spine\w*|ribs?|throat\w*|jaw\w*|teeth|tooth|torn|tore|tear(s|ing)?|ripped|rips?|severed|sever\w*|dismember\w*|decapitat\w*|behead\w*|eviscerat\w*|viscera|mangled|maim\w*|corpse\w*|carcass\w*|limbs?|arms? in|scream\w*|wound\w*|gash\w*|stab\w*|slash\w*|gut(ted|ting)|chew\w*|devour\w*|butcher\w*|slaughter\w*|carv(e|ed|ing)|opened up|opened (you|him|her|them|#victim#|\w+) (up|along)|open (you|him|her|them) (up|along)|opens you|wear your face|enough face|drags? you|hanging in the|steam(ing)? off|what('s| was) left)\b/i;
export function lintChoir(text) { const m = String(text).match(GORE_TERMS); return m ? [`gore: ${m[0]}`] : []; }

/** "Getting caught is instant death": nothing may suggest the player survived a catch or blacked out. */
export const CAUGHT_SURVIVAL = /\b(woke|wake|waking|came to|come to|coming to)\b[^.!?]{0,40}\b(register|counter|floor|store|station|back room|alive|behind)\b|\bblack(ed|ing)?[- ]?out\b|\bpassed out\b|\bknock(ed|s)? (you )?(out|cold|unconscious)\b|\bknockout\b|\bunconscious\b|\bsurviv\w* (being |getting |it )?(caught|grabbed|taken|the attack)\b|\bgot away from (it|them|him|her|me|us)\b|\b(let|letting) you (live|go) (last time|before)\b|\bspared you\b|\blast time (it|they|we|I) (caught|had|grabbed) you\b|\byou (got|were) lucky last time\b/i;
export function lintCaught(text) { const m = String(text).match(CAUGHT_SURVIVAL); return m ? [`caught-survival: ${m[0]}`] : []; }

/** Is this NPC a minor? Child victims always get the implied pools. Teens count (when in doubt, imply). */
export function isMinor(x) {
  if (!x || typeof x === 'string') return /^(kid|kid-in-mask|teen)$/.test(x || '');
  return /^(kid|kid-in-mask|teen)$/i.test(x.archetype || '') || /teen|child|kid/i.test((x.traits && x.traits.ageBand) || '') || (Array.isArray(x.tags) && x.tags.includes('minor'));
}

/** Is this NPC (or killer id) part of the Choir? */
export function isChoir(x) {
  if (!x) return false;
  if (typeof x === 'string') return /choir/i.test(x);
  return /choir/i.test(x.archetype || '') || (Array.isArray(x.tags) && x.tags.includes('choir')) || !!(x.lineage && /choir/i.test(x.lineage.group || ''));
}
