/* GRAVE SHIFT — content tables: tells, red herrings, archetypes, nights, radio. */
(function(){
const PLAYER = 'Bobby';   // the attendant's name (monsters know it)
const QUESTIONS = {
  small: 'Cold one tonight, huh?',
  where: 'Where you headed this late?',
  date:  'Settle a bet for me. What year is it, and who\'s president?'
};

/* Tells: cat = observe|talk|cam|purchase. Monsters get 1-3. Text has obvious (o) and subtle (s) variants. */
const TELLS = {
  fingers:   {cat:'observe', region:'hands', label:'Six fingers',
    o:'Six fingers on the hand holding the cash. You count twice. Six.',
    s:'Their hand lies flat on the counter. You count the knuckles and lose track somewhere past five.'},
  shadow:    {cat:'observe', region:'floor', label:'Shadow falls the wrong way',
    o:'The lights are behind you, so every shadow falls toward the door. Theirs points straight at you.',
    s:'Their shadow is a beat behind them. When they lean, it leans a moment later.'},
  noBlink:   {cat:'observe', region:'face', label:'Never blinks',
    o:'You watch them for a full minute. They don\'t blink. Not once.',
    s:'Their eyes are very wet. You don\'t catch them blinking.'},
  noBreath:  {cat:'observe', region:'face', label:'Breath doesn\'t fog',
    o:'The heater\'s been busted all week and your breath clouds the glass. Theirs doesn\'t. They aren\'t breathing.',
    s:'Your breath fogs the cold air. You don\'t see theirs, even when they talk.'},
  wrongDecade:{cat:'observe', region:'clothes', label:'Clothes from the wrong decade',
    o:'A wool suit with a skinny tie and a felt fedora, straight out of a 1952 catalog. Not a wrinkle on it.',
    s:'The clothes are old-fashioned and pressed. They smell like cedar, and something under the cedar.'},
  footprints:{cat:'observe', region:'floor', label:'Footprints don\'t match the weather',
    o:'@FOOT_O', s:'@FOOT_S'},
  repeats:   {cat:'talk', q:'small', label:'Repeats your words back',
    o:'"Cold one tonight, huh?"\n(It\'s your exact words, in your exact voice.)',
    s:'"Cold one tonight... huh."\n(Your own words, a little off, like a bad recording.)'},
  lateLaugh: {cat:'talk', q:'small', label:'Laughs a beat late',
    o:'...\n...\n"Ha. Ha. Ha." (The laugh comes much too late.)',
    s:'"...Heh." (The smile shows up a second after the laugh.)'},
  unasked:   {cat:'talk', q:'where', label:'Answers an unasked question',
    o:'"Pump two. No, I don\'t need a receipt. Yes, it\'s been raining since Tuesday."\n(You didn\'t ask any of that.)',
    s:'"No, I don\'t need a receipt."\n(You hadn\'t offered one yet.)'},
  year:      {cat:'talk', q:'date', label:'Doesn\'t know the year',
    o:'"1951. Mr. Truman\'s doing a fine job."',
    s:'"The year it is. Same as it always is. The man in the big white house."'},
  name:      {cat:'talk', q:'small', label:'Knows your name',
    o:'"Sure is, @P." (You aren\'t wearing a name tag tonight.)',
    s:'"Mm. You should get home safe, @P." (You never told them your name.)'},
  invite:    {cat:'talk', q:'where', label:'Wants to be invited behind the counter',
    o:'"Nowhere. Could you invite me back there with you? Just say the words. \'Come in.\'"',
    s:'"Oh, nowhere much. It looks warmer back there. You wouldn\'t mind, would you?"'},
  camMissing:{cat:'cam', label:'Missing from the store camera',
    o:'CAM 2: the counter. You\'re on screen, alone. Nobody is standing across from you.',
    s:'CAM 2: the counter. You on one side. On the other side, a smear of static the shape of nothing.'},
  camFacing: {cat:'cam', label:'Faces the wrong way on camera',
    o:'CAM 2: the customer is turned away from you, with the back of their head to the counter. In person, they\'re looking right at you.',
    s:'CAM 2: you can\'t make out a face, only hair, even though they\'re facing you.'},
  camTall:   {cat:'cam', label:'Wrong silhouette on camera',
    o:'CAM 2: the figure at the counter is too tall. Its head is out of frame and its arms hang past its knees.',
    s:'CAM 2: the figure at the counter looks taller than it should. A lot taller.'},
  noHeadlights:{cat:'cam', label:'Dark car with someone inside',
    o:'CAM 1: their car is at pump two with the lights off and the engine running. Someone is still in the driver\'s seat. They said they came alone.',
    s:'CAM 1: a dark car at the pumps. Something sits behind the wheel, perfectly still.'},
  clockGlitch:{cat:'cam', label:'Camera clock glitches around them',
    o:'CAM 2: the timestamp scrambles while they\'re in frame: 3:66, 0:00, 9:9?. It reads fine on every other camera.',
    s:'CAM 2: the time stamp stutters and skips a few minutes whenever they move.'},
  bulk:      {cat:'purchase', slot:'item', label:'Strange bulk purchase',
    items:['SARDINES ×14','TABLE SALT, every box','RAW GROUND BEEF, 6 LB','KITCHEN MATCHES ×40','LARD ×9 TINS']},
  oldMoney:  {cat:'purchase', slot:'money', label:'Wrong money',
    items:['SILVER DOLLAR, 1878','$5 BILL, soaking wet, river smell','$10 BILL, SERIES 1994','HALF-DIME, 1802']},
  inconsistent:{cat:'talk', q:'where', label:'Earl doesn\'t remember his order',
    o:'"Headed home. And, uh, what is it I usually get?"\n(Earl has bought Winstons every night for nine years.)',
    s:'"Same as always, kid. Pack of... the red ones."\n(Earl smokes Winstons. Winstons are white and red. He never says "kid.")'}
};
const FOOT = {
  rain:{o:'It\'s pouring outside, and they\'re bone dry. There aren\'t any tracks on the mat.', s:'It\'s raining, but their shoes look dry.'},
  dry: {o:'It\'s a clear, dry night, and they left a trail of wet footprints from the door. The prints smell like pond water.', s:'There are damp prints on the mat. It hasn\'t rained tonight.'}
};

/* Red herrings: humans only, max 1. */
const HERRINGS = {
  shortFinger:{cat:'observe', region:'hands', label:'Missing finger (sawmill)', o:'Only four fingers on the left hand, with an old pink scar where the pinky was. "Sawmill," they say before you can ask.'},
  twitchy:   {cat:'observe', region:'face', label:'Twitchy, blinks constantly', o:'Red eyes, jittery, blinking constantly. Way too much coffee and not enough sleep.'},
  drunk:     {cat:'talk', q:'date', label:'Drunk, fuzzy on the date', o:'"Uh... \'76? No, \'77. Carter. The peanut farmer. Heh." (They smell like a whiskey barrel.)'},
  mask:      {cat:'observe', region:'face', label:'Halloween mask', o:'A rubber Halloween mask. Under the edge you can see a freckled neck and a Scout neckerchief. Just a kid out trick-or-treating late.'},
  jerky:     {cat:'purchase', slot:'item', label:'Bulk jerky (long haul)', items:['BEEF JERKY ×20 ("Long haul to Tulsa.")']},
  pennies:   {cat:'purchase', slot:'money', label:'Pays in rolled pennies', items:['ROLLED PENNIES. They count out exactly.']},
  waves:     {cat:'cam', label:'Waves at the camera', o:'CAM 2: they look straight up into the camera and wave. Then they go back to counting change.'},
  oldSuit:   {cat:'observe', region:'clothes', label:'Funeral suit (just buried his brother)', o:'A dated black suit and a fedora. "Buried my brother today," he says. There\'s a funeral program sticking out of his pocket.'}
};

/* Archetypes: look + normal lines. */
const ARCH = [
  {id:'trucker', name:'Trucker', hat:'cap', shirt:'#8b2e1f', plaid:true, beard:0.6, buys:['COFFEE + NO-DOZ','$10 DIESEL, PUMP 4'],
    greet:'"Evenin\'. Coffee, black, and ten on four."', small:'"Cold enough to freeze the brakes."', where:'"Memphis by sunup, Lord willing."'},
  {id:'nurse', name:'Night Nurse', hat:'nurse', shirt:'#e9e4d8', buys:['TAB COLA + ASPIRIN'], fem:true,
    greet:'"Hi, hon. Just a Tab and some aspirin."', small:'"Colder in the ER. They keep it like a meat locker."', where:'"Home. Double shift at County."'},
  {id:'farmer', name:'Farmer', hat:'straw', shirt:'#3c5a7a', overalls:true, beard:0.3, buys:['BAG OF ICE + BAIT'],
    greet:'"Bag of ice and a dozen nightcrawlers."', small:'"Good for the corn, I guess."', where:'"Back to the farm. Cow\'s calving."'},
  {id:'suit', name:'Salesman', hat:'none', shirt:'#6b4a2b', tie:true, buys:['MAP OF KENTUCKY + GUM'], glasses:0.5,
    greet:'"Got a map of Kentucky? And Juicy Fruit."', small:'"Wish I\'d sold more vacuums than I got wet."', where:'"Lexington. Sales convention, God help me."'},
  {id:'teen', name:'Teenager', hat:'none', shirt:'#4a5e8a', longHair:true, buys:['2 SLURPEES + ZIG-ZAGS'],
    greet:'"Uh, two Slurpees? Cherry. Thanks, man."', small:'"Totally, man. Freezing."', where:'"Bonfire out at the quarry. You should come, man."'},
  {id:'mom', name:'Housewife', hat:'scarf', shirt:'#c8641f', fem:true, buys:['MILK + DIAPERS'],
    greet:'"Milk and a pack of diapers, please. Baby won\'t sleep."', small:'"Mm-hm. Little one\'s got the croup."', where:'"Home. Before he wakes his daddy."'},
  {id:'priest', name:'Priest', hat:'none', shirt:'#1c1c1c', collar:true, glasses:0.6, buys:['CANDLES + COFFEE'],
    greet:'"Bless you. A box of candles, if you have them."', small:'"Cold, yes. Warm hearts, though."', where:'"Last rites out on Miller Road."'},
  {id:'hippie', name:'Drifter', hat:'band', shirt:'#7a8b3c', longHair:true, glasses:0.7, beard:0.5, buys:['GRANOLA + MATCHES'],
    greet:'"Peace. Granola bar and some matches?"', small:'"Groovy cold, man. Like the earth\'s asleep."', where:'"Wherever the road goes. California, eventually."'},
  {id:'worker', name:'Mill Worker', hat:'hard', shirt:'#5a5a3a', beard:0.4, buys:['PACK OF KOOLS + SODA'],
    greet:'"Pack of Kools and an RC."', small:'"Mill\'s colder. Heat\'s busted there too."', where:'"Graveyard shift at the mill. Like you."'},
  {id:'oldlady', name:'Old Woman', hat:'none', shirt:'#6a3f5a', fem:true, gray:true, glasses:0.9, buys:['CAT FOOD + PRUNES'],
    greet:'"Two cans of cat food, dear. Whiskers is fussy."', small:'"My knees told me this morning."', where:'"Home, dear. I don\'t sleep much anymore."'}
];
const EARL = {id:'earl', name:'Earl (regular)', hat:'cap', capText:'EARL', shirt:'#2f4f3f', plaid:true, beard:1, mustache:true, gray:true,
  buys:['WINSTONS + COFFEE'], greet:'"Evenin\', kid. The usual. Winstons and a coffee."',
  small:'"Cold? Son, in \'51 the creek froze solid."', where:'"Same as always, kid. Home to Mabel."'};
const BOSS = {id:'boss', name:'The Gentleman', hat:'fedora', shirt:'#151515', tie:true, suit:true, buys:['NOTHING. "Just the company."'],
  greet:'"Good evening, @P. Terrible weather. Would you be so kind as to let me wait it out back there with you?"',
  small:'"Cold out here, @P. It\'s warm back there. Say the words and I\'ll come in."',
  where:'"Where am I headed? Behind that counter. Only if you invite me. Go on, say it."',
  date:'"The year doesn\'t matter to me, @P. It never has. Let me in."'};

const DATE_OK = ['"October... 27th? 1977. Jimmy Carter. Why, you lose track?"','"\'77. Carter\'s in. Peanut man."','"1977, last I checked. President Carter."'];
const RATE = 2.30; // 1977 minimum wage per hour

/* Night configs. Each night changes 1-2 levers. */
const NIGHTS = [
  {n:1, date:'Mon Oct 24', count:5, monsters:1, tells:[2,3], cats:['observe'], subtle:false, herring:0, cost:0, power:0, calls:3, weather:'rain', earl:'human',
   intro:'Tutorial night. Look close. They aren\'t trying hard yet.'},
  {n:2, date:'Tue Oct 25', count:6, monsters:2, tells:[1,2], cats:['observe','cam','purchase'], camOnly:1, subtle:false, herring:0, cost:0, power:0, calls:3, weather:'dry',
   intro:'Clear sky tonight. Check the cameras. Some of them only show up on tape.'},
  {n:3, date:'Wed Oct 26', count:7, monsters:[2,3], tells:[1,2], cats:['observe','cam','purchase','talk'], subtle:false, herring:0.5, cost:15, power:0, calls:3, weather:'rain', earl:'human',
   intro:'From tonight, every action costs 15 minutes. Not every odd duck is a wolf.'},
  {n:4, date:'Thu Oct 27', count:7, monsters:2, tells:[1,1], cats:['observe','cam','purchase','talk'], subtle:true, herring:0.5, cost:15, power:0.35, calls:3, weather:'rain', earl:'mimic',
   intro:'Storm\'s knocking the power around. A familiar face is the easiest one to wear.'},
  {n:5, date:'Fri Oct 28', count:5, monsters:2, boss:true, tells:[1,1], cats:['observe','cam','purchase','talk'], subtle:true, herring:0.7, cost:15, power:0.2, calls:2, sheriffSlow:true, weather:'rain',
   intro:'The last shift of Halloween week. The sheriff is spread thin, so calls take an hour and he needs to trust you. Don\'t let anything behind the counter.'}
];

const RADIO = {
  1:['…WGHC 1170, keepin\' you company through the dark. If it\'s cold enough to see your breath, it\'s cold enough to see theirs…',
     '…count the fingers on your change, friends. Always count…','…rain through dawn over Hollow Creek. Folks, watch your shadows…'],
  2:['…clear skies tonight. Nothing should be coming in wet…','…if they ain\'t on the TV, they ain\'t in the room…',
     '…the eye in the ceiling don\'t lie, even when they do…','…old money spends funny after midnight…'],
  3:['…not every odd duck is a wolf, son. Drunks forget the date. Kids wear masks…','…ask \'em the year. The old ones always get it wrong…',
     '…the clock\'s running, friend, and so are you…','…a man who answers what you didn\'t ask has been listening a long time…'],
  4:['…power company reports outages all along Route 9…','…a familiar face is the easiest one to wear…',
     '…ask a regular what he always orders…','…the ones that don\'t blink have nowhere to be…'],
  5:['…last shift of Halloween week, Hollow Creek. Don\'t let anything in. Not behind the counter. Not ever…','…Sheriff\'s stretched thin tonight. Be sure before you call…',
     '…whatever you do, don\'t say "come in"…','…almost dawn. Almost…']
};

window.GSData = {PLAYER, QUESTIONS, TELLS, FOOT, HERRINGS, ARCH, EARL, BOSS, DATE_OK, RATE, NIGHTS, RADIO};
})();
