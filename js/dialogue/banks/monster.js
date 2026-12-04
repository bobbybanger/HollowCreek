// Monster-only pools. Humans never draw from these (enforced in engine + lintHuman + tests).

export const MONSTER_UNCANNY = {
  1: ['I like your lights.', 'It\'s nice to be looked at.', 'I\'ve been practicing.', 'The road was very long and very short.', 'Everyone was so friendly on the way in.', 'I parked where the others park.', 'I came in out of habit.', 'Your door makes a lovely sound.'],
  2: ['I\'ve watched this window for a long time.', 'You smell like the coffee and the fear.', 'Your heart is very loud, #playerName#.', 'I wore my best face tonight.', 'You don\'t blink enough.', 'I counted the steps to your counter. Fourteen.', 'I know the way to the back room.', 'There are more of us in the rain.'],
  3: ['We know your shift, #playerName#. We know the end of it.', 'You won\'t be the one who locks up.', 'You can stop checking. We\'re all already here.', 'You looked so tired on Thursday. You look more tired now.', 'Let me stand where you stand.', 'The counter is a door, #playerName#.', 'I\'ve been you before.', 'Halloween is a homecoming.'],
};

/** "Knowing a detail they shouldn't": private habits (all of them), other NPCs, previous runs. */
export const MONSTER_KNOWING = {
  habit: {
    camCheck: ["You'll watch me on the little screens after I go. You always do.", "The tape likes me. You'll see.", "Camera two. That's your favorite.", "You do love those tapes."],
    hideBack: ["It's warmer in the back room, isn't it? You spend so long back there.", "The restroom lock doesn't keep anything out.", "You hide well. Not well enough."],
    doorCamp: ["You stand by the door so much. Waiting for someone?", "The door is where you like to be. We know."],
    choreHeavy: ["You mop while we wait. We like your back.", "Such clean floors. Every footprint shows."],
    leaveCounter: ["You leave the register alone so often.", "Someone could stand behind your counter. Someone might."],
    asksTheDate: ["Ask me the year. Go on. You always do.", "I know the president. I studied."],
    talkSpam: ["Ask me about the cold. You ask everyone about the cold.", "You talk to all of us. That's kind.", "Your voice is easy to learn."],
    observeSpam: ["You look at the hands first. Then the eyes.", "Keep looking. I don't mind.", "Stare a little longer, #playerName#."],
    alwaysServe: ["You let people through so quickly.", "You never make us wait.", "You ring up anyone. We noticed."],
    alwaysRefuse: ["You send so many of us away.", "You said no to the last one. Will you say it again?"],
    sheriffSpam: ["#sheriff# is very tired of you.", "The phone has only so many calls in it.", "Who do you think answers the radio now?"],
  },
  other: [
    '#other_name# bought #other_item# here #other_when#. You let them go.', 'How was #other_name#? Did they look right to you?', 'You looked at #other_name# a long time #other_when#.',
    '#other_name# says hello. #other_name# says a lot of things now.', 'You did the right thing with #other_name#. Or did you.',
  ],
  pastRun: [
    'You did this before. Different ending.', 'Last time you let me in.', 'We\'ve met. You were younger.', 'You always come back to the fifth night.',
    'This is not your first shift, #playerName#.', 'You chose differently last time.',
  ],
  disguise: [
    'Last time you turned me out into the rain.', 'You don\'t recognize the coat. That\'s all right.', 'Same smell. New suit. You noticed.', 'I came back, like I said.',
  ],
  personal: [
    'Your mother called your cell at nine-forty. You let it go to voicemail.', 'Your car\'s the one out back with the bad tire.', 'You hum when you count the drawer.',
    'You didn\'t sleep today. Not really.', 'You keep your keys in your left pocket.', 'Your phone lit up twice under the counter. You didn\'t answer.', 'You typed a text to her and deleted it.',
  ],
};

/** Correct idiom -> almost-right version. */
export const MANGLED_IDIOMS = {
  'Can\'t win \'em all.': 'Can\'t win \'em none.',
  'Every cloud has a silver lining.': 'Every cloud has a silver lid.',
  'It\'s raining cats and dogs.': 'It\'s raining cats and kettles.',
  'Early bird gets the worm.': 'Early bird gets the warm.',
  'Don\'t count your chickens before they hatch.': 'Don\'t count your chickens before they\'re buried.',
  'That\'s the way the cookie crumbles.': 'That\'s the way the cookie remembers.',
  'Better late than never.': 'Better late than ever.',
  'No use crying over spilled milk.': 'No use crying over spilled teeth.',
  'A watched pot never boils.': 'A watched pot never blinks.',
  'Easy come, easy go.': 'Easy come, easy stay.',
  'Let sleeping dogs lie.': 'Let sleeping dogs lie down with you.',
  'It\'s always darkest before the dawn.': 'It\'s always darkest after the dawn.',
  'Can\'t teach an old dog new tricks.': 'Can\'t teach an old dog new teeth.',
  'Bite the bullet, I guess.': 'Bite the bullet, I guess, and swallow.',
  'Slow and steady wins the race.': 'Slow and steady wins the face.',
  'Home is where the heart is.': 'Home is where the heart was put.',
  'You can\'t judge a book by its cover.': 'You can\'t judge a cover by its book.',
  'Burning the candle at both ends.': 'Burning the candle at both of your ends.',
  'Close only counts in horseshoes.': 'Close only counts in horses.',
  'Out of the frying pan, into the fire.': 'Out of the fire, into the frying pan.',
};

/** Tense slips: [pattern, replacement]. Applied to an existing line. */
export const TENSE_RULES = [
  [/\bI'll\b/, 'I did'], [/\bI'm\b/, 'I was being'], [/\bis\b/, 'was been'], [/\bwill\b/, 'did'],
  [/\btonight\b/, 'last tomorrow'], [/\bgoing\b/, 'went'], [/\bdon't\b/, 'didn\'t will'], [/\bwas\b/, 'will be'],
  [/\bcan\b/, 'could did'], [/\bhave\b/, 'had have'],
];
/** Fallback tense slips appended when no rule matches. */
export const TENSE_SLIPS = [
  'I was here tomorrow.', 'I will have bought this already.', 'It was cold, next week.', 'I see you yesterday.', 'We will met before.', 'I am leave soon.',
];

const FAR_NAMES = ['Gene', 'Danny', 'Ronnie', 'Carl', 'Dale'];
/** Wrong names. NEAR = subtle near-misses of the player's name; FAR = flat wrong names (obvious). */
export function wrongNamesFor(playerName) {
  const n = playerName ? String(playerName) : '';
  if (!n) return { near: [], far: FAR_NAMES };   // nameless player: only flat wrong names / pet-names are possible
  const near = new Set([n.replace(/y$/i, 'ie'), n.replace(/y$/i, 'ey'), n.slice(0, -1) + 'o', n.slice(0, 3) + 'ert'].filter(x => x && x !== n));
  near.delete(n);
  return { near: [...near].filter(x => x && x.toLowerCase() !== n.toLowerCase()), far: FAR_NAMES.filter(x => x.toLowerCase() !== n.toLowerCase()) };
}
/** Wrong address-forms per archetype (the regular calls you "kid"; his mimic doesn't quite). */
export const WRONG_ADDR = { chief: 'chieftain', partner: 'partner-friend', kid: 'child', son: 'boy-son', hon: 'honey-dear', dear: 'dearest one', man: 'human man', buddy: 'buddy friend', friend: 'friend of mine, friend' };

/**
 * ERA SLIPS: the monster's wrongness can be the WRONG DECADE. It uses slang, tech or facts from outside the game's
 * 2000s setting: the 1970s (and a little 1950s), or a few years into the future. Humans never do (lintEra + lintHuman).
 * swaps: [pattern, replacement] rewrite a word in place (subtle). subtle/obvious: sentences appended.
 */
export const ERA_SLIPS = {
  swaps: [
    [/\bcell phone\b/i, 'pay phone'], [/\bflip phone\b/i, 'rotary phone'], [/\bphone\b/i, 'telephone'], [/\bvoicemail\b/i, 'answering machine'],
    [/\bburned CDs?\b/i, 'eight-track'], [/\bCDs?\b/, '8-tracks'], [/\bDVDs?\b/, '8-tracks'], [/\be-?mail\b/i, 'telegram'], [/\bMapQuest\b/i, 'road atlas'],
    [/\bMySpace\b/, 'party line'], [/\bokay\b/i, 'right on'], [/\bgreat\b/i, 'swell'], [/\bsweet\b/i, 'groovy'], [/\bdude\b/i, 'daddy-o'],
  ],
  subtle: ['Swell.', 'Gee, thanks.', 'Right on.', 'Neat-o.', 'Do you have a telephone I could use?', 'Boy howdy.', 'Same as always. Golly.'],
  obvious: [
    'Groovy.', 'Far out.', 'Can you dig it?', 'Dig it.', 'Is Nixon still president?', 'Got any 8-tracks?', 'Where\'s the pay phone? I\'ve got a dime.',
    'Mind if I use the rotary phone back there?', 'Disco\'s not dead, you know.', 'Put it on the party line.', 'That Watergate business is something, isn\'t it?',
    'I heard Carter\'s peanuts are doing fine.', 'Gee whiz, what a night.', 'Daddy-o, it\'s late.',
    // out of the decade the other way
    'Add me on Instagram.', 'I\'ll just stream it on my smartphone.', 'I\'ll tweet that.', 'Ask Siri.', 'Hashtag blessed.', 'Let me take a selfie with you.', 'It\'s all in the cloud now.',
  ],
  // facts: if the line states the era's year/president, swap in a wrong-decade one (engine supplies ctx.era)
  wrongPresident: ['Nixon', 'Carter'],
  wrongYear: ['1977', '1974', '1952'],
};
// words used only by era slips; lintHuman rejects any human line containing them
export const ERA_SLIP_WORDS = /\b(telephone|answering machine|telegram|road atlas|neat-o|boy howdy|golly|instagram|smartphone|tweet|siri|hashtag|selfie|the cloud|stream it)\b/i;
