// Archetype banks, part C: occupations from Imani's procedural generator (design/generator.js OCC).
export const BANKS_C = {
  miner: {
    defaultMood: ['weary', 'calm', 'chatty'],
    addr: ['son', 'buddy', '#playerName#'],
    greet_body: ['Hoot owl shift\'s over.', 'Don\'t mind the coal dust.', 'Mine whistle\'s still ringing in my ears.', 'Made it up out of the hole again.', 'Lungs are full of the mountain tonight.', 'Pit boss kept us an extra hour.', 'Lamp battery died on me down there.'],
    order_body: ['#item#. Mountain\'s thirsty work.', '#item#, #addr#.', 'Just #item#.', '#item#. Then bed.', '#item#. Union scale don\'t stretch far.'],
    small_body: ['Down in the hole it\'s fifty-four degrees, rain or shine.', 'Cold\'s nothing. Try a roof fall.', 'Mountain keeps the same weather all year.', 'Seen colder up on the tipple.', 'My hands don\'t feel cold no more.'],
    where_body: ['Home to wash the mine off.', 'Back to the camp houses.', 'Union hall, then home.', 'Bed. Back down at six.', 'Up Cutshin, where I live.'],
    idle_body: ['Daddy worked the same seam.', 'They say the company\'s selling to an outfit from Pittsburgh.', 'Ever been underground? Don\'t.', 'Canary don\'t lie.', 'Strike pay\'s thin but it\'s honest.', 'Black lung got my uncle at fifty.', 'Somebody tapped on the rock from the other side today. Just settling, they said.'],
    farewell_body: ['Keep your head down.', 'Be careful, #addr#.', 'Back to the hole tomorrow.', 'Don\'t ever go in the mines.', 'Night.'],
    topic: ['the union', 'the company store', 'black lung', 'the strike', 'the new outfit from Pittsburgh', 'the roof bolts'],
  },
  retiree: {
    defaultMood: ['chatty', 'calm', 'somber'],
    addr: ['young one', 'son', '#playerName#'],
    greet_body: ['Can\'t sleep past two anymore.', 'Thought I\'d take a drive.', 'You\'re the only light on Route 9.', 'Don\'t let me keep you.', 'Oh good, you\'re open.', 'Doctor says I should walk more. I drove.'],
    order_body: ['#item#, if it\'s no trouble.', '#item#. I\'ll count it out.', 'Just #item#.', '#item#, please, #addr#.', '#item#. On a fixed income, you know.'],
    small_body: ['My knees knew it was coming.', 'Cold settles in the bones at my age.', 'We had real winters when I was young.', 'I keep the stove going all night now.', 'At my age, every winter\'s a long one.'],
    where_body: ['Home, slowly.', 'Just home.', 'Back to my little place on Mill Road.', 'Home to the cat.', 'Home. Nobody waiting, but home.'],
    idle_body: ['Forty years at the post office, you know.', 'You remind me of my grandkid.', 'Prices these days!', 'Nobody writes letters anymore. It\'s all e-mail.', 'I knew this station when it was a Texaco.', 'The cat\'s the only one who listens.', 'Social Security check came late again.'],
    farewell_body: ['You\'re a good egg.', 'Don\'t work too hard.', 'Drive safe. Well, I\'m the one driving.', 'Good night now.', 'Come by for pie sometime.'],
    topic: ['the post office', 'my pension', 'the cat', 'the old Texaco', 'my grandkids', 'prices these days'],
  },
  traveler: {
    defaultMood: ['weary', 'nervous', 'calm'],
    addr: ['friend', 'buddy', 'sir'],
    greet_body: ['Am I still on Route 9?', 'Lost, I think.', 'My MapQuest printout says there\'s a town up here.', 'First light I\'ve seen in an hour.', 'Glad somebody\'s awake out here.', 'You folks don\'t believe in road signs, huh?'],
    order_body: ['#item#. And directions, if you\'ve got them.', '#item#, please.', 'Just #item#.', '#item#. Long drive ahead.', '#item#, friend.'],
    small_body: ['Colder than Ohio, somehow.', 'Heater in the rental barely works.', 'Didn\'t pack for this.', 'Fog in the hollows is something else.', 'Cold, and dark as a closet out there.'],
    where_body: ['Knoxville, if I can find it.', 'Back to Columbus, eventually.', 'Lexington. Meeting at nine.', 'Wherever this road lets out.', 'Visiting family I haven\'t seen in years.'],
    idle_body: ['Radio\'s nothing but gospel and static out here.', 'My cell phone hasn\'t had a bar in an hour.', 'Do people really live up these roads?', 'Somebody flashed their lights at me back there.', 'Is that bridge safe in the rain?', 'Every mile marker looks the same.'],
    farewell_body: ['Wish me luck.', 'Thanks for the help.', 'Hope I find it.', 'Take care out here.', 'So long.'],
    topic: ['the MapQuest directions', 'the rental car', 'Ohio', 'the fog', 'road signs'],
  },
  deputy: {
    defaultMood: ['calm', 'weary'],
    addr: ['son', '#playerName#'],
    greet_body: ['Off duty, so don\'t tell the sheriff.', 'Quiet night?', 'Just checking in.', 'Radio\'s been busy.', 'Everything all right in here?'],
    order_body: ['#item#. Long shift.', '#item#, #addr#.', 'Just #item#.', '#item#. Put it on my tab. Kidding.', '#item#, please.'],
    small_body: ['Cold keeps the drunks home, at least.', 'Roads are slick past the bridge.', 'Had two cars in the ditch already.', 'Cruiser heater\'s the only warm place in the county.', 'Cold one, all right.'],
    where_body: ['Patrol out the river road.', 'Home, if the radio stays quiet.', 'Back to the station.', 'Out to the Calder place. Another call.', 'Wherever dispatch sends me.'],
    idle_body: ['Lock that door after two, hear?', 'Strange calls tonight.', 'Sheriff\'s stretched thin.', 'Anybody gives you trouble, you call.', 'Third missing-car report this month.'],
    farewell_body: ['Stay safe.', 'Call if you need us.', 'Keep the doors locked.', 'Night, #addr#.', 'Be careful.'],
    topic: ['the radio calls', 'the sheriff', 'the river road', 'the missing cars', 'patrol'],
  },
  preacher: {
    defaultMood: ['calm', 'somber', 'chatty'],
    addr: ['child', 'friend', '#playerName#'],
    greet_body: ['Bless this warm room.', 'Late call on a sick member of the flock.', 'The Lord keeps late hours too.', 'A light in the dark. Praise be.', 'Revival runs late this week.', 'Evening, and blessings.'],
    order_body: ['#item#, if you would.', '#item#. For the prayer meeting.', 'Just #item#.', '#item#. The Lord provides, and so do you.', 'I\'ll take #item#.'],
    small_body: ['The cold reminds us we\'re mortal.', 'Church furnace is older than I am.', 'Nothing a coat and a prayer won\'t mend.', 'Winter comes for all of us.', 'Cold, yes, but the Spirit\'s warm.'],
    where_body: ['A sickbed up the holler.', 'Back to the parsonage.', 'Prayer meeting at the little church.', 'A family needs sitting with.', 'Home, to pray and sleep.'],
    idle_body: ['When did you last darken a church door?', 'You carry a lot, I can tell.', 'Night work is its own kind of prayer.', 'We\'ve got a homecoming supper Sunday.', 'The Lord sees the night shift too.', 'There\'s grace in a hot cup of coffee.'],
    farewell_body: ['God keep you.', 'Go in peace.', 'I\'ll pray for you.', 'Bless you, #addr#.', 'Stay in the light.'],
    topic: ['the revival', 'the parsonage', 'the homecoming supper', 'the choir', 'the offering plate'],
  },
};

/** Extra layer merged onto ANY bank when the NPC is a regular (vars: regNick, spouse). */
export const REGULAR_LAYER = {
  addr: ['#regNick#', '#regNick#', '#playerName#'],
  '+greet_body': ['Usual, #regNick#.', 'You know what I want, #regNick#.', 'Same as always.', '#spouse# says hey.'],
  '+idle_body': ['#spouse# made too much supper again.', '#spouse# says you work too hard.', '#spouse# wants to know if you\'re eating.', 'Don\'t tell #spouse# I bought these.'],
  '+where_body': ['Home to #spouse#.', 'Home. #spouse# leaves the light on.'],
};

/** The Choir (choir-children): three polite church children speaking as one. Implied menace only. */
export const BANKS_CHOIR = {
  choir: {
    defaultMood: ['calm'],
    addr: ['sir', 'mister', '#playerName#'],
    greet_body: ['Good evening. We\'re with the choir.', 'Our mother is in the car.', 'We\'ve come from practice.', 'We were singing down the road.', 'May we come in out of the dark?', 'We walked here. It isn\'t far.'],
    order_body: ['#item#, please. Mother sent us.', 'Just #item#, please.', '#item#. We have coins.', '#item#, and nothing else, thank you.', 'We\'d like #item#.'],
    small_body: ['We don\'t mind the cold.', 'It\'s warmer when we sing.', 'Mother says cold is good for the voice.', 'We hold hands, so we stay warm.', 'The cold doesn\'t come near us.'],
    where_body: ['Back to the church.', 'Home, to Mother.', 'Wherever the hymn goes.', 'Into the trees. It\'s a shortcut.', 'Back to practice. It never ends.'],
    idle_body: ['Would you like to hear a hymn?', 'We know all the verses.', 'One of us is always watching. That\'s the rule.', 'You have a nice voice. We can tell.', 'We\'re very good at waiting.', 'Mother says you\'re kind.'],
    farewell_body: ['God keep you, sir.', 'We\'ll see you at the last verse.', 'Goodnight. All of us say goodnight.', 'Mother will be pleased.', 'We\'ll sing for you later.'],
    topic: ['the hymnals', 'choir practice', 'Mother', 'the last verse', 'the church van'],
  },
};
