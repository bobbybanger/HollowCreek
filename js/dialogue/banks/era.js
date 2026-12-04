// 2000s era pools. Each entry is [firstYear, lastYear, text]; eraRules(year) keeps only the ones that fit the era year,
// so a 2003 game never mentions MySpace's peak or the Razr, and a 2007 game never talks about dial-up.
// Human-safe: nothing here may contain a monster tell or a banned 70s term (tests enforce both).
// Vars: #gas#, #year#, #yearShort#, #presidentShort# come from the era (engine injects them).
import { eraFor } from '../era.js';

const P = [
  [2000, 2009, 'My cell phone hasn\'t had a bar since Pineville.'], [2000, 2009, 'Left my phone charging at the house. Feels like missing a hand.'],
  [2000, 2009, 'Got a voicemail from my sister. Not ready to listen to it yet.'], [2000, 2009, 'Out of minutes again. You sell phone cards?'],
  [2000, 2009, 'Flip phone\'s down to one bar of battery.'], [2000, 2009, 'Gotta call home on the way. Cell\'s dead.'],
  [2000, 2009, 'You get a signal back there? Mine says "No Service."'], [2000, 2009, 'Cell coverage out here is a rumor.'],
  [2002, 2009, 'My daughter keeps texting me. I can\'t work those tiny buttons.'], [2002, 2009, 'Had to text my wife I\'d be late. Took me ten minutes, one letter at a time.'],
  [2002, 2009, 'My ringtone cost two ninety-nine. Don\'t tell my wife.'], [2004, 2009, 'My Razr\'s about to die. Half the screen\'s gone.'],
  [2000, 2006, 'Nokia\'s the only phone that survives my truck.'], [2002, 2009, 'Ran out of free nights and weekends. Now I have to be patient.'],
];
const T = [
  [2000, 2009, 'Burned a CD for the drive. Eleven songs, all about leaving.'], [2000, 2009, 'Printed the directions off MapQuest. Missed the exit twice.'],
  [2000, 2005, 'Dial-up at the house takes ten minutes to load one picture.'], [2002, 2009, 'Finally got DSL. Everything loads before I sit down.'],
  [2000, 2009, 'Rented a DVD from Blockbuster and drove right past the drop box.'], [2001, 2009, 'Everything\'s on DVD now. I threw out my VHS tapes.'],
  [2002, 2009, 'The kid\'s got an iPod with ten thousand songs. Who needs ten thousand songs?'], [2003, 2009, 'My grandson put my whole CD collection on his iPod.'],
  [2000, 2009, 'E-mail\'s a pain. I get forty a day, and thirty-nine of them are somebody selling something.'], [2001, 2009, 'TiVo\'s the only reason I stay up. Skips the commercials.'],
  [2004, 2009, 'Whole county got cable internet last year. Nobody talks at the diner anymore.'], [2000, 2002, 'Stocked up on canned beans for Y2K. Still eating them.'],
  [2003, 2009, 'Little white earbuds on everybody under twenty.'], [2000, 2009, 'Gotta stop and get gas, then find a pay-at-the-pump that works.'],
];
const C = [
  [2004, 2008, 'Daughter\'s got a MySpace page. Seventy-three friends, and she\'s never met half of them.'], [2000, 2009, 'Everybody at the diner\'s watching the same reality show.'],
  [2002, 2009, 'Folks at the diner argue about American Idol like it\'s an election.'], [2005, 2005, 'Hurricane Katrina\'s on every channel. Makes our little storm look polite.'],
  [2006, 2009, 'My boy\'s all about that Guitar Hero thing now.'], [2002, 2009, 'The kids are playing Halo till three in the morning.'],
  [2004, 2006, 'Everybody\'s got one of those yellow rubber bracelets.'], [2002, 2009, 'Watched Lord of the Rings on DVD three nights running.'],
  [2000, 2007, 'Kids stood in line at midnight for the new Harry Potter book. At midnight!'], [2000, 2009, 'Nothing on TV but people eating bugs for money.'],
];
const G = [
  [2000, 2009, 'Gas is #gas# a gallon now.'], [2000, 2009, 'Filled up at #gas# a gallon. A gallon!'], [2000, 2009, 'Gas is #gas# a gallon. I don\'t know how folks commute.'],
  [2003, 2009, 'Twenty bucks used to fill my tank. Gas is #gas# now.'], [2000, 2009, 'Gas keeps going up, and my paycheck doesn\'t.'],
];
// human escalation (strange) extras, by tier
const S = {
  1: [[2000, 2009, 'Cell towers are down past Cutshin. No bars at all.'], [2000, 2009, 'My cell kept ringing with a number I don\'t know.'], [2000, 2009, 'Cell phone says "No Service," and it was fine five minutes ago.']],
  2: [[2000, 2009, 'Got a voicemail from my own number. Just breathing.'], [2002, 2009, 'Somebody texted me from my wife\'s phone. She was asleep next to me.'], [2002, 2009, 'My iPod played a song I never put on it.'], [2000, 2009, 'Caller ID said "Unknown." I picked up and somebody was humming.']],
  3: [[2000, 2009, 'Don\'t answer your phone if it\'s your own number. I mean it.'], [2000, 2009, 'My phone says I called you from the road. I don\'t remember calling.'], [2000, 2009, 'I\'ve got five new voicemails and I\'m not sure they\'re all from this week.']],
};
// era-flavored line shared by the idle chatter of every bank
const topics = [[2000, 2009, 'my cell phone'], [2000, 2009, 'MapQuest'], [2000, 2009, 'burned CDs'], [2000, 2009, 'the gas prices'], [2002, 2009, 'DVDs'], [2000, 2009, 'voicemail']];

const pick = (list, y) => list.filter(([a, b]) => y >= a && y <= b).map(x => x[2]);

/** Grammar rules for one era year (merged into every bank). */
export function eraRules(yearOrEra) {
  const y = typeof yearOrEra === 'number' ? yearOrEra : eraFor(yearOrEra).year;
  return {
    era_phone: pick(P, y), era_tech: pick(T, y), era_pop: pick(C, y), era_gas: pick(G, y),
    era_line: ['#era_phone#', '#era_tech#', '#era_pop#', '#era_gas#', '#era_phone#', '#era_tech#'],
    '+topic': pick(topics, y),
  };
}
/** Human escalation extras by tier (merged by the engine into HUMAN_STRANGE). */
export function eraStrange(year) { return { 1: pick(S[1], year), 2: pick(S[2], year), 3: pick(S[3], year) }; }
/** Every era line for every year (for lint tests). */
export const ERA_ALL = [...P, ...T, ...C, ...G, ...S[1], ...S[2], ...S[3], ...topics];
