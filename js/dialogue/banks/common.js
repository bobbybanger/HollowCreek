// Shared grammar layer: intent templates + fragments every archetype can draw on.
// Archetype banks override keys, or append with "+key". Engine-injected vars:
//   playerName, npcName, npcFirst, item, itemShort, nightDay, dateStr, weather_line, night
// Intents (origin symbols): greet, order, small, where, date, idle, farewell, served, refused, called

export const COMMON = {
  // ---------- intent templates ----------
  greet: [
    '#hello#. #greet_body#', '#hello#, #addr#. #greet_body#', '#greet_body# #weather_line#',
    '#hello#. #weather_line# #greet_body#', '#greet_body#', '#mood_open# #greet_body#',
    '#hello#, #addr#. #mood_aside#', '#greet_body# #mood_aside#', '#hello#. #greet_body# #mood_close#',
    '#weather_line# #hello#, #addr#.',
  ],
  order: [
    '#order_body#', '#order_open# #order_bare#', '#order_body# #order_tail#',
    '#order_open# #order_bare# #mood_aside#', '#order_body# #mood_close#', '#mood_open# #order_body#',
    '#order_bare# #order_tail#', '#order_open# #order_bare# #order_tail#',
  ],
  small: [
    '#small_body#', '#small_open# #small_body#', '#small_body# #small_tail#',
    '#weather_line# #small_body#', '#small_body# #idiom_line#', '#mood_open# #small_body#',
    '#small_open# #weather_line#', '#small_body# #mood_aside#',
  ],
  where: [
    '#where_body#', '#where_open# #where_body#', '#where_body# #where_tail#',
    '#where_body# #mood_aside#', '#mood_open# #where_body#',
  ],
  date: ['#date_body#', '#date_body# #date_tail#', '#date_open# #date_body#'],
  idle: [
    '#idle_body#', '#idle_body# #mood_aside#', '#idiom_line#', '#idle_body# #idiom_line#', '#era_line#', '#era_line# #mood_aside#', '#idle_body# #era_line#',
    '#weather_line#', '#mood_open# #idle_body#', '#topic_line#', '#topic_line# #mood_close#',
    '#idle_body# #weather_line#',
  ],
  farewell: [
    '#farewell_body#', '#farewell_body# #bye#.', '#bye#, #addr#.', '#farewell_body# #mood_close#',
    '#thanks# #farewell_body#', '#thanks# #bye#.',
  ],
  served: ['#thanks# #served_body#', '#served_body#', '#served_body# #bye#.'],
  refused: ['#refused_body#', '#refused_open# #refused_body#'],
  called: ['#called_body#', '#refused_open# #called_body#'],

  // ---------- shared fragments ----------
  hello: ['Evening', 'Evenin\'', 'Hey', 'Hey there', 'Howdy', 'Hi', 'Well, hey', 'Hiya', 'Hello', 'Mornin\', or close enough', 'Hey now', 'Look who\'s on'],
  addr: ['#playerName#', 'friend', 'pal'],
  thanks: ['Thanks.', 'Thank you.', 'Much obliged.', 'Appreciate it.', 'Thanks a bunch.', 'Bless you.', 'Thank you kindly.', 'Thanks, #addr#.'],
  bye: ['See you', 'Night', 'Take care', 'So long', 'Be good', 'Stay dry', 'Keep the lights on', 'Don\'t work too hard', 'Watch yourself', 'Later'],
  order_open: ['Let me get', 'I\'ll take', 'Gimme', 'Just', 'I\'ll get', 'Ring me up for', 'I need', 'Put me down for', 'I\'m after'],
  order_bare: ['#item#.'],
  order_tail: ['That\'s it.', 'That\'ll do it.', 'And that\'s all.', 'Nothing else.', 'If you got it.', 'Please.'],
  small_open: ['Yeah.', 'Sure is.', 'Lord, yes.', 'Huh.', 'You said it.', 'Ain\'t that the truth.', 'Mm-hm.', 'No kidding.'],
  small_tail: ['Anyhow.', 'But what can you do.', 'Such is life.', 'Don\'t get me started.', 'That\'s the long and short of it.', 'Or so they tell me.'],
  where_open: ['Me?', 'Where am I headed?', 'Oh, you know.', 'Well.', 'Good question.'],
  where_tail: ['Long way yet.', 'If the road holds.', 'Don\'t wait up.', 'Same as ever.', 'Wish me luck.'],
  date_open: ['Ha.', 'Is this a quiz?', 'Okay, I\'ll bite.', 'You feeling all right?', 'Easy one.'],
  date_body: [
    "It's #year#. #presidentShort#'s president.", "#yearShort#. President #presidentShort#.", "#yearWords.capitalize#, and it's #presidentShort#.",
    "#presidentShort#, and it's #yearShort#. Check your cell phone if you don't believe me.", "#year#. President #presidentShort#. You lose a bet?", "It's #dateStr#, #year#. #presidentShort#'s in.",
  ],
  date_tail: ['Who\'s asking?', 'You win or lose?', 'Easy money.', 'You been back here too long.', 'Somebody\'s pulling your leg.'],
  served_body: ['Have a good one.', 'You\'re a lifesaver.', 'Keep the change.', 'That\'s what I needed.', 'You\'re all right.'],
  refused_open: ['Excuse me?', 'Seriously?', 'Hey now.', 'What?', 'You\'re kidding.'],
  refused_body: [
    'I\'m calling your manager.', 'I\'ve been coming here for years.', 'Fine. There\'s a Shell in Cumberland.',
    'What did I do?', 'I\'ll remember this.', 'You\'re not right in the head, you know that?',
  ],
  called_body: [
    'You called #sheriff# on me? For what?', 'The sheriff? I\'m just buying #itemShort#!', 'Lord. Fine. I\'ll wait for #sheriff#.',
    'You\'re making a mistake, #addr#.', 'He\'s gonna laugh at you, you know.',
  ],
  idiom_line: [
    'Can\'t win \'em all.', 'Every cloud has a silver lining.', 'It\'s raining cats and dogs.', 'Early bird gets the worm.',
    'Don\'t count your chickens before they hatch.', 'That\'s the way the cookie crumbles.', 'Better late than never.',
    'No use crying over spilled milk.', 'A watched pot never boils.', 'Easy come, easy go.', 'Let sleeping dogs lie.',
    'It\'s always darkest before the dawn.', 'Can\'t teach an old dog new tricks.', 'Bite the bullet, I guess.',
    'Slow and steady wins the race.', 'Home is where the heart is.', 'You can\'t judge a book by its cover.',
    'Burning the candle at both ends.', 'Close only counts in horseshoes.', 'Out of the frying pan, into the fire.',
  ],
  topic_line: ['#topic.capitalize#, huh.', 'You hear about #topic#?', 'Can\'t stop thinking about #topic#.', 'Somebody oughta do something about #topic#.', 'Don\'t get me started on #topic#.'],
  topic: ['the price of gas', 'the mill', 'the rain', 'the Wildcats', 'the new bypass', 'the layoffs at the mine'],

  // weather lines (engine injects weather_line from the matching list)
  weather_rain: [
    'Coming down in buckets out there.', 'Rain\'s sideways tonight.', 'Road\'s a creek past the bridge.', 'Wipers can\'t keep up.',
    'Ain\'t quit raining since supper.', 'Drowned rat weather.', 'Hope the creek stays in its banks.', 'Wet as a dishrag out there.',
  ],
  weather_dry: [
    'Clear one tonight.', 'Stars are out, for once.', 'Dry as a bone out there.', 'Cold, but at least it\'s dry.',
    'Moon\'s so bright you could read by it.', 'Frost on the windshield already.', 'Still night. Real still.', 'Not a cloud up there.',
  ],
  weather_storm: [
    'Lights flickered all the way down Route 9.', 'Thunder\'s rattling the windows.', 'Power lines are dancing out there.', 'Storm\'s parked right on top of us.',
  ],
};
