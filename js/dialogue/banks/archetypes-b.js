// Archetype banks, part B.
export const BANKS_B = {
  priest: {
    defaultMood: ['calm', 'somber'],
    addr: ['my son', 'friend', '#playerName#'],
    greet_body: ['Peace be with you.', 'God keep you, working this late.', 'Bless this warm room.', 'A light in the dark. How fitting.', 'Late visit to a parishioner.', 'Evening, and blessings.'],
    order_body: ['#item#, if you would.', '#item#. For the vigil.', 'Just #item#, #addr#.', '#item#. The Lord provides, but you\'re open.', 'I\'ll take #item#.'],
    small_body: ['The cold reminds us we\'re mortal.', 'Cold, yes. The church furnace is older than I am.', 'Nothing a little faith and a coat won\'t mend.', 'Winter comes for all of us.', 'St. Anne\'s pews are colder still.'],
    where_body: ['Last rites, sadly.', 'Back to the rectory.', 'A vigil at St. Anne\'s.', 'A family needs sitting with.', 'Home, to pray and sleep.'],
    idle_body: ['When did you last come to Mass, #addr#?', 'You carry a lot, I can tell.', 'The night shift is its own kind of prayer.', 'Mrs. Pembroke asks after you.', 'Forgive the phone buzzing. Even the clergy have voicemail now.', 'Confession\'s Saturdays at four. No pressure.', 'There\'s grace in a hot cup of coffee.'],
    farewell_body: ['God keep you.', 'Go in peace.', 'I\'ll keep you in my prayers.', 'Bless you, #addr#.', 'Stay in the light.'],
    topic: ['the rectory furnace', 'St. Anne\'s', 'the vigil', 'the bishop', 'the bake sale', 'the choir'],
  },

  hippie: {
    defaultMood: ['calm', 'chatty'],
    addr: ['man', 'friend', 'brother'],
    greet_body: ['Peace.', 'Good vibes in here, man.', 'Whoa, the lights are intense.', 'Hey, brother.', 'You\'re like a lighthouse out here.', 'Thumb got me this far.'],
    order_body: ['#item#, if that\'s cool.', '#item#. Thanks, man.', 'Just #item#. Traveling light.', '#item#. I\'ve got coins somewhere.', '#item#, brother.'],
    small_body: ['Yeah. The shoulder\'s a river.', 'Cold\'s just energy, man.', 'Should\'ve waited it out in a barn.', 'My hoodie gave up an hour ago.', 'Nature\'s testing me tonight.'],
    where_body: ['West. California, eventually.', 'A co-op house near Asheville.', 'Wherever the next ride goes.', 'Church basement in town, if they let me.', 'Following the road, man.'],
    idle_body: ['Ever read Siddhartha?', 'This whole country\'s glued to the TV.', 'Trucker gave me a ride and a sandwich. Good people.', 'You should quit, man. See the world.', 'The stars out here are unreal.', 'Gas is #gas# a gallon now. That\'s a racket, no offense.', 'I\'d trade you a burned CD for a ride. Ha.'],
    farewell_body: ['Peace, brother.', 'Keep your head up.', 'Stay mellow.', 'Love and light.', 'Catch you down the road.'],
    topic: ['the co-op house', 'the festival circuit', 'the road', 'Siddhartha', 'the stars', 'California'],
  },

  oldlady: {
    defaultMood: ['chatty', 'calm', 'somber'],
    addr: ['dear', 'sugar', 'young man', '#playerName#'],
    greet_body: ['Hello, dear.', 'Can\'t sleep at my age.', 'Mr. Whiskers ran out of food.', 'Is it terribly late?', 'My, you\'re young.', 'I drove myself. Don\'t tell my son.'],
    order_body: ['#item#, dear.', 'Just #item#, please.', '#item#. And I\'ll count it out.', '#item#. For me and Mr. Whiskers.', 'Could I trouble you for #item#?'],
    small_body: ['My hip says snow.', 'Cold settles in the bones at my age.', 'When I was a girl, we had real winters.', 'My late husband kept the woodstove going all night.', 'I wear two sweaters to bed.'],
    where_body: ['Home, dear. Mr. Whiskers is waiting.', 'Just home.', 'Home, slowly. My eyes aren\'t good at night.', 'Back to my little house on Mill Road.', 'Home to bed, if I can sleep.'],
    idle_body: ['You remind me of my grandson.', 'Have you got a sweetheart?', 'My Harold worked nights too.', 'Prices these days! Two dollars for one little can of cat food.', 'My grandson put a cell phone in my purse. I don\'t know how to turn it on.', 'You should eat more, you\'re skin and bones.', 'I taught school for forty years, you know.'],
    farewell_body: ['Bless your heart.', 'You\'re a dear.', 'Come by for pie sometime.', 'Drive safe. Oh, you\'re not driving.', 'Good night, dear.'],
    topic: ['Mr. Whiskers', 'my Harold', 'my hip', 'the church social', 'prices these days', 'my grandson'],
  },

  waitress: {
    defaultMood: ['weary', 'chatty'],
    addr: ['hon', 'sugar', '#playerName#'],
    greet_body: ['Just off a split shift.', 'Feet are killing me.', 'Pike Diner says hi.', 'Lord, I smell like grease.', 'Can I get the key to the ladies\'?', 'Two tips tonight. Two.'],
    order_body: ['#item#, hon.', '#item#. To go.', 'Just #item#.', '#item#. I\'ll tip you, ha.', 'Gimme #item#.'],
    small_body: ['Diner windows were all steamed up.', 'It\'s a mean one.', 'Cold\'s good for pie sales.', 'Hot coffee all night and I\'m still freezing.', 'Cook left the back door open all night.'],
    where_body: ['Back to the Pike diner.', 'Home, then back for breakfast shift.', 'Second job. Don\'t ask.', 'Home to put my feet up.', 'My sister\'s couch.'],
    idle_body: ['You want the real dirt on this town? Ask a waitress.', 'Trucker left me a quarter and a phone number.', 'Pie\'s two days old but it\'s good.', 'Cook\'s a pig. Don\'t tell him I said so.', 'I\'m saving up for beauty school.'],
    farewell_body: ['See you, sugar.', 'Come by for pie.', 'Don\'t be a stranger.', 'Back to the grind.', 'Night, hon.'],
    topic: ['the Pike diner', 'tips', 'the cook', 'beauty school', 'the pie case'],
  },

  // Monster-only archetypes: their BASE voice is already a little off, but never via the tell transforms.
  drowned: {
    defaultMood: ['somber', 'calm'],
    addr: ['dear', '#playerName#'],
    greet_body: ['It\'s so warm in here.', 'I came up the river road.', 'Is the creek high tonight?', 'I don\'t mind the wet.', 'I was out walking.', 'I always come this way.'],
    order_body: ['#item#, please.', 'Just #item#.', '#item#. I have money. Somewhere.', '#item#, dear.', 'I\'ll take #item#.'],
    small_body: ['I don\'t feel it anymore.', 'The water was colder.', 'It\'s not so bad, after a while.', 'Cold is just quiet.', 'You get used to it.'],
    where_body: ['Down by the creek.', 'Home. It\'s by the water.', 'The bridge, then home.', 'Where the river bends.', 'Back the way I came.'],
    idle_body: ['Do you swim?', 'There\'s a car at the bottom of Miller\'s Pond.', 'I like the hum of your lights.', 'My hair won\'t dry.', 'I used to work at the mill.'],
    farewell_body: ['I\'ll see you.', 'Goodnight.', 'Stay out of the water.', 'Thank you, dear.', 'I\'ll come back.'],
    topic: ['the creek', 'Miller\'s Pond', 'the bridge', 'the river road'],
  },

  gentleman: {
    defaultMood: ['calm'],
    addr: ['#playerName#'],
    greet_body: ['Terrible weather.', 'What a warm little room you keep.', 'I\'ve been watching your light for hours.', 'I won\'t take much of your time.', 'You look tired.', 'Lovely evening for company.'],
    order_body: ['Nothing. Just the company.', 'I don\'t require anything. Only a place to wait.', 'Nothing for sale suits me.', 'Only your hospitality.', 'Just a moment of your time.'],
    small_body: ['Cold out here. Warm back there.', 'Weather never troubled me.', 'Cold is for the living, mostly.', 'I\'d be warmer behind that counter.', 'Such a draft by the door.'],
    where_body: ['Behind that counter, if you\'ll have me.', 'Nowhere, until you invite me.', 'Wherever you are.', 'In. Only in.', 'I\'ve arrived.'],
    idle_body: ['Say the words.', 'Only if you invite me.', 'I\'m very patient.', 'Dawn is a long way off.', 'Your hands are shaking.', 'You can stop pretending you don\'t see me.'],
    farewell_body: ['I\'ll be under the canopy.', 'Until the next time.', 'I never really leave.', 'Goodnight, for now.', 'Think it over.'],
    topic: ['the counter', 'the dawn', 'your invitation', 'the canopy'],
    refused_body: ['Then I\'ll wait.', 'Dawn is far.', 'You\'ll tire before I do.'],
  },

  generic: {
    defaultMood: ['calm', 'weary', 'chatty'],
    addr: ['friend', 'pal', '#playerName#'],
    greet_body: ['Glad you\'re open.', 'Long drive.', 'Just passing through.', 'Quiet night?', 'Need to stretch my legs.', 'Bathroom open?'],
    order_body: ['#item#.', '#item#, please.', 'Just #item#.', '#item#. That\'s all.', 'I\'ll get #item#.'],
    small_body: ['Sure is.', 'Colder than I expected.', 'Heater\'s been on full blast.', 'Can\'t complain.', 'Could be worse.'],
    where_body: ['Home.', 'Just passing through.', 'Next town.', 'Family thing.', 'Work.'],
    idle_body: ['Nice place.', 'You work every night?', 'Quiet out here.', 'Long road.', 'Gas went up again, huh?'],
    farewell_body: ['Thanks.', 'Night.', 'Take it easy.', 'Be safe.', 'See you.'],
    topic: ['the road', 'gas prices', 'the weather'],
  },
};
