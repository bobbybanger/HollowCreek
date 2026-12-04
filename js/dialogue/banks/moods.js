// Mood layers. Each mood supplies interjections and asides; some append to intent pools.
export const MOOD_NAMES = ['calm', 'chatty', 'weary', 'nervous', 'irritable', 'somber'];

export const MOODS = {
  calm: {
    mood_open: ['Well.', 'Mm.', 'Alright.', 'Okay then.', 'So.'],
    mood_aside: ['No hurry.', 'Take your time.', 'Nice and quiet in here.', 'Good to be out of the car.', 'I\'m in no rush.', 'Peaceful, this time of night.'],
    mood_close: ['', 'Nice night for it.', 'All good.', 'Easy does it.'],
  },
  chatty: {
    mood_open: ['Oh!', 'Say,', 'Hey, listen,', 'You know what?', 'Funny thing,', 'Get this,'],
    mood_aside: ['Don\'t let me talk your ear off.', 'I could go all night, ha.', 'You\'re a good listener.', 'My wife says I never shut up.', 'Stop me if you heard this one.', 'Where was I?', 'Anyhow, that\'s my news.'],
    mood_close: ['Good talking to you.', 'We should do this more.', 'Ha!', 'Isn\'t that something?'],
    '+small_tail': ['And that\'s only half of it.', 'But I\'m rambling.'],
  },
  weary: {
    mood_open: ['Lord.', 'Whew.', 'Man.', 'Ugh.', 'Long day.'],
    mood_aside: ['I\'m dead on my feet.', 'Don\'t mind me, I\'m running on fumes.', 'Been up since four.', 'I could sleep standing up.', 'My back\'s killing me.', 'Coffee\'s the only thing holding me together.'],
    mood_close: ['Bed can\'t come soon enough.', 'Lord, I\'m tired.', 'One more hour.', ''],
  },
  nervous: {
    mood_open: ['Oh, uh,', 'Sorry,', 'Um.', 'Hey, so,', 'Is it just me, or is it cold in here?'],
    mood_aside: ['Sorry, I\'m jumpy tonight.', 'Did you hear that?', 'Is somebody out by the pumps?', 'Don\'t mind me, the road spooked me.', 'Lot\'s awful dark.', 'Your door always that loud?'],
    mood_close: ['I\'ll get going.', 'Sorry. Thanks.', 'Lock up after me, huh?', ''],
  },
  irritable: {
    mood_open: ['Look,', 'Just,', 'Hurry up, would you?', 'Yeah, yeah.', 'Come on.'],
    mood_aside: ['I don\'t have all night.', 'Don\'t ask.', 'Worst week of my life.', 'Everybody\'s on my nerves today.', 'Let\'s just get this done.', 'Don\'t start with me.'],
    mood_close: ['Whatever.', 'Finally.', 'Took long enough.', ''],
  },
  somber: {
    mood_open: ['Hm.', 'Yeah.', 'Evening.', 'Well.'],
    mood_aside: ['It\'s been a hard week.', 'Don\'t mind me.', 'Just needed to be somewhere with lights on.', 'Some days you just get through.', 'I\'m all right. Mostly.', 'Quiet is good tonight.'],
    mood_close: ['Thanks for being open.', 'Take care of yourself.', 'Means more than you\'d think.', ''],
  },
};
