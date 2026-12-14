# Act I — every customer, tell and night event (verbatim from data/customers3d.json)

Part of [Act I](ACT1.md). Route 9 Gas-N-Go, Hollow Creek, October 2005. Shift 22:00–06:00. 31 customers (13 are monsters), 18 night events. Names were changed in the Act I story pass (the file keeps the original ids, e.g. `n1-c1-earl-hodge` is now Earl Dukes). A "tell" is what gives a monster away; **obvious** is the text shown on easier nights and **subtle** on harder ones (nights 3–5 use subtle tells on some nights, see each night's rules line). Camera captions are what CAM 2 shows while the customer is at the counter.

Monster lineage: a refused monster returns later in a new skin (e.g. Walter Hale returns Night 4 as Rev. Ellis Calhoun); the Night 4 Earl is a mimic of the Night 1 Earl; the Night 5 Gentleman is the Second Shift's first form.


### Night 1 — Mon Oct 24 (rain)

Tutorial night. Look close. They aren't trying hard yet. Walk the pumps, the back room, and the breaker so you know the way.

Rules this night: 3 sheriff calls allowed; a sheriff call takes 20 min; an action costs 0 min; tells are OBVIOUS.

#### 1.1 Earl Dukes — human · regular · arrives 22:12 · id `n1-c1-earl-hodge`

- **Look:** Stocky Black man in his late fifties, gray beard and mustache, faded forest-green plaid over a white tee, oil-stained mesh cap with EARL in iron-on letters, wedding band, coffee-stained fingers. Walks like his knees hurt. Smells like cigarettes and motor oil.
- **Greeting:** "Evenin', kid. The usual. cigarettes and a coffee."
- **Ask "Cold one tonight, huh?":** "Cold? Son, in '51 the creek froze solid. This is a spring thaw."
- **Ask "Where you headed this late?":** "Same as always, kid. Home to Mabel. She leaves the porch light on."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "2005, last I checked. Bush. You lose a day back here or what?"
- **Buys:** CIGARETTES + COFFEE · pays EXACT CHANGE · sale $4.39
- **Tells:** none (a real person)
- **Lineage:** source — Night-1 regular. The N4 mimic must contrast: he always orders cigarettes, calls you kid, and talks about Mabel and the '51 freeze.
- **CAM 2 caption:** obvious: "CAM 2: Earl at the counter in the EARL cap, buying cigarettes like he always does. Grainy, but he's there. The timestamp holds." / subtle: "CAM 2: the regular, same plaid, same slouch. The DVR likes him fine."

#### 1.2 Diane Coleman — human · nurse · arrives 23:05 · id `n1-c2-diane-cole`

- **Look:** Black woman, early thirties, wrinkled white nurse's uniform under a beige cardigan, hair in a bun, practical shoes dark with rain, County Hospital badge on a clip, tired bloodshot eyes, a smear of betadine on one cuff.
- **Greeting:** "Hi, hon. Just a Tab and some aspirin."
- **Ask "Cold one tonight, huh?":** "Colder in the ER. They keep it like a meat locker."
- **Ask "Where you headed this late?":** "Home. Double shift at County. If the roads haven't washed out."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "'05. Bush. Feels like the shift started in '03, though."
- **Buys:** DIET COLA + ASPIRIN · pays $5 BILL, SERIES 2003 · sale $4.24
- **Tells:** none (a real person)
- **CAM 2 caption:** obvious: "CAM 2: a nurse in whites at the register, badge catching the fluorescents. She rubs one eye and stays in frame." / subtle: "CAM 2: she's on the tape, tired, counting her change. Nothing missing."

#### 1.3 Walter Hale — MONSTER · salesman-from-1952 · arrives 00:38 · id `n1-c3-walter-hale`

- **Look:** Thin, ageless white man in a wool charcoal suit, skinny black tie, and a felt fedora. Not a wrinkle. Not a raindrop on him, though it is pouring. Pale polite smile, catalog-model posture, cedar on the clothes and river mud underneath. Hands very clean.
- **Greeting:** "Good evening. Got a map of Kentucky? And Juicy Fruit, if you still carry it."
- **Ask "Cold one tonight, huh?":** "A brisk night. Good weather for paying calls."
- **Ask "Where you headed this late?":** "Lexington. A sales convention. Vacuums. God help me."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "2005. President Bush. A fine year to be selling."
- **Buys:** MAP OF KENTUCKY + GUM · pays $10 BILL, SERIES 1950 · sale $3.49
- **Tells:**
  - `wrongDecade` (observe, at counter, sanity −4): obvious: "A wool suit with a skinny tie and a felt fedora, straight out of a 1952 catalog. Not a wrinkle on it. Not a drop of this rain, either." / subtle: "The clothes are old-fashioned and pressed. They smell like cedar, and something under the cedar."
  - `noBreath` (observe, at counter, needs proximity, sanity −5): obvious: "The heater's been busted all week and your breath clouds the glass. His doesn't. He isn't breathing." / subtle: "Your breath fogs the cold air. You don't see his, even when he talks."
- **Lineage:** source — If refused, returns on Night 4 as Rev. Ellis Calhoun. If served or called, the N4 slot still fills with the same thing in a new skin.
- **CAM 2 caption:** obvious: "CAM 2: a man in a dark suit and fedora at the counter, very still, waiting on a map and a pack of gum. He's in frame the whole time." / subtle: "CAM 2: the suit drinks a lot of the light. The picture holds. He's on the tape, polite and still."

#### 1.4 Roosevelt Belcher — human · farmer · arrives 02:05 · id `n1-c4-ray-belcher`

- **Look:** Black man, mid-forties, straw hat dark with rain, denim overalls over a navy work shirt, mud to the knees, cracked hands, a chew in his lip, a fading bruise on one knuckle.
- **Greeting:** "Bag of ice and a dozen nightcrawlers, if they ain't drowned."
- **Ask "Cold one tonight, huh?":** "Good for the corn, I guess. Not good for the lane."
- **Ask "Where you headed this late?":** "Back to the farm. Cow's calving. She don't wait on weather."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "October 27th, '05. Bush. Why, you lose track back here?"
- **Buys:** BAG OF ICE + BAIT · pays $1 BILLS + CHANGE · sale $3.49
- **Tells:** none (a real person)
- **CAM 2 caption:** obvious: "CAM 2: a farmer in overalls, mud on the cuffs, laying ice and bait on the counter. He looks at the lens once, then away. Ordinary picture." / subtle: "CAM 2: he's there, a little stooped, dripping on the mat. The scanlines don't mind him."

#### 1.5 Red Mooney — human · trucker · arrives 04:20 · id `n1-c5-red-mooney`

- **Look:** Big red-bearded trucker, rust-red flannel, mesh cap, soaked shoulders, a CB mic clipped to his pocket, a thermos already in one hand, diesel on his boots, kind tired eyes.
- **Greeting:** "Evenin'. Coffee, black, and ten on four."
- **Ask "Cold one tonight, huh?":** "Cold enough to freeze the brakes. I'll idle 'em a minute."
- **Ask "Where you headed this late?":** "Memphis by sunup, Lord willing. Rain's been sitting on I-75."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "'05. Bush is in. The Texas fellow. You all right, pal? You look beat."
- **Buys:** COFFEE + ENERGY DRINK · pays $10 BILL, SERIES 1969 · sale $2.88
- **Tells:** none (a real person)
- **CAM 2 caption:** obvious: "CAM 2: a big man in a rust flannel, thermos in one hand, poking a wet bill across the counter. Grainy, in frame, yawning." / subtle: "CAM 2: the trucker's on the tape. Shoulders fill most of the shot. Timestamp is fine."

**Night 1 events**

- **23:35 pumps** (`n1-evt-pumps`, costs 6 min): After Diane leaves, her hatchback is still at pump 1 with the lights on. Walking out in the rain teaches the pump lot. Inside: a child's seat, a County Hospital parking sticker, a tote of chart notes. A normal car, left running because she was tired. Clue: Diane Coleman is what she says she is. The lot can be walked. Headlights are worth checking. (about `n1-c2-diane-cole`) If ignored: The headlights stay on until the battery dies. Later a dark car in that stall is easier to misread.
- **00:50 back-room** (`n1-evt-backroom`, costs 8 min): A drip starts in the beer cooler after Walter Hale arrives. Pond-water smell. A 1952 vacuum-cleaner catalog page is stuck to the floor. Wet prints lead FROM the cooler, not from the back door. Clue: Hale did not come in from the rain. He came up through the cooler. (about `n1-c3-walter-hale`) If ignored: The drip gets louder. A Sanity tick. Hale's unsourced wet prints spread to the counter mat and muddy later reads.
- **03:10 breaker** (`n1-evt-breaker`, costs 5 min): A single flicker. The breaker box is in the back hall, labeled, and is fine. This is the tutorial walk to the box so Night 4 is not the first time you go. Clue: The breaker lives in the back hall. You can reach it in the dark. If ignored: The fluorescent over the counter buzzes and observe checks are harder for the next customer.

### Night 2 — Tue Oct 25 (dry)

Clear sky tonight. Nothing should be coming in wet. Check the office DVR monitors and the convex mirrors. Some of them only show up on the DVR, or not at all.

Rules this night: 3 sheriff calls allowed; a sheriff call takes 20 min; an action costs 0 min; tells are OBVIOUS.

#### 2.1 LaShonda Tillman — human · mom · arrives 22:20 · id `n2-c1-linda-voss`

- **Look:** Black woman, early thirties, orange-print housedress, floral headscarf tied under the chin, a cardigan slipping off one shoulder, dry shoes on a dry night, a smear of baby powder on her wrist.
- **Greeting:** "Milk and a pack of diapers, please. Baby won't sleep."
- **Ask "Cold one tonight, huh?":** "Mm-hm. Little one's got the croup. I just needed air."
- **Ask "Where you headed this late?":** "Home. Before he wakes his daddy. I left the radio on for him."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "2005, last I checked. President Bush. Why?"
- **Buys:** MILK + DIAPERS · pays $5 BILL, SERIES 2003 · sale $9.28
- **Tells:** none (a real person)
- **CAM 2 caption:** obvious: "CAM 2: a woman in a headscarf with milk and diapers. She glances up at the camera the way people do when they notice it, then back to her purse." / subtle: "CAM 2: she's in frame, bouncing a little, like she's got somewhere to be. The picture is clean enough."

#### 2.2 DeMarcus Peck — human · teen · arrives 23:10 · id `n2-c2-jimmy-peck`

- **Look:** Skinny Black teenager, short fade, denim jacket over a navy tee, a cheap beaded bracelet, dry sneakers, a rash of acne, trying to look older than sixteen.
- **Greeting:** "Uh, two slushies? Cherry. Thanks, man."
- **Ask "Cold one tonight, huh?":** "Totally, man. Freezing out by the quarry already."
- **Ask "Where you headed this late?":** "Bonfire out at the quarry. You should come, man. After your shift."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "'05. Bush. My civics teacher won't shut up about it."
- **Buys:** 2 SLUSHIES + ROLLING PAPERS · pays $1 BILLS + CHANGE · sale $2.73
- **Tells:** none (a real person)
- **CAM 2 caption:** obvious: "CAM 2: a long-haired kid with two cherry slushies. He grins at the lens, then looks embarrassed about it. He's on the tape." / subtle: "CAM 2: the teenager's in the shot, fidgeting. Ordinary static, ordinary boy."

#### 2.3 Curtis Hall — MONSTER · mill-worker · arrives 00:05 · id `n2-c3-curtis-hall`

- **Look:** Lean white man in a scuffed yellow hard hat and an olive work shirt with a faded mill patch. The face seems to arrive a half-second after the body. Hands look right until you try to remember the knuckles. No dirt on a mill worker's cuffs.
- **Greeting:** "Pack of menthols and an RC."
- **Ask "Cold one tonight, huh?":** "Mill's colder. Heat's busted there too."
- **Ask "Where you headed this late?":** "Graveyard shift at the mill. Like you."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "2005. Bush. Same as it was yesterday."
- **Buys:** PACK OF MENTHOLS + SODA · pays EXACT CHANGE · sale $4.25
- **Tells:**
  - `camMissing` (camera, at office-crt, sanity −6): obvious: "CAM 2: the counter. You're on screen, alone. Nobody is standing across from you. In the room, he is still there, waiting on his menthols." / subtle: "CAM 2: the counter. You on one side. On the other side, a smear of static the shape of nothing."
  - `noReflection` (reflection, at aisle, needs proximity, sanity −5): obvious: "The convex aisle mirror shows the racks, the door, and you at the counter. It does not show him. The space where he stands is just more linoleum." / subtle: "In the convex mirror his lane of the aisle looks a little empty, like the glass skipped him."
- **CAM 2 caption:** obvious: "CAM 2: the counter. You're on screen, alone. Nobody is standing across from you. In the room, he is still there, waiting on his menthols." / subtle: "CAM 2: the counter. You on one side. On the other side, a smear of static the shape of nothing."

#### 2.4 Brother Harold Oates — human · priest · arrives 01:00 · id `n2-c4-fr-donnelly`

- **Look:** Older Black deacon, thin, dark suit, white shirt, wire glasses, a worn hymnal under one arm, dry dust on his shoes, a kind mouth that has said too many last rites this month.
- **Greeting:** "Bless you. A box of candles, if you have them. And a coffee."
- **Ask "Cold one tonight, huh?":** "Cold, yes. Warm hearts, though. That's the work."
- **Ask "Where you headed this late?":** "Last rites out on Miller Road. An old man. Peaceful, I hope."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "Two thousand five. President Bush. I voted for the other fellow, but we pray for all of them."
- **Buys:** CANDLES + COFFEE · pays $5 BILL, SERIES 1969 · sale $2.38
- **Tells:** none (a real person)
- **CAM 2 caption:** obvious: "CAM 2: a priest in black at the counter, collar bright in the bloom, candles and a coffee. He doesn't look at the camera. He's there." / subtle: "CAM 2: clerical black, a quiet man in frame. The timestamp doesn't skip."

#### 2.5 Sol Reyes — human · hippie · arrives 02:15 · id `n2-c5-sol-reyes`

- **Look:** Sun-browned woman in her late twenties, army jacket over a green shirt, a patterned bandana, wire glasses, a canvas rucksack, dry trail dust on her boots, a kind tired grin.
- **Greeting:** "Peace. Granola bar and some matches?"
- **Ask "Cold one tonight, huh?":** "Groovy cold, man. Like the earth's asleep."
- **Ask "Where you headed this late?":** "Wherever the road goes. California, eventually. I walk the shoulder."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "two thousand five. Bush. I was in a field in Ohio when he got in."
- **Buys:** GRANOLA + MATCHES · pays EXACT CHANGE · sale $1.79
- **Tells:** none (a real person)
- **CAM 2 caption:** obvious: "CAM 2: a woman in an army jacket and a bandana, counting exact change. She looks tired and real. Grainy, but she's on the tape." / subtle: "CAM 2: the drifter's in the shot, rucksack on one shoulder. Ordinary picture."

#### 2.6 Hank Loomis — MONSTER · trucker · arrives 03:20 · id `n2-c6-hank-loomis`

- **Look:** Broad white man in a brown barn coat and a seed cap, a week of stubble, a smile that shows too many back teeth. He says he came alone. His eyes don't quite point at the same spot.
- **Greeting:** "Evenin'. Coffee, black, and ten on two. Came in alone. Long haul."
- **Ask "Cold one tonight, huh?":** "Cold enough. I'll idle her a minute."
- **Ask "Where you headed this late?":** "Tulsa by noon. Just me and the radio."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "'05. Bush. Why, you writing a paper?"
- **Buys:** COFFEE + ENERGY DRINK · pays $20 BILL, SERIES 1969 · sale $2.88
- **Tells:**
  - `camFacing` (camera, at office-crt, sanity −6): obvious: "CAM 2: the customer is turned away from you, with the back of his head to the counter. In person, he's looking right at you." / subtle: "CAM 2: you can't make out a face, only hair, even though he's facing you."
  - `windowReflection` (reflection, at door, needs proximity, sanity −5): obvious: "In the glass of the front door, the man at the counter has no face, only a smooth pale oval under the seed cap. When you look back, his face is there, smiling." / subtle: "The door glass shows him a little late, and for a blink the face in the glass is turned the other way."
  - `noHeadlights` (camera, at pumps, sanity −5): obvious: "CAM 1: his Ford is at pump two with the lights off and the engine running. Someone is still in the driver's seat. He said he came alone." / subtle: "CAM 1: a dark car at the pumps. Something sits behind the wheel, perfectly still."
- **CAM 2 caption:** obvious: "CAM 2: the customer is turned away from you, with the back of his head to the counter. In person, he's looking right at you." / subtle: "CAM 2: you can't make out a face, only hair, even though he's facing you."

**Night 2 events**

- **00:25 back-room** (`n2-evt-backroom`, costs 8 min): The convex mirror in the back hall shows Curtis Hall standing in the aisle. When you turn, he is at the counter. His hard hat is on a hook in the back, still warm, and he is also wearing it. Clue: Curtis does not occupy space the way a man should. The hall mirror and the man can disagree. (about `n2-c3-curtis-hall`) If ignored: You later find the spare hat gone. Something in a hard hat is in the aisle while he is still at the register.
- **03:35 pumps** (`n2-evt-pumps`, costs 8 min): Hank's Ford is at pump 2, lights off, engine running. From the lot you can see a second figure in the driver's seat, perfectly still. He told you he came alone. Clue: Someone, or something, is still in Hank's truck. He did not come alone. (about `n2-c6-hank-loomis`) If ignored: The figure is gone when you finally look, and something is trying the padlock on the back door.
- **03:50 breaker** (`n2-evt-breaker`, costs 10 min): A brief brown-out smears the camera timestamps. If you flip the box, the office DVR monitors come back clean and CAM 2 shows Hank facing the wrong way while he faces you. Clue: The cameras recover if you walk to the box. Around Hank they still lie. (about `n2-c6-hank-loomis`) If ignored: Cameras stay noisy for the rest of the night. Clock and facing tells are harder to trust.

### Night 3 — Wed Oct 26 (rain)

From tonight, every action costs 15 minutes. Not every odd duck is a wolf. Watch shadows and the mat by the door.

Rules this night: 3 sheriff calls allowed; a sheriff call takes 20 min; an action costs 15 min; tells are OBVIOUS.

#### 3.1 Tom Briggs — human · trucker · arrives 22:15 · id `n3-c1-tom-briggs`

- **Look:** Heavy-set white trucker, sweat-darkened cap, a western shirt under a vinyl rain jacket, a sunburn line across his forehead, a genuine laugh, arms full of jerky bags like he's packing a week.
- **Greeting:** "Evenin'. Twenty of the jerky. Long haul to Tulsa."
- **Ask "Cold one tonight, huh?":** "Colder in the cab once the rain gets in the vents."
- **Ask "Where you headed this late?":** "Tulsa. I ain't stopping but for fuel and this. Rig's on pump three."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "2005. Bush. I got a bumper sticker that still says Kerry."
- **Buys:** BEEF JERKY x20 · pays $20 BILL, SERIES 1969 · sale $25.8
- **Tells:**
  - `jerky` (purchase, RED HERRING, at counter, sanity −0): obvious: "Twenty bags of beef jerky. "Long haul to Tulsa," he says. His rig is on CAM 1, lights on, nobody else inside." / subtle: "A lot of jerky. He nods at the lot. The rig is really there."
- **CAM 2 caption:** obvious: "CAM 2: a trucker at the counter with a stack of jerky almost up to his chin. He looks up into the camera, grins, and pats the pile. He's in frame. The pile is just jerky." / subtle: "CAM 2: arms full, he glances at the lens like he knows it's there. The picture's crowded, not empty."

#### 3.2 Clara Whitlock — MONSTER · drowned-woman · arrives 22:55 · id `n3-c2-clara-whitlock`

- **Look:** Pale white woman, mid-twenties, dark hair plastered in a way that isn't wet, a faded summer housedress the rain should have ruined and hasn't, bare calves, pond smell, a polite small-town smile that doesn't reach the eyes. No coat. No umbrella.
- **Greeting:** "Evening. A pack of matches, please. And a Tab, if it's cold."
- **Ask "Cold one tonight, huh?":** "It is, isn't it. I don't feel it much anymore."
- **Ask "Where you headed this late?":** "Just down to the river road. I know the way."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "2005. Mr. Bush. I keep up, when I can."
- **Buys:** DIET COLA + MATCHES · pays EXACT CHANGE · sale $1.25
- **Tells:**
  - `footprints` (footprint, at door, needs proximity, sanity −5): obvious: "It's pouring outside, and she's bone dry. There aren't any tracks on the mat. The dress should be soaked. It isn't." / subtle: "It's raining, but her shoes -- if that's what they are -- look dry. The mat behind her is clean."
  - `shadow` (shadow, at counter, sanity −5): obvious: "The fluorescents are behind you, so every shadow falls toward the door. Hers points straight at you, and it ripples, like it's underwater." / subtle: "Her shadow is a beat behind her. When she leans, it leans a moment later, and the edge of it looks wet."
  - `noBreath` (observe, at counter, needs proximity, sanity −2): obvious: "The heater's been busted all week and your breath clouds the glass. Hers doesn't. She isn't breathing. There's a faint pond smell when she talks." / subtle: "Your breath fogs the cold air. You don't see hers, even when she speaks, and the air in front of her mouth stays still."
- **CAM 2 caption:** obvious: "CAM 2: a pale woman at the register, dark hair, a light dress. She hardly moves. The rain crawls down the window behind her. She's on the tape." / subtle: "CAM 2: she takes up a quiet piece of the frame. The picture holds. Nothing skips."

#### 3.3 Gwen Stover — human · worker · arrives 23:40 · id `n3-c3-peg-stover`

- **Look:** Wiry Black woman, forties, a hard hat under one arm, olive work shirt, a faded mill patch, rain on her shoulders, an old pink scar where the left pinky was. She sets the pack of menthols down with her four-fingered hand like she's tired of people staring.
- **Greeting:** "Pack of menthols and an RC. Don't mind the hand. Sawmill, twelve years back."
- **Ask "Cold one tonight, huh?":** "Mill's colder. Heat's busted there too. Same story every October."
- **Ask "Where you headed this late?":** "Graveyard shift at the mill. Like you. I'll be in the canteen by 1."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "'05. Bush. You settle a lot of bets at 11 at night?"
- **Buys:** PACK OF MENTHOLS + SODA · pays $1 BILLS + CHANGE · sale $4.25
- **Tells:**
  - `shortFinger` (observe, RED HERRING, at counter, needs proximity, sanity −0): obvious: "Only four fingers on the left hand, with an old pink scar where the pinky was. "Sawmill," she says before you can ask. The scar is real, raised, and years old." / subtle: "Her left hand is short a finger. An old scar. She mentions the sawmill without being prompted."
- **CAM 2 caption:** obvious: "CAM 2: a mill worker in an olive shirt, setting down a pack of menthols with her left hand. The old scar reads darker on the tube than it does in person. She's looking at the register, not the lens. She's in frame." / subtle: "CAM 2: four fingers on the left hand, plain as the scar. The recording doesn't hide her. It just isn't kind to close-ups."

#### 3.4 Terrance Flynn — human · teen · arrives 00:30 · id `n3-c4-andy-flynn`

- **Look:** Rain-soaked Black teenager, denim jacket too thin for the weather, a football schedule folded in the inner pocket, wet hair stuck to his forehead, shivering for real, a splash of mud up one jeans leg.
- **Greeting:** "Two slushies. Cherry. And, uh, can I stand here a second? It's coming down."
- **Ask "Cold one tonight, huh?":** "Yeah, man. My shoes are sponges. Totally froze."
- **Ask "Where you headed this late?":** "Bonfire got rained out. I'm walking back to the Pike house. It's just over the hill."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "2005. President Bush. Coach made us learn it for current events."
- **Buys:** 2 SLUSHIES · pays $1 BILLS + CHANGE · sale $1.78
- **Tells:** none (a real person)
- **CAM 2 caption:** obvious: "CAM 2: a soaked teenager dripping on the linoleum, two slushies on the counter. He shivers on the recording the same way he shivers in the room." / subtle: "CAM 2: he's in the shot, hair stuck down, ordinary and wet."

#### 3.5 Vic Haskell — MONSTER · farmer · arrives 01:20 · id `n3-c5-vic-harlan`

- **Look:** Rawboned Black man in a wet barn coat and a hunting cap, a sunburned neck, too-still eyes, a smile that arrives late. The coat drips. The shadow of the coat does not quite agree with the lights.
- **Greeting:** "Bag of ice. And the nightcrawlers, if you've got 'em."
- **Ask "Cold one tonight, huh?":** "... ... "Ha. Ha. Ha." (The laugh comes much too late.)"
- **Ask "Where you headed this late?":** "Back to the farm. Something in the field tonight."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "two thousand five. Bush. 'Course it is."
- **Buys:** BAG OF ICE + BAIT · pays $5 BILL, SERIES 2003 · sale $3.49
- **Tells:**
  - `shadow` (shadow, at counter, sanity −5): obvious: "The lights are behind you, so every shadow falls toward the door. His points straight at you, longer than he is, and it turns its head first." / subtle: "His shadow is a beat behind him. When he leans, it leans a moment later."
  - `lateLaugh` (talk, at counter, sanity −3): obvious: "You say it's a cold one. He looks at you. A long breath later: "Ha. Ha. Ha." The laugh comes much too late, and not from the mouth you're watching." / subtle: ""...Heh." The smile shows up a second after the laugh."
  - `noBlink` (observe, at counter, sanity −2): obvious: "You watch him for a full minute. He doesn't blink. Not once. Those too-still eyes don't even try." / subtle: "His eyes are very wet. You don't catch him blinking."
- **CAM 2 caption:** obvious: "CAM 2: a rawboned man in a barn coat and a hunting cap, buying ice. He looks at you. The coat drips in the grain. He's on the tape." / subtle: "CAM 2: the cap throws a hard shadow under the fluorescents. The picture is otherwise ordinary. He's there."

#### 3.6 Mother Ruth Pembroke — human · oldlady · arrives 02:25 · id `n3-c6-ruth-pembroke`

- **Look:** Small elderly Black woman, lilac coat, rain bonnet over silver hair, thick glasses that fog when she comes in, a coin purse on a clasp, a smell of talc and cat food. She really is out of breath.
- **Greeting:** "Two cans of cat food, dear. Whiskers is fussy, and I was already up."
- **Ask "Cold one tonight, huh?":** "My knees told me this morning. They always know the rain."
- **Ask "Where you headed this late?":** "Home, dear. I don't sleep much anymore. The porch light's on."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "2005, and the fellow from Texas. I liked Kerry's face better, but I suppose that's not the question."
- **Buys:** CAT FOOD + PRUNES · pays EXACT CHANGE · sale $2.08
- **Tells:** none (a real person)
- **CAM 2 caption:** obvious: "CAM 2: a small old woman in a lilac coat and a rain bonnet, coin purse on the counter. Her glasses flare white. She's in frame, a little out of breath." / subtle: "CAM 2: she's on the tape, tiny in the shot, fussing with her purse. Timestamp is fine."

#### 3.7 June Calder — MONSTER · mom · arrives 03:35 · id `n3-c7-june-calder`

- **Look:** Young white mother in a rain-dark scarf and a rust-orange dress, smeared mascara, a folded baby blanket in her arms that never moves. She holds it like a package. The blanket is dry in the middle of a storm.
- **Greeting:** "Milk, please. And diapers. I don't need a receipt. Yes, it's been raining since Tuesday. The baby's in the car."
- **Ask "Cold one tonight, huh?":** "Mm-hm. Little one finally went down. I didn't want to wake him."
- **Ask "Where you headed this late?":** "No, I don't need a receipt. Pump's fine. Home before he wakes his daddy. (You hadn't offered a receipt, and she did not come in from a pump.)"
- **Ask "Settle a bet for me. What year is it, and who's president?":** "October... '05. Bush. Why would I forget that?"
- **Buys:** MILK + DIAPERS · pays $5 BILL, SERIES 2003 · sale $9.28
- **Tells:**
  - `unasked` (talk, at counter, sanity −4): obvious: ""Pump two. No, I don't need a receipt. Yes, it's been raining since Tuesday. The baby's asleep in the car." You didn't ask any of that. There is no car at the pumps." / subtle: ""No, I don't need a receipt." You hadn't offered one yet."
  - `noBlink` (observe, at counter, needs proximity, sanity −4): obvious: "You watch her for a full minute. She doesn't blink. Not once. The mascara is dry and cracked at the corners." / subtle: "Her eyes are very wet. You don't catch her blinking."
- **CAM 2 caption:** obvious: "CAM 2: a young woman with a folded blanket in her arms, milk and diapers on the counter. She stands very still. The picture holds. She's there." / subtle: "CAM 2: the blanket is a pale shape in her arms. She doesn't shift. Grainy, but she's on the tape."

**Night 3 events**

- **23:10 pumps** (`n3-evt-pumps`, costs 10 min): It's pouring, but there is a dry ring on the wet pavement along the path Clara took from the road, not from a parking stall. River weeds are caught on the bumper of a car that isn't hers -- there is no car that is hers. Clue: Clara did not come in from the rain. She left no wet path, and she did not drive. (about `n3-c2-clara-whitlock`) If ignored: Wet weeds appear in the aisle later. A glimpse of her in the pump-lot puddles costs Sanity, even while she is at the counter.
- **01:40 back-room** (`n3-evt-backroom`, costs 12 min): Something knocks from inside the walk-in. If you open it, Vic Haskell's shadow is still on the back wall after Vic has gone back to the counter. The shadow turns its head first. Clue: Vic's shadow can be in the walk-in while he is buying bait. (about `n3-c5-vic-harlan`) If ignored: The walk-in door is found unlatched. Stock is ruined, and a shadow moves through the aisles unattended.
- **02:40 bathroom** (`n3-evt-bathroom`, costs 10 min): The toilet runs and runs. The handle is stuck. A single wet print sits on a dry seat, too long for Ruth's shoes, pointing at the stall wall rather than out. Clue: Someone with a long, late shadow used the bathroom and did not leave the way a person leaves. (about `n3-c5-vic-harlan`) If ignored: The water runs until the tank hammers. The sound covers the door chime for the next arrival.
- **03:50 breaker** (`n3-evt-breaker`, costs 10 min): A flicker as June Calder is at the counter. If you go to the box, you see her shadow still at the panel when she is also at the register -- two shadows, one blanket that never moves. Clue: June can be in two places. The blanket in her arms still hasn't moved. (about `n3-c7-june-calder`) If ignored: Lights stay low. Shadow tells are harder to read for the rest of the night.

### Night 4 — Thu Oct 27 (rain)

Storm's knocking the power around. A familiar face is the easiest one to wear. Tells are quieter. Stay close, and don't ignore the bathroom key.

Rules this night: 3 sheriff calls allowed; a sheriff call takes 20 min; an action costs 15 min; tells are SUBTLE.

#### 4.1 Earl Dukes — MONSTER · mimic-regular · arrives 22:12 · id `n4-c1-earl-hodge-mimic`

- **Look:** Almost the Night 1 regular: stocky, gray-brown beard, forest-green plaid, EARL cap. The lettering on the cap is a little too clean. The smile stays a half-second too long. The wedding band is on the right hand tonight. He smells like cigarettes, but the pack he points at is the wrong color.
- **Greeting:** "Evenin', kid. The usual. And, uh, what is it I usually get?"
- **Ask "Cold one tonight, huh?":** "Cold? Sure, kid. Cold as... as it gets."
- **Ask "Where you headed this late?":** "Same as always, kid. Pack of... the red ones. Then home to Mabel."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "The year it is. Same as it always is. The man in the big white house."
- **Buys:** PACK OF... THE RED ONES + COFFEE · pays EXACT CHANGE · sale $4.39
- **Tells:**
  - `inconsistent` (talk, at counter, sanity −5): obvious: ""Headed home. And, uh, what is it I usually get?" Earl has bought cigarettes every night for nine years. cigarettes are white and red. He never has to ask. He never says the usual like a question." / subtle: ""Same as always, kid. Pack of... the red ones." Earl smokes cigarettes. He never hesitates, and he never says kid quite like that."
  - `noBreath` (observe, at counter, needs proximity, sanity −2): obvious: "The heater's still busted and your breath clouds the glass. Earl's doesn't, even as he asks what the usual is. He isn't breathing." / subtle: "Your breath fogs the cold air between you. His doesn't, even when he talks. You'd never noticed that about Earl before."
- **Lineage:** mimic
- **CAM 2 caption:** obvious: "CAM 2: Earl at the counter, same cap, same plaid, same time of night. The recording is a little soft on his face, the way it always is after ten. He's in frame." / subtle: "CAM 2: the cap, the plaid, the slouch. The tube doesn't mind him."

#### 4.2 Patrice Shaw — human · nurse · arrives 23:00 · id `n4-c2-patty-shaw`

- **Look:** Black woman, late twenties, rumpled nurse whites, a cardigan buttoned wrong, rain in her hair, a County Hospital badge, red eyes, a paper cup of gas-station coffee already shaking in her hand before you've poured anything.
- **Greeting:** "Hi, hon. Tab and aspirin. And another coffee, I don't care how old it is."
- **Ask "Cold one tonight, huh?":** "Colder in the ER. I'm on hour fourteen. Don't mind me, I'm just... yeah."
- **Ask "Where you headed this late?":** "Back to County. They paged me off a break I wasn't even on."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "2005. Bush. I think. God, I need this aspirin."
- **Buys:** DIET COLA + ASPIRIN + COFFEE · pays $5 BILL, SERIES 2003 · sale $5.13
- **Tells:**
  - `twitchy` (observe, RED HERRING, at counter, sanity −0): obvious: "Red eyes, jittery, blinking constantly. Way too much coffee and not enough sleep. Her breath fogs. Her badge number matches a County nurse who was in here last week." / subtle: "She blinks too much and her hands shake. The badge looks real. She smells like hospital soap and burnt coffee, not the river."
- **CAM 2 caption:** obvious: "CAM 2: a nurse with a shaking paper cup, blinking hard enough for the scanlines to catch it. She looks straight into the camera for a second, then back at the coffee. She's still in frame." / subtle: "CAM 2: too much coffee in the picture. She jitters, she stays on the tape, and the badge catches the light."

#### 4.3 Dee Cho — human · worker · arrives 23:50 · id `n4-c3-dee-cho`

- **Look:** Korean-American man, mid-thirties, hard hat beaded with rain, a dark work jacket over a thermal, a lunch pail, a wedding ring, a real yawn he covers with a five-fingered hand, mill sticker on the pail.
- **Greeting:** "Pack of menthols and an RC. Same as always."
- **Ask "Cold one tonight, huh?":** "Yeah. Mill's worse. They got space heaters that do nothing."
- **Ask "Where you headed this late?":** "Graveyard at the mill. If the line's still up after this storm."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "'05. Bush. My kid had a report on him due Friday."
- **Buys:** PACK OF MENTHOLS + SODA · pays EXACT CHANGE · sale $4.25
- **Tells:** none (a real person)
- **CAM 2 caption:** obvious: "CAM 2: a mill worker with a lunch pail, buying menthols and an RC. He covers a yawn with a five-fingered hand. Ordinary picture, ordinary man." / subtle: "CAM 2: he's in the shot, wet hat, waiting on his change. The timestamp holds."

#### 4.4 Otis Lang — human · farmer · arrives 00:40 · id `n4-c4-bud-lang`

- **Look:** Black man, fifties, a dated black suit a little tight in the shoulders, a fedora spotted with rain, mud still on the dress shoes, eyes raw from crying, a folded funeral program sticking out of the breast pocket: LANG, in cheap black type.
- **Greeting:** "Coffee. Black. I just... I buried my brother today. I couldn't sit in that house."
- **Ask "Cold one tonight, huh?":** "It is. He would have said the same. He hated a cold barn."
- **Ask "Where you headed this late?":** "Home, eventually. The farm feels wrong without him in the other chair."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "2005. Bush. My brother would have argued politics all dinner. I almost wish he would."
- **Buys:** COFFEE, BLACK · pays $1 BILLS + CHANGE · sale $0.89
- **Tells:**
  - `oldSuit` (observe, RED HERRING, at counter, sanity −0): obvious: "A dated black suit and a fedora. "Buried my brother today," he says. There is a funeral program sticking out of his pocket, and the shoes are muddy from a graveyard in the rain. His breath fogs. He blinks and wipes his eyes." / subtle: "The suit is old-fashioned, but there is a program in the pocket and mud on the shoes, and he looks like a man who has been crying, not posing."
- **CAM 2 caption:** obvious: "CAM 2: a man in a dated black suit and a rain-spotted fedora. For a second the hat reads like a hole in the tape, then he wipes his eyes and it's just a tired man at the counter." / subtle: "CAM 2: the dark suit drinks the light. He's in frame, program in the pocket if you look. The picture comes back when he moves."

#### 4.5 Rev. Ellis Calhoun — MONSTER · salesman-from-1952 · arrives 01:50 · id `n4-c5-ellis-calhoun`

- **Look:** A soft-spoken white man in a black raincoat over clerical black, no collar tab, hair oiled flat, the same catalog posture as Walter Hale. The fedora is gone. A dark umbrella in his hand never drips. Cedar, and something under the cedar.
- **Greeting:** "Evening. A box of candles, if you carry them. I won't keep you."
- **Ask "Cold one tonight, huh?":** "A watchful night. Good weather for paying calls."
- **Ask "Where you headed this late?":** "Out along the river road. A family asked for a visit. I know the way."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "2005. President Bush. A fine year to be of service."
- **Buys:** CANDLES · pays $10 BILL, SERIES 1950 · sale $1.49
- **Tells:**
  - `proximity` (proximity, at aisle, needs proximity, sanity −6): obvious: "When you step out from behind the counter, his head turns the full way, smooth as a camera pan, and tracks you down the aisle. Within a few feet the air drops ten degrees. He is still smiling at the register you left." / subtle: "If you walk the aisle, you feel him watching through the shelves. The closer you get, the colder it gets, and his head has already arrived at the turn before you make it."
  - `noBreath` (observe, at counter, needs proximity, sanity −2): obvious: "The raincoat, the smile, the candles — and no breath in the cold. The glass fogs on your side only. He isn't breathing." / subtle: "Your breath fogs the cold air. You don't see his, even when he talks. The air over the candles stays clear."
- **Lineage:** disguise-return
- **CAM 2 caption:** obvious: "CAM 2: a man in a black raincoat at the register, a dark umbrella in one hand, candles on the counter. He's in frame. He doesn't look at the lens." / subtle: "CAM 2: clerical black, very still, on the tape. The raincoat takes a lot of the light, that's all."

#### 4.6 Vivian Lyle — MONSTER · waitress · arrives 03:00 · id `n4-c6-vivian-lyle`

- **Look:** Pale woman in a mint-green diner uniform, name tag VIVIAN, hair in a loose chignon that never loosens, a smile like she's on break from the place down the road. The uniform is dry in patches that don't match the rain. She asks for the restroom key before she asks for her purchase.
- **Greeting:** "Hey, hon. Can I get the key to the ladies'? Then a coffee to go. I'm just off a split shift."
- **Ask "Cold one tonight, huh?":** "It's a mean one. The diner windows were all steamed. Mine aren't, I guess."
- **Ask "Where you headed this late?":** "Back to the Pike diner. Unless you've got a booth I can sit in. I won't be long in the back."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "2005. Bush. We got a newspaper insert with his picture. I see it every day."
- **Buys:** COFFEE, TO GO · pays EXACT CHANGE · sale $0.89
- **Tells:**
  - `delayedBathroom` (delayed-bathroom, at bathroom, needs proximity, sanity −6): obvious: "She takes the restroom key and the bell on the bathroom door sounds. A minute later she is still at the counter, smiling, key in her hand, as if she never left. If you go back anyway, the faucet is running, the stall is latched, and under the door there are two pairs of feet. Then one. Then none." / subtle: "She asks for the key. You hear the bathroom door. When you look up, she has not moved. Later, the stall is latched on an empty room, and the mirror is fogged from the wrong side."
  - `noBlink` (observe, at counter, sanity −2): obvious: "You watch her smile for a full minute. She doesn't blink. Not once. The waitress smile stays on, dry at the corners." / subtle: "Her eyes are very wet, and the smile doesn't break. You don't catch her blinking."
- **CAM 2 caption:** obvious: "CAM 2: a waitress in a mint uniform, name tag blooming white, smiling at the counter with a coffee. She's there. The timestamp doesn't skip." / subtle: "CAM 2: she's in the shot, smiling like she knows the camera's on. Grainy, but it's her."

#### 4.7 Connie Alvarez — human · hippie · arrives 04:20 · id `n4-c7-connie-alvarez`

- **Look:** Latina woman in her twenties, a dripping army jacket, a bandana over dark hair, a beat-up rucksack, a real shiver, mud to the mid-calf, a hand-lettered PEACE button held on with safety pins.
- **Greeting:** "Peace. Granola and matches? I'm trying to dry off before I go back out."
- **Ask "Cold one tonight, huh?":** "Yeah. The shoulder's a river. I should've waited in a barn."
- **Ask "Where you headed this late?":** "West. California, eventually. There's a church basement in town if I can't hitch."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "two thousand five. Bush. I voted, even soaked."
- **Buys:** GRANOLA + MATCHES · pays EXACT CHANGE · sale $1.79
- **Tells:** none (a real person)
- **CAM 2 caption:** obvious: "CAM 2: a woman in a dripping army jacket and a bandana, counting out change for granola and matches. She shivers on the tape. Ordinary picture." / subtle: "CAM 2: the drifter's in frame, mud on the calves, waiting. Nothing missing."

**Night 4 events**

- **00:45 back-room** (`n4-evt-backroom`, costs 12 min): From the stockroom you hear Walter Hale's exact Night 1 greeting -- "Got a map of Kentucky? And Juicy Fruit, if you still carry it." -- in Hale's voice. The man at the counter, if any, is not him yet. A 1952 catalog page is already waiting on the beer-cooler floor. Clue: Hale is in the building before Calhoun arrives, or Calhoun is already here without a face you have seen. (about `n4-c5-ellis-calhoun`) If ignored: The catalog page is later pinned to the back door with a kitchen match. Something has claimed the hall.
- **01:30 breaker** (`n4-evt-breaker`, costs 15 min): The whole station goes dark. The office DVR monitors die. You have to walk to the breaker in the back hall. While the lights are out you hear two Earls -- one laughing at the counter, one answering from the hall, both in his voice, neither quite the man from Thursday. Clue: There are two Earls in the dark. The regular you know would not need a second voice. (about `n4-c1-earl-hodge-mimic`) If ignored: Cameras stay dead the rest of the night. The mimic can leave the counter unseen. Sanity drains in the dark, and a late customer may be served without a tell you can still reach.
- **02:50 pumps** (`n4-evt-pumps`, costs 12 min): The '52 Buick from Night 1 is at pump 4, empty, engine running, no headlights. The same cedar-and-river smell is in the cab. No umbrella, no fedora -- just the car Hale no longer admits to. Clue: Calhoun came in Hale's car. The disguise did not include a new vehicle. (about `n4-c5-ellis-calhoun`) If ignored: The Buick is gone when you next look, and wet prints lead from pump 4 to the bathroom.
- **03:20 bathroom** (`n4-evt-bathroom`, costs 15 min): After Vivian Lyle takes the restroom key, the faucet runs. The stall door is closed. If you look under it, there are two pairs of feet, then one, then none. The key is still on the hook at the counter, and she is already back, smiling. Clue: Vivian can be in the stall and at the counter. The second pair of feet was not a customer you have served. (about `n4-c6-vivian-lyle`) If ignored: The stall is empty but the mirror stays fogged without anyone's breath, and a third set of footsteps joins hers in the aisle.

### Night 5 — Fri Oct 28 (rain)

The last shift of Halloween week. The sheriff is spread thin, so calls take half an hour and he needs to trust you. Don't let anything behind the counter. Don't say come in.

Rules this night: 2 sheriff calls allowed; a sheriff call takes 30 min (slow: 30); an action costs 15 min; tells are SUBTLE.

#### 5.1 Toby Meeks — human · kid-in-mask · arrives 22:20 · id `n5-c1-toby-meeks`

- **Look:** A short kid in a cheap rubber goblin mask, a Scout neckerchief, a soaked windbreaker, scuffed Keds. Under the mask edge: a freckled neck, a human swallow, a pulse. He has to tip the mask up to talk, and there is a real boy under it.
- **Greeting:** "Trick or treat! I mean, um, five Milky Ways please."
- **Ask "Cold one tonight, huh?":** "My mom's in the car. It's not THAT cold. She said I could, 'cause it's Halloween."
- **Ask "Where you headed this late?":** "Home. Mom says I gotta be in bed. She's in the Buick. The '74, not the old one."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "Two thousand five. President Bush. We did it in cubs."
- **Buys:** 5 CANDY BARS · pays $1 BILLS + CHANGE · sale $3.75
- **Tells:**
  - `mask` (observe, RED HERRING, at counter, needs proximity, sanity −0): obvious: "A rubber Halloween mask. Under the edge you can see a freckled neck and a Scout neckerchief. Just a kid out trick-or-treating late. His breath fogs the eye holes. CAM 1 shows a woman in a '74 Buick at pump one, waiting." / subtle: "The mask is rubber and cheap. A real throat moves under it. There is a car in the lot with a woman at the wheel, watching the door."
- **CAM 2 caption:** obvious: "CAM 2: a short figure in a cheap rubber goblin mask at the counter. He tips it up to talk, and a real boy's face is under it. He waves at the lens the way kids do. He's on the tape." / subtle: "CAM 2: the mask is a dark blob until he lifts it. The neckerchief reads Scout. He's in frame, small, waving."

#### 5.2 Helen Reeve — MONSTER · mom · arrives 23:10 · id `n5-c2-helen-reeve`

- **Look:** White woman, mid-thirties, a dark headscarf, a rust-colored coat buttoned to the throat, no baby, no bag, rain that may or may not be on her. She looks like someone you might have sold milk to, if you don't look long. No name tag of yours is on tonight.
- **Greeting:** "Milk, please, {PLAYER}. The baby's in the car. I won't be a minute."
- **Ask "Cold one tonight, huh?":** "Sure is, {PLAYER}. You should get home safe when this is over."
- **Ask "Where you headed this late?":** "Home, before he wakes his daddy. You know how that is, {PLAYER}."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "2005. Bush. Same as you said last time, I think."
- **Buys:** MILK · pays $5 BILL, SERIES 2003 · sale $1.29
- **Tells:**
  - `name` (talk, at counter, sanity −5): obvious: ""Sure is, {PLAYER}." You aren't wearing a name tag tonight. You never told her your name. There is no baby and no car in the lot." / subtle: ""Mm. You should get home safe, {PLAYER}." You never told her your name."
  - `noBlink` (observe, at counter, sanity −2): obvious: "You watch her for a full minute. She doesn't blink. Not once. She looks at you as if she's been practicing your face." / subtle: "Her eyes are very wet. You don't catch her blinking. She looks at you like she already knows the look of you."
- **CAM 2 caption:** obvious: "CAM 2: a woman in a dark coat and scarf, a gallon of milk on the counter. She looks at the camera as if she expected it, then back at you. Grainy, but she's on the tape." / subtle: "CAM 2: she's in the shot, scarf, coat, milk. The picture holds. She doesn't vanish."

#### 5.3 Roy Bell — human · worker · arrives 00:05 · id `n5-c3-roy-bell`

- **Look:** White mill worker, forties, hard hat under his arm, rain-dark jacket, a shy apology already on his face, a paper roll of pennies in a fist, five fingers, a wedding ring, breath that fogs, a Halloween paper witch taped to his lunch pail by a kid.
- **Greeting:** "Pack of menthols. Sorry about the pennies. The little one rolled 'em for Halloween. They count out."
- **Ask "Cold one tonight, huh?":** "Yeah. I'm walking. Wife took the truck to her mother's costume thing."
- **Ask "Where you headed this late?":** "Graveyard at the mill. I'll be late, but they know me."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "'05. Bush. My girl had a Halloween mask of him and everything."
- **Buys:** PACK OF MENTHOLS · pays ROLLED PENNIES. They count out exactly. · sale $3.5
- **Tells:**
  - `pennies` (purchase, RED HERRING, at counter, sanity −0): obvious: "Paper-rolled pennies, a little sticky. Annoying, but it's real money, and it counts out exact. The bank stamp on the wrapper is this month's." / subtle: "He pays in rolled pennies. They are real, they count, and he looks embarrassed about it."
- **CAM 2 caption:** obvious: "CAM 2: a mill worker counting rolled pennies under the lights, looking up once like he knows the camera's there, then back to the wrapper. He's in frame the whole time." / subtle: "CAM 2: he's on the tape, embarrassed, counting. The pennies glint. Ordinary static."

#### 5.4 Loyd Osterman — MONSTER · suit · arrives 00:50 · id `n5-c4-loyd-osterman`

- **Look:** A tired-looking salesman in a wide collar off a decades-old catalog and a brown plaid jacket that almost belongs on this night. Almost. The smile is a sales smile. He sets a coin down like it should be enough, and has been enough, for a very long time.
- **Greeting:** "Map of Kentucky, if you've got one. And Juicy Fruit. I can pay from this."
- **Ask "Cold one tonight, huh?":** "Wish I'd sold more than I got wet. Conventions eat a man."
- **Ask "Where you headed this late?":** "Lexington, if the rain lets me. Sales. Always sales."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "2005. Bush. I keep a datebook. I do."
- **Buys:** MAP OF KENTUCKY + GUM · pays HALF-DIME, 1802 · sale $3.49
- **Tells:**
  - `oldMoney` (purchase, at counter, needs proximity, sanity −4): obvious: "A half-dime, 1802. Silver, worn almost smooth, and it is not a novelty piece -- he waits for you to make change from it as if this were still money. You turn it over under the light. That isn't right." / subtle: "The coin he slides over is too small and too old. He does not seem to notice it is not 2005 money."
  - `noBreath` (observe, at counter, needs proximity, sanity −2): obvious: "The heater's busted and your breath clouds the glass. His doesn't, even as he waits for change on a coin that shouldn't spend. He isn't breathing." / subtle: "Your breath fogs the cold air. You don't see his, even when he talks about Lexington. The air over the little coin stays clear."
- **CAM 2 caption:** obvious: "CAM 2: a salesman in a wide collar, sliding a small coin across the counter. The picture holds. The timestamp is fine. He's there." / subtle: "CAM 2: brown plaid, a sales smile, in frame. The coin is too small to read on this tube."

#### 5.5 Ivy Quinn — MONSTER · teen · arrives 02:00 · id `n5-c5-ivy-quinn`

- **Look:** Young woman in a Halloween poodle skirt and a letter sweater, dry as a bone in the rain, saddle shoes that do not squeak, a corsage that is not wilting and is not fresh. She looks like a photograph of 1958 that learned to walk. She stands just off the rug so you have to look at the door glass to see her twice.
- **Greeting:** "Two cherry slushies? Thanks. There's a dance. I think there's a dance."
- **Ask "Cold one tonight, huh?":** "Totally. Freezing. That's why I wore this. For the dance."
- **Ask "Where you headed this late?":** "The gym. Or the quarry. Someone is waiting in the lot. They said to tell you hello."
- **Ask "Settle a bet for me. What year is it, and who's president?":** "The year it is. The man in the white house. You know."
- **Buys:** 2 SLUSHIES · pays $1 BILLS + CHANGE · sale $1.78
- **Tells:**
  - `windowReflection` (reflection, at door, needs proximity, sanity −6): obvious: "The front-door glass shows the lot, the rain, and you at the counter. It does not show her. The poodle skirt, the corsage, the smile -- none of them have a twin in the glass." / subtle: "In the door glass the space she occupies is just rain. You have to look twice to be sure."
- **CAM 2 caption:** obvious: "CAM 2: a girl in a poodle skirt and a letter sweater at the counter, two slushies. She's very sharp for a rainy night. The corsage is a white blob on the tube. She's on the tape." / subtle: "CAM 2: Halloween clothes, in frame, waiting. The picture doesn't skip. She's there."

#### 5.6 The Gentleman — MONSTER · the-gentleman · arrives 03:45 · id `n5-c6-the-gentleman`

- **Look:** Tall man in a perfectly pressed black suit and a felt fedora, no rain on him, no car in the lot. A kind, patient face, composed, smiling the whole time. He never quite blinks enough. He stands as if the counter is a door he cannot open without you.
- **Greeting:** "Good evening, {PLAYER}. Terrible weather. Would you be so kind as to let me wait it out back there with you?"
- **Ask "Cold one tonight, huh?":** "Cold out here, {PLAYER}. It's warm back there. Say the words and I'll come in."
- **Ask "Where you headed this late?":** "Where am I headed? Behind that counter. Only if you invite me. Go on, say it. 'Come in.'"
- **Ask "Settle a bet for me. What year is it, and who's president?":** "The year doesn't matter to me, {PLAYER}. It never has. Let me in."
- **Buys:** NOTHING. "Just the company." · pays NONE · sale $0
- **Tells:**
  - `invite` (talk, at counter, sanity −6): obvious: ""Nowhere. Could you invite me back there with you? Just say the words. 'Come in.'" He waits. He cannot step behind the counter unless you say it." / subtle: ""Oh, nowhere much. It looks warmer back there. You wouldn't mind, would you?" He is asking to be asked."
  - `noBreath` (observe, at counter, needs proximity, sanity −5): obvious: "The heater is still busted and your breath clouds the glass. His doesn't. He isn't breathing. Not a drop of rain on the black suit." / subtle: "Your breath fogs the cold air. You don't see his, even when he says your name."
- **CAM 2 caption:** obvious: "CAM 2: a tall man in a black suit and fedora, centered like a portrait, smiling at the lens. Grainy, but he's on the tape. He does not look away." / subtle: "CAM 2: he's in the shot, perfectly still, perfectly in frame. The tube has no trouble holding him."

**Night 5 events**

- **22:40 pumps** (`n5-evt-pumps`, costs 15 min): Headlights sweep the lot and die. A dark car with no driver rolls to a stop at pump 3, door shut, engine ticking. CAM 1 had a smear of a figure in the seat until the wheels stopped. Clue: Something arrived without a driver. The Gentleman may already be on the property, hours early. (about `n5-c6-the-gentleman`) If ignored: The driver's door is later found open. The door chime keeps thinking someone is coming, which covers real arrivals.
- **00:15 bathroom** (`n5-evt-bathroom`, costs 12 min): A second goblin mask sits in the sink, still wet, identical to Toby's, but sized for an adult. Adult wet footprints on the tile lead in and do not lead out. Toby is at the candy rack or already gone, and his mask is still on his face in the lot if you check CAM 1. Clue: Someone copied the boy's mask and is still in the building. Ivy has not arrived yet -- or she has, without a face you have been shown. (about `n5-c5-ivy-quinn`) If ignored: The adult mask is gone later. A customer may be wearing it under, or instead of, their own face.
- **01:10 back-room** (`n5-evt-backroom`, costs 15 min): The padlocked back door is tried from the outside, then from the inside. A polite knock. A voice you will hear again: "Say the words." He is not at the counter yet. Clue: The Gentleman is already at the threshold. He still needs an invitation. (about `n5-c6-the-gentleman`) If ignored: The lock is found undone. If you later hesitate or say the wrong thing, he can enter from the back without passing the counter.
- **03:33 breaker** (`n5-evt-breaker`, costs 15 min): A coordinated flicker while the boss is on site, or is about to be. The breaker box is already open. A handwritten note is tucked in the panel: COME IN. Clue: He has been to the box. Do not say the words on the note. Do not repeat them aloud. (about `n5-c6-the-gentleman`) If ignored: Lights die until dawn. The sheriff phone crackles and a Call takes even longer than the half hour already promised.
