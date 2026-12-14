// Act II Part One clock, daylight, and the copyAccuracy Act I hands the weekend.
// 1 game minute = 2.5 real seconds unless WAIT is held. Minutes count from Saturday 00:00
// and run past midnight (02:10 is 1560, 03:00 is 1620).

const mixc = (a, b, t) => {
  const f = (s) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t);
  return (f(16) << 16) | (f(8) << 8) | f(0);
};

export const MIN_PER_SEC = 1 / 2.5;
export const WAIT_MUL = 36;

export function fmtMinute(min){
  const m = ((Math.floor(min) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60), mm = m % 60;
  const ap = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(mm).padStart(2, '0')} ${ap}`;
}

export function hourOf(min){ return ((min / 60) % 24 + 24) % 24; }

// 0..1 from Act I habits. High >= 0.66, low < 0.4. Broken weekend routines subtract 0.1 later.
// refused = times a customer was refused, choresFailed = clipboard chores left undone,
// plateIgnored = Bernie's plate left overnight. Clamped.
export function copyAccuracy(h){
  const a = 1 - 0.1 * (h.refused || 0) - 0.1 * (h.choresFailed || 0) - 0.15 * (h.plateIgnored || 0);
  return Math.max(0, Math.min(1, Math.round(a * 1000) / 1000));
}

export function blankAct2(acc, name){
  return {
    debt: 0,
    notes: [],
    visits: {},
    slept: { sat: false, sun: false },
    fed: { sat: false, sun: false, mon: false },
    routines: { broomByDoor: true, porchLight: false, saltLine: false },
    flags: {
      riderIn: false, sawFigure: false, sawRack: false, arguedFigure: false,
      followedPlatEye: false, ruthPushed: false, triedDig: false,
      act2Complete: false, partOne: false, riderSeen: false
    },
    copyAccuracy: acc,
    playerName: name || '',
    sanity: 100,
    weekend: {
      minute: 8 * 60 + 10, zone: 'house', broomUp: true, porchOn: false, fed: false,
      porchJudged: false, fedJudged: false, dayJudged: false, roadDebt: false,
      punched: false, riderDone: false
    }
  };
}

// Sunday, October 30 (M5): same shape as the Saturday block so the zone code reads either through Weekend.w()
export function blankSunday(act){
  const broom = act && act.routines ? act.routines.broomByDoor !== false : true;
  return {
    minute: 8 * 60 + 10, zone: 'house', broomUp: broom, porchOn: false, fed: false, plateEaten: true, dinerFed: false,
    porchJudged: false, fedJudged: false, dayJudged: false, roadDebt: true, punched: true, riderDone: true,
    pieSet: false, done: false, town: null
  };
}

function pack(o){ return o; }

export function daySky(minute){
  const h = hourOf(minute);
  const night = pack({ bg: 0x0c1218, fog: 0x1a242e, hemiCol: 0x5a6b82, fogK: 1.45, hemiI: 0.4, envI: 0.5, exp: 1.08, sunI: 0, sun: [-18, 10, -8] });
  const day = pack({ bg: 0xb7c6ce, fog: 0xc9d2cc, hemiCol: 0xfff1d8, fogK: 0.7, hemiI: 1.02, envI: 1.0, exp: 1.02, sunI: 1.2, sun: [28, 46, 14] });
  const dusk = pack({ bg: 0x6a4038, fog: 0x8a6558, hemiCol: 0xf0b090, fogK: 0.95, hemiI: 0.68, envI: 0.72, exp: 1.06, sunI: 0.4, sun: [40, 8, -10] });
  const lerp = (A, B, t) => ({
    bg: mixc(A.bg, B.bg, t), fog: mixc(A.fog, B.fog, t), hemiCol: mixc(A.hemiCol, B.hemiCol, t),
    fogK: A.fogK + (B.fogK - A.fogK) * t, hemiI: A.hemiI + (B.hemiI - A.hemiI) * t,
    envI: A.envI + (B.envI - A.envI) * t, exp: A.exp + (B.exp - A.exp) * t,
    sunI: A.sunI + (B.sunI - A.sunI) * t,
    sun: [A.sun[0] + (B.sun[0] - A.sun[0]) * t, A.sun[1] + (B.sun[1] - A.sun[1]) * t, A.sun[2] + (B.sun[2] - A.sun[2]) * t]
  });
  if (h >= 7.2 && h < 17.3) return day;
  if (h >= 17.3 && h < 18.7) return lerp(day, dusk, Math.min(1, (h - 17.3) / 1.4));
  if (h >= 18.7 && h < 20.2) return lerp(dusk, night, Math.min(1, (h - 18.7) / 1.5));
  if (h >= 5.4 && h < 7.2) return lerp(night, day, (h - 5.4) / 1.8);
  return night;
}

export function tillLine(acc){
  if (acc < 0.4) return 'Count the till twice. The drawer was already open.';
  if (acc < 0.66) return 'Count the till twice. You usually do.';
  return 'Count the till twice.';
}

// Chore order the double walks. High keeps the list. Mid swaps the cooler late. Low drops it.
export function choreRoute(acc){
  const full = ['register', 'cooler', 'coffee', 'aisle', 'till'];
  if (acc < 0.4) return ['till', 'aisle', 'register', 'coffee'];
  if (acc < 0.66) return ['register', 'coffee', 'aisle', 'cooler', 'till'];
  return full;
}
