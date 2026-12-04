// Archetype banks, part A. Keys override COMMON; "+key" appends to COMMON.
export const BANKS_A = {
  regular: {
    defaultMood: ['calm', 'chatty', 'weary'],
    addr: ['kid', 'kid', 'son', '#playerName#'],
    greet_body: [
      'The usual, #addr#.', 'You know what I want.', 'Same as always.', 'Saved me a stool? Ha.', 'Look who\'s still awake.',
      'Pot fresh, or is it last night\'s?', 'Long as you\'re here, the world\'s still turning.', 'Thought I\'d see your mug tonight.',
      '#mabel_line#', 'Knees are telling me about the weather again.',
    ],
    order_body: ['#item#. Like always.', '#item#, #addr#.', 'Usual. #item#.', '#item#. Don\'t make me say it twice, ha.', '#item#. Mabel thinks I quit.'],
    small_body: [
      'Cold? This ain\'t cold. #freeze_line#', '#freeze_line#', 'Seen worse. Seen a whole lot worse.', 'My knees knew this was coming two days ago.',
      'Cold keeps the riffraff home. Present company excepted.', 'Weather\'s weather. You learn to wear it.', 'Mabel\'s got the stove going. That\'s my weather report.',
    ],
    freeze_line: [
      'In \'51 the creek froze solid.', 'Back in \'51, the whole holler froze. Had to chop ice for the cows.', '\'51, now that was a winter.',
      'You ever hear about the \'51 freeze? Course you have, I tell it every week.', 'In \'51 we skated to church. True story.',
    ],
    where_body: ['Home to Mabel. #mabel_line#', 'Same as always. Home.', 'Home, then bed, then the same thing tomorrow.', 'Mabel\'s. Where else?', 'Home. She\'ll be up, she always is.'],
    mabel_line: [
      'Mabel leaves the porch light on.', 'Mabel says hi, by the way.', 'Mabel\'s making a pie for the church sale.', 'Thirty-one years with Mabel this spring.',
      'Mabel\'s got the radio on the gospel station.', 'Mabel worries when I\'m late.',
    ],
    idle_body: [
      'Your daddy ever tell you about the mine? No? Good.', 'They don\'t make trucks like they used to.', 'This place used to be a Texaco, you know.',
      'I knew the fella who had your job in \'89.', 'Coffee here\'s better than the diner. Don\'t tell Vivian.', 'You eating enough, #addr#?',
      'Stay in school, #addr#. Or whatever you\'re doing.', 'You remind me of my boy.',
    ],
    farewell_body: ['Don\'t let \'em spook you, #addr#.', 'Same time tomorrow.', 'Keep the pot warm.', 'Tell your mama I said hey.', 'Lock up tight.'],
    topic: ['the \'51 freeze', 'Mabel\'s pie', 'the old Texaco', 'the union', 'my knees', 'the price of Winstons'],
  },

  nurse: {
    defaultMood: ['weary', 'irritable', 'calm'],
    addr: ['hon', 'sweetie', '#playerName#'],
    greet_body: [
      'Don\'t look at me, I look like death.', 'Hour #hourN# of my shift. Don\'t ask.', 'Tell me that coffee\'s fresh.', 'I have exactly ten minutes.',
      'If anybody asks, I was never here.', 'Ambulance bay was a zoo tonight.', 'Thank God you\'re open.',
    ],
    hourN: ['twelve', 'thirteen', 'fourteen', 'sixteen', 'nine'],
    order_body: ['#item#. Doctor\'s orders. Mine.', '#item#, and make it quick, #addr#.', 'Just #item#.', '#item#. Don\'t judge.', '#item#. Then I\'m gone.'],
    small_body: [
      'Colder in the ER. #er_story#', '#er_story#', 'I wouldn\'t know. I haven\'t been outside since noon.', 'Cold means car wrecks. Car wrecks mean me.',
      'Cold\'s the least of it. #er_story#', 'My feet stopped feeling anything around eight.',
    ],
    er_story: [
      'Had a man come in with a fishhook through his thumb.', 'Three kids with croup and one doctor.', 'Somebody brought in a possum bite. Possum came too.',
      'Dr. Ambrose\'s been on for thirty hours.', 'Waiting room\'s full of folks who just want somewhere warm.', 'Had a fella swear he saw the same man twice in two places.',
    ],
    where_body: ['Back to County.', 'Back to County, if my car starts.', 'Home, finally. Shower, bed.', 'They called my cell and told me to come back. On my break.', 'County General. Again.'],
    idle_body: [
      'You should eat something green, #addr#.', 'Graveyard shifts\'ll kill you. Professionally speaking.', 'You look pale. You sleeping?', 'Wash your hands, by the way.',
      'Aspirin and coffee. The nurse\'s diet.', 'Somebody ought to put a first aid kit in here.',
    ],
    farewell_body: ['Drink some water, #addr#.', 'Don\'t end up on my table.', 'Try to sleep when you get off.', 'Stay out of the ER.', 'Back to the salt mine.'],
    topic: ['the night shift', 'Dr. Ambrose', 'the ambulance', 'County General', 'flu season', 'my feet'],
  },

  salesman: {
    defaultMood: ['calm', 'chatty'],
    addr: ['young man', 'friend', 'my boy', 'sir'],
    greet_body: [
      'Good evening. Paying calls, as it were.', 'What a fine little establishment.', 'Pleased to make your acquaintance.', 'A traveling man thanks you for the light.',
      'I\'ve a catalog in the car, should you be interested.', 'Never mind the hour. Commerce never sleeps.', 'May I trouble you for a moment of commerce?',
    ],
    order_body: ['#item#, if you please.', 'I\'ll take #item#, #addr#.', 'A modest purchase. #item#.', '#item#, and I\'ll be on my way.', 'Just #item#. Keep it simple, I always say.'],
    small_body: [
      'Cold for the territory, certainly.', 'I\'ve sold in colder. Duluth, now there\'s cold.', 'Weather is a salesman\'s companion.', 'A brisk night is good for business.',
      'Folks buy more when it\'s cold. Comfort, you see.', 'Nothing a good overcoat can\'t remedy.',
    ],
    where_body: ['The next town over. Then the next.', 'Wherever the territory takes me.', 'Lexington, then points south.', 'Paying calls along the river.', 'A family on the river road asked for a visit.'],
    idle_body: [
      'Every home needs a good set of encyclopedias.', 'A firm handshake opens doors, #addr#.', 'Ever think about a career in sales?', 'Fine pens, these. Fine pens.',
      'People don\'t buy products. They buy promises.', 'My territory runs from here to the river.', 'You strike me as a man who reads.',
    ],
    farewell_body: ['A pleasure doing business.', 'Do remember my face.', 'Until our paths cross again.', 'Good evening to you.', 'I\'ll call again.'],
    topic: ['my territory', 'the catalog', 'encyclopedias', 'the river road', 'quotas', 'the home office'],
  },

  farmer: {
    defaultMood: ['calm', 'weary', 'somber'],
    addr: ['son', 'bud', '#playerName#'],
    greet_body: [
      'Cows don\'t care what time it is.', 'Just come from the barn.', 'Don\'t mind the boots.', 'Heifer\'s calving. Needed a break.',
      'Smells like rain and manure, I know.', 'Fence is down again out by the road.', 'Tractor threw a belt. Again.',
    ],
    order_body: ['#item#. That\'s it.', '#item#, #addr#.', 'Gimme #item#. Cash.', '#item#. Got exact change somewhere.', 'Just #item#.'],
    small_body: [
      'Good for the ground, bad for the hay.', 'Seen worse. Seen better.', 'Cold\'s hard on the calves.', 'Ground\'s too wet to plow anyhow.',
      'Almanac called it. Almanac always calls it.', 'Pond\'s got a skin of ice already.',
    ],
    where_body: ['Back to the barn.', 'Home. Fifty acres of mud.', 'Out to check the fence line.', 'Bed, then up at four.', 'Neighbor\'s. His bull got loose.'],
    idle_body: [
      'Price of feed\'s highway robbery.', 'Coyotes been at the chickens.', 'Ain\'t rained right in three years, now it won\'t quit.', 'My granddaddy cleared this ridge by hand.',
      'Bank wants their note. Bank always wants their note.', 'Barn cat had kittens. Want one?',
    ],
    farewell_body: ['Cows are waiting.', 'Don\'t work too late.', 'Holler if your car gets stuck.', 'Mind the potholes.', 'See you at the co-op.'],
    topic: ['the price of feed', 'the bank note', 'the coyotes', 'the hay', 'the co-op', 'the almanac'],
  },

  trucker: {
    defaultMood: ['weary', 'chatty', 'calm'],
    addr: ['buddy', 'driver', '#playerName#', 'chief'],
    greet_body: [
      'Satellite radio\'s the only company I\'ve got.', 'Four hundred miles down, two hundred to go.', 'Keep your lights on, a guy at the truck stop said you\'d be open.', 'Your coffee got a review on a trucker message board. Four stars.',
      'Rig\'s idling out front.', 'A state trooper was sitting at mile marker forty.', 'Made it. Barely.',
    ],
    order_body: ['#item#. Big as you got.', '#item#, driver.', 'Hit me with #item#.', '#item#. Gotta make Knoxville by six.', 'Just #item#. Gotta roll.'],
    small_body: [
      'Black ice on the grade.', 'Dispatch says it\'s worse north.', 'Jackknife outside Corbin. Nobody hurt.', 'Cold\'s fine. Fog\'s what gets you.',
      'Heater in the cab quit around London.', 'Seen three deer and a cop. Both kinds of trouble.',
    ],
    where_body: ['Knoxville, then Atlanta.', 'Down to Chattanooga with a load of carpet.', 'Wherever dispatch says.', 'Home, eventually. Indiana.', 'Up I-75. Long haul.'],
    idle_body: [
      'Ever drive a Peterbilt? Like steering a house.', 'Logbook says I slept. Logbook lies.', 'Heard a weird one on the radio last night.', 'Highway hypnosis is real.',
      'Diner up in Berea does a mean chicken fried steak.', 'Wife says I married the road.', 'You see things on the road at three in the morning.',
    ],
    farewell_body: ['Keep the shiny side up.', 'Drive safe.', 'Catch you at the next truck stop.', 'Back on the road.', 'Troopers are waiting.'],
    topic: ['the GPS', 'the weigh station', 'dispatch', 'the grade outside Corbin', 'diesel prices', 'my logbook'],
  },

  mom: {
    defaultMood: ['weary', 'nervous', 'calm'],
    addr: ['hon', 'sweetie', '#playerName#'],
    greet_body: [
      'Baby\'s in the car, I\'ll be quick.', 'Please tell me you have #itemShort#.', 'Teething. Nobody sleeps.', 'I look a mess, I know.',
      'Other half\'s on second shift.', 'Out at this hour, can you believe it?', 'Every store in town\'s closed but you.',
    ],
    order_body: ['#item#, please.', 'Just #item#. Quick as you can, #addr#.', '#item#. I counted it out.', '#item#. The baby\'s crying.', 'I need #item#.'],
    small_body: [
      'I bundled the baby up good.', 'I hope the car heater holds.', 'Cold makes the baby fussy.', 'Too cold to be out with a baby, I know.',
      'Little ears get cold so fast.', 'I didn\'t even notice. I haven\'t slept.',
    ],
    where_body: ['Home, before the baby wakes up.', 'Home. If the baby sleeps in the car, I\'ll drive all night.', 'Back home, hon.', 'My mother\'s, over the ridge.', 'Home. Then sleep, I hope.'],
    idle_body: [
      'The baby just learned to wave.', 'You got kids? No? Smart.', 'First tooth came in yesterday.', 'I swear the baby says "bye-bye" on purpose.',
      'If I fall asleep standing here, wake me up.', 'The pediatrician says it\'s just a phase.',
    ],
    farewell_body: ['Wish me luck.', 'Thank you, hon, really.', 'You\'re a lifesaver.', 'Get home safe.', 'Night, hon.'],
    topic: ['teething', 'the baby', 'diaper prices', 'my mother', 'second shift', 'sleep'],
  },

  teen: {
    defaultMood: ['chatty', 'nervous', 'irritable'],
    addr: ['man', 'dude', '#playerName#'],
    greet_body: [
      'Hey man.', 'Is the Slurpee machine working?', 'Don\'t tell my dad you saw me.', 'We\'re not doing anything, I swear.', 'Dude, you\'re open. Sweet.',
      'You sell prepaid phone minutes? Mine ran out.', 'My buddy\'s in the car.',
    ],
    order_body: ['#item#. Please?', 'Uh, #item#.', '#item#, man.', 'Lemme get #item#.', '#item#. And don\'t card me, ha.'],
    small_body: [
      'Cold? Nah. Okay, yeah.', 'I left my jacket at Darlene\'s.', 'It\'s cool. I mean literally.', 'Freezing. Heater in Mike\'s car is busted.',
      'I don\'t even feel it anymore.', 'Cold like the quarry in March.',
    ],
    where_body: ['The quarry.', 'Nowhere. Just driving around.', 'Darlene\'s. Her parents are out.', 'Home. Probably.', 'The Cineplex in Middlesboro, if we make the late show.'],
    idle_body: [
      'You burn CDs? My brother does. Hundreds of them.', 'School is so lame.', 'My brother says this place is haunted.', 'You ever been to the quarry at night?',
      'Can I charge my phone back there? Kidding.', 'My dad\'s gonna kill me.', 'Is it true the last guy quit after one week?',
    ],
    farewell_body: ['Later.', 'Peace out.', 'Catch you later, dude.', 'Don\'t tell anyone.', 'See ya, man.'],
    topic: ['the quarry', 'the Cineplex', 'burned CDs', 'Darlene', 'school', 'my dad'],
  },

  kid: {
    defaultMood: ['chatty', 'nervous'],
    addr: ['mister', 'sir', 'mister'],
    greet_body: ['Trick or treat!', 'Hi mister!', 'My mom said I could.', 'I\'m a ghost. Can you tell?', 'Do you have candy?', 'I\'m allowed. It\'s Halloween.'],
    order_body: ['#item#, please!', 'Um, #item#?', 'I have money. For #item#.', '#item#. I counted.', 'Can I have #item#?'],
    small_body: ['It\'s not THAT cold.', 'My mask keeps my face warm.', 'Mom\'s in the car with the heater.', 'I don\'t get cold. I\'m a ghost.', 'My nose is cold.'],
    where_body: ['Home. Mom says bedtime.', 'Trick-or-treating!', 'The car. Mom\'s waiting.', 'Grandma\'s house.', 'Home, I guess.'],
    idle_body: ['Do you like my costume?', 'I got a Snickers at the Petersons.', 'My brother\'s a vampire.', 'Do you get scared here?', 'I can whistle. Wanna hear?'],
    farewell_body: ['Bye mister!', 'Happy Halloween!', 'Thank you!', 'Mom! I got it!', 'Bye!'],
    topic: ['my costume', 'candy', 'Halloween', 'my brother', 'the Petersons'],
  },

  worker: {
    defaultMood: ['weary', 'irritable', 'calm'],
    addr: ['man', 'bud', '#playerName#'],
    greet_body: ['Shift change.', 'Mill\'s a furnace and outside\'s an icebox.', 'Don\'t touch my hands, they\'re black.', 'Foreman docked me again.', 'Graveyard crew, reporting.', 'Clock says I got eleven minutes.'],
    order_body: ['#item#. Same as always.', '#item#, #addr#.', 'Just #item#.', '#item#. Union break.', 'Gimme #item#.'],
    small_body: ['Mill\'s worse. Space heaters do nothing.', 'Line froze up twice tonight.', 'Cold\'s the only thing that keeps you awake on that line.', 'Better than the heat in August.', 'My hands haven\'t been warm since Labor Day.'],
    where_body: ['Graveyard at the mill.', 'Back to the line.', 'Mill. If the line\'s up.', 'Home, then back here, then the mill.', 'Union hall, then the mill.'],
    idle_body: ['Union\'s talking strike again.', 'Foreman\'s nephew got the promotion. Funny how that works.', 'Lost a glove in the machine. Glad it was just the glove.', 'Kid\'s got a book report on #presidentShort#.', 'Overtime\'s the only time.'],
    farewell_body: ['Back to the grind.', 'Clock\'s ticking.', 'Take it easy.', 'Don\'t let the boss see you sitting.', 'Later, man.'],
    topic: ['the union', 'the foreman', 'overtime', 'the line', 'the strike talk', 'the mill'],
  },
};
