// Human-safe escalation + memory pools. Nothing here may contain a monster tell.
// Tiers: 1 = rumor/odd, 2 = unsettling + personal, 3 = frightened, very personal.

export const HUMAN_STRANGE = {
  1: [
    'Somebody left a car running out on 9. Nobody in it.', 'Radio went to static past the bridge.', 'Dogs been barking all night up the holler.',
    'Heard the Hodge place lost power. Just theirs.', 'Saw a fella walking the shoulder with no coat.', 'The road crew found a shoe on the center line.',
    'Lot of folks out tonight that I don\'t recognize.', 'Streetlight by the church keeps blinking.',
    'There was a man standing in the field by the tracks. Just standing.', 'Weird night. Can\'t put my finger on it.', 'My headlights caught something in the trees. Deer, probably.',
  ],
  2: [
    'My dog won\'t go near the road anymore.', 'The house phone rang last night. Nobody there, just rain on the line.', 'Saw my own truck parked at the diner. I was driving it.',
    'Somebody knocked on our door at two. Nobody there.', 'The preacher\'s been locking the church at night. He never locks it.', 'Folks are saying the Calder girl came home different.',
    'I counted the cars in your lot twice. Got two different numbers.', 'My wife says I said goodnight to her twice. I only said it once.', 'There\'s wet footprints on my porch every morning.',
    'Sheriff #sheriff#\'s been driving with his lights off.', 'Radio played a song I swear doesn\'t exist.', 'Something\'s been at the mailboxes on Mill Road.',
  ],
  3: [
    'I don\'t think everybody coming in here is from around here.', 'Don\'t let anybody back behind that counter. I mean it.', 'If somebody asks to come in, you tell \'em no.',
    'My mama always said this road takes one every Halloween.', 'Don\'t you look at them too long. That\'s how they learn you.', 'I nearly didn\'t stop. Your lights looked wrong from the road.',
    'Keep the radio on. Silence lets things in.', 'They say the man who had this job before you just walked off into the rain.', 'Something followed my headlights for a mile. Kept pace.',
    'I prayed the whole drive here, and I don\'t pray.', 'I won\'t come back after tonight. Not till November.', 'Check your own face in the mirror, #playerName#. Make sure it\'s yours.',
  ],
};

/** Human remarks about the player's WITNESSED habits (ids = design/director.js HABITS + asksTheDate). */
export const HUMAN_HABIT = {
  asksTheDate: ['You still asking folks what year it is, #playerName#?', 'Heard you ask everybody the date. It\'s #yearShort#, I promise.', 'Before you ask: #year#, #presidentShort#.', 'Somebody said you quiz folks on the president. Strange habit.'],
  talkSpam: ['You always got a question for me.', 'You\'re a talker, aren\'t you, #playerName#?', 'Go ahead, ask me about the weather. You always do.', 'Twenty questions every time with you.'],
  observeSpam: ['You\'re looking me over again.', 'Why you always look at folks\' hands like that?', 'Something on my face?', 'You give everybody the once-over, huh?'],
  alwaysServe: ['You ring folks up quick. I like that.', 'In and out. That\'s why I stop here.', 'Fastest register in Harlan County.', 'You\'d sell a Coke to a scarecrow, ha.'],
  alwaysRefuse: ['Heard you been turning folks away. Whole county\'s talking.', 'You gonna let me buy something, or is tonight one of those nights?', 'Word is you\'re picky about who you serve.', 'Folks at the diner say you sent somebody packing.'],
  sheriffSpam: ['#sheriff#\'s cruiser\'s been out here a lot, I hear.', 'You calling the law on me too? Ha.', 'Heard the sheriff\'s practically living in your lot.', '#sheriff# says you keep him busy.'],
  doorCamp: ['You always standing by the door like that?', 'Nearly ran into you coming in.', 'Waiting on somebody by that door?', 'You guard that door like a bouncer.'],
  choreHeavy: ['Place is spotless. You ever sit down?', 'You\'re always mopping something.', 'Floor\'s so clean I could eat off it.', 'Shelves look nice. You stock \'em yourself?'],
  leaveCounter: ['Nobody was at the register when I came in.', 'I stood here a good minute before you showed.', 'You wander off a lot, huh?', 'Thought the place was empty for a second.'],
};

/** Humans referencing their OWN memory of the player (only facts they were present for). */
export const HUMAN_MEMORY = {
  sameNight: ['Me again.', 'Forgot something.', 'Back already, I know.', 'Couldn\'t stay away, ha.', 'Second time tonight. Don\'t ask.', 'Me again, #playerName#.', 'Forgot my change, #playerName#. Don\'t laugh.'],
  item: ['Same as #mem_when#. #mem_item.capitalize#.', 'You remember. #mem_item.capitalize#, like #mem_when#.', '#mem_item.capitalize# again. Don\'t judge.', 'Bet you remember what I got #mem_when#.', 'Same as #mem_when#, #playerName#. #mem_item.capitalize#.'],
  returning: ['You remember me? I was in #mem_when#.', 'Good to see you again, #playerName#.', 'Back again. You\'re a sight.', 'Told you I\'d be back.', 'We met #mem_when#, didn\'t we?'],
  served: ['You took good care of me #mem_when#, #playerName#.', 'You were kind to me #mem_when#. I don\'t forget that.', 'Last time went smooth. Let\'s do it again.'],
  refused: ['You turned me away #mem_when#, #playerName#. I\'m trying again.', 'You gonna run me off again like #mem_when#?', 'I didn\'t appreciate #mem_when#, but I\'m over it. Mostly.'],
  call: ['You called #sheriff# on me #mem_when#, #playerName#. No hard feelings. Mostly.', 'Sheriff and I had a long talk thanks to you #mem_when#.', 'You gonna call the law again? Like #mem_when#?'],
  said: ['Like I told you #mem_when#: #mem_said#', 'I said it #mem_when# and I\'ll say it again. #mem_said#', 'Remember what I told you? "#mem_said#"'],
  asked: {
    date: ['You asked me the year #mem_when#. Still #yearShort#.', 'Gonna ask me the president again? Still #presidentShort#.'],
    where: ['You asked where I was headed #mem_when#. Same place.', 'Still going the same way as #mem_when#.'],
    small: ['You asked about the cold #mem_when#. Still cold.', 'Weather talk again? Sure.'],
  },
};

/** Public gossip about the player's decisions on OTHER customers (refusals and sheriff calls are public). */
export const HUMAN_GOSSIP = {
  refuse: ['Heard you turned #other_name# away #other_when#.', '#other_name# was fit to be tied about #other_when#.', 'Folks say you wouldn\'t sell to #other_name#. Must\'ve had your reasons.'],
  call: ['Heard you called the sheriff on #other_name# #other_when#.', '#sheriff# hauled out here for #other_name# #other_when#, I heard.', '#other_name# and the sheriff, huh? Whole town knows.'],
};
