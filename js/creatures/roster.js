// Creatures batch 2 (Dec 19, 2026): placement of all 27 approved creature types (docs/handoff/CREATURES.md §1, §9, §10).
// Pure data + small helpers, no DOM. Places are encounter points; "test" places exist so every type can be spawned and
// checked in test mode (?test) while Act III stays hidden from players.

// Act I story monsters (data/customers3d.json isMonster) -> creature type, by what their authored tells show.
export const ACT1_MAP = {
  'n1-c3-walter-hale': 'skipping-record',
  'n2-c3-curtis-hall': 'static-man',
  'n2-c6-hank-loomis': 'between-the-lights',
  'n3-c2-clara-whitlock': 'drowned-hitcher',
  'n3-c5-vic-harlan': 'long-shadow',
  'n3-c7-june-calder': 'mockingbird',
  'n4-c1-earl-hodge-mimic': 'borrowed-face',
  'n4-c5-ellis-calhoun': 'old-clock',
  'n4-c6-vivian-lyle': 'slipped-skin',
  'n5-c2-helen-reeve': 'name-taker',
  'n5-c4-loyd-osterman': 'the-tally',
  'n5-c5-ivy-quinn': 'one-in-the-glass',
  'n5-c6-the-gentleman': 'lost-lamb'
};
// Endless / Graveyard generated monsters: the 17 archetypes -> types (CREATURES.md §9 table).
export const ARCH_MAP = {
  'pressed-salesman': 'skipping-record', 'drowned-hitcher': 'drowned-hitcher', 'static-man': 'static-man', 'glass-widow': 'one-in-the-glass',
  'hollow-regular': 'borrowed-face', 'long-shadow': 'long-shadow', 'barefoot-pilgrim': 'barefoot-pilgrim', 'cold-caller': 'porch-whisper',
  'sweet-tooth': 'sweet-tooth', 'lot-lurker': 'between-the-lights', 'restroom-tenant': 'slipped-skin', 'echo-trucker': 'mockingbird',
  'choir-children': 'lost-lamb', 'breaker-eater': 'long-shadow', 'toll-man': 'toll-man', 'shelf-crawler': 'the-tally', 'night-manager': 'second-shift'
};
// Types that may fill an Endless monster whose archetype is not in the table, by the night it is allowed from.
export const ENDLESS_POOL = ['the-tally','sweet-tooth','skipping-record','stone-still','company-smile','mockingbird','crooked-man','creep-up','book-keeper','somebodys-cousin'];

// Ambient visitors outside the counter queue. where: 'lot' (station lot), 'store' (inside the store, test gallery),
// 'a2lot' (Act II lot after dark), 'a3lot' (Act III night lot), 'a3town' (Act III daytime town).
// rig: chars2k rig. from/to: [x, z]. tells at 1.2 s / 4 s in view (signature first).
export const AMBIENT = {
  'barefoot-pilgrim': { where: 'a2lot', rig: 'male-trucker', from: [-15, 24], to: [-8.5, 14.5], home: [-16, 26] },
  'creek-chill':      { where: 'a3lot', rig: 'female-denim', from: [9.5, 22.5], to: [7.6, 13.6], home: [12, 26] }
};

// The test gallery: every type can be spawned on the station lot in test mode with ?test&creature=<id>.
export const GALLERY = {
  from: [-12, 21], to: [-6.5, 15.5], home: [-15, 25],
  rigs: { 'lost-lamb': 'female-tracksuit', 'sweet-tooth': 'male-hoodie', 'yard-dog': 'female-denim', 'second-shift': 'male-clerk', 'toll-man': 'male-trucker' }
};

// Escalation (§3 bold timer): boldAfterMin shrinks 15% per night after the type's first night, and 10% per Act III debt point above 4.
export function boldMinutes(T, night = 1, debt = 0){
  const base = (T && T.boldAfterMin) || 60; const since = Math.max(0, (night || 1) - ((T && T.firstNight) || 1));
  const d = Math.max(0, (debt || 0) - 4);
  return Math.max(8, base * Math.pow(0.85, since) * Math.pow(0.9, d));
}
