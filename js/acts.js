// HOLLOW CREEK: which act owns the night shift right now. Act I is nights 1-5 (Mon Oct 24 - Fri Oct 28, 2005).
// Act III, "Below the Line", is nights 6-9 (Tue Nov 1 - Fri Nov 4, 2005), ending at Saturday dawn. Act II has no shifts.
// Act III is hidden from players until it ships: only GS3D.act3.beginTest() (test mode) sets ACTS.cur = 3.
export const ACT3_DAYS = Object.freeze({
  6: { n:6, dow:'TUE', name:'Tuesday',   date:'Nov 1', iso:'11/01/2005', gap:1.15, fog:1.18, moon:0.46, station:0, weather:'clear', note:'The town after Halloween. Candy wrappers in the gutters. Fog late.' },
  7: { n:7, dow:'WED', name:'Wednesday', date:'Nov 2', iso:'11/02/2005', gap:1.05, fog:1.00, moon:0.42, station:1, weather:'clear', note:'Dry and cold. The county keeps its files closed.' },
  8: { n:8, dow:'THU', name:'Thursday',  date:'Nov 3', iso:'11/03/2005', gap:0.95, fog:1.10, moon:0.38, station:2, weather:'rain',  note:'Rain after dark. Revival at Mt. Zion.' },
  9: { n:9, dow:'FRI', name:'Friday',    date:'Nov 4', iso:'11/04/2005', gap:0.80, fog:1.25, moon:0.34, station:0, weather:'clear', note:'Cold and clear, then fog. Region playoff on 101.3.' }
});
export const ACTS = {
  cur: 1,
  act3: { nights:[6,7,8,9], built:[6,7], shiftsBefore:7 },   // Act II ended on "SHIFTS KEPT — 7. You worked five."
  isAct3(){ return this.cur === 3; },
  act3Night(n){ return this.cur === 3 && !!ACT3_DAYS[n]; },
  lastNight(n){ return this.cur === 3 ? n >= Math.max(...this.act3.built) : n >= 5; },
  choreNight(n){ return this.cur === 3 && ACT3_DAYS[n] ? n - 4 : n; },          // Act III reuses the Tue-Fri clipboard lists
};
