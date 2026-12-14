// HOLLOW CREEK: Act I story layer. Beats woven into the 5 nights (visits, calls, radio interruptions), the plate, the broom,
// the office wall (time clock + corkboard notes), and the Night 5 cliffhanger ("SHIFT CHANGE"). Source of truth: /workspace/hollow-creek/*.md
// Charter: no jump-scares with the enslaved dead, no slurs, church/gospel never distorted; history texts are neutral placeholders until reviewed (Act II H5-H8 approved Dec 14, 2026).
import { Ledger, mergeHollow } from './hollow.js';
import * as THREE from 'three';
import { SPOT } from './config.js';
import { Audio as AU } from './audio.js';

export const KEY = 'gs3d.hollow.v1';
const MIN = (h, m = 0) => ((h - 22 + 24) % 24) * 60 + m;     // clock minutes since 22:00

// beats: n = night, at = minutes since 10 PM, kind = say | radio | phone | broom
export const BEATS = [
  { n:1, at:5,  kind:'say', opening:true, who:'MISS BERNIE', wait:true, text:`Evening, baby. I'm Bernie, Mr. Luke's girl. Eat this before midnight and don't set it down by the door. (She sets a foil-wrapped plate on the counter. Fried whiting, greens, cornbread.) Broom stays by the front door, straws up. Canopy stays on all night. And the front stays unlocked, I don't care who tells you different. There's a note on the corkboard in the office. Earl wrote it.`, plate:true },
  { n:1, at:70, kind:'radio', who:'WHCR 101.3', text:`…Hornets up fourteen at the half, y'all, and it's cold out here in Hollow Creek… (under the music, a second voice, very low) …count it twice…` },
  { n:1, at:190, kind:'radio', who:'WHCR 101.3', text:`…Big Reg on the late shift, keeping your windows down and your radio up… somebody call in, I know you're out there…` },
  { n:2, at:5,  kind:'say', who:'MISS BERNIE', wait:true, text:`Smothered chops tonight. Eat before midnight, baby. Check the broom for me. Wind gets at it.`, plate:true },
  { n:2, at:40, kind:'cine', fn:'bernieHide', story:true },
  { n:2, at:60, kind:'broom', text:`The broom by the front door has fallen over. Straws down.` },
  { n:2, at:95, kind:'say', who:'DEACON MAYFIELD', wait:true, text:`Evening. Alvin Mayfield, from Mt. Zion. Coffee, black. This station's been open thirty-four years without a night shut. Nobody ever asks why. I figure that's how it's kept.` },
  { n:2, at:160, kind:'radio', who:'WGHC 1170', text:`…community notices: Mt. Zion homecoming Sunday, the Mayfield family asks everyone to bring a covered dish. And a reminder from the old folks: first hard frost, leave something at the tree line…` },
  { n:2, at:180, kind:'phone', who:'MISS DESS', text:`"Baby, it's Dess. You eating? Good. Now go check your door. Mm-hm. Check it again." (She hangs up.)` },
  { n:2, at:300, kind:'radio', who:'WGHC 1170', text:`…Brother Elroy here on the Night Watch. A name for the prayer list… (the signal drops) …and as I was saying, the weather turns Thursday…` },
  { n:3, at:5,  kind:'say', who:'TAMIKA', wait:true, text:`Hey, I'm Tamika, Miss Bernie's friend. She's up at the hospital with Mr. Luke, so she sent me. Fried chicken and mac and cheese. Eat before midnight, she said you'd know.`, plate:true },
  { n:3, at:90, kind:'radio', who:'WSOL 96.9', text:`…Mr. Cleo with the quiet storm. Here's "Blue Door Blues." Paint your door, church. Paint it twice…` },
  { n:3, at:150, kind:'say', who:'SHERIFF BOONE', wait:true, text:`Evening. Ray Boone. Just coffee. Anything worth writing down tonight? No? Good. Some things are better not written down. And if the lights go out on Pratt Mill Road, you don't need to call it in.` },
  { n:3, at:195, kind:'radio', who:'WHCR 101.3', text:`…this one's for the night clerk at the Route 9 station… (a half-second late) …your name… and we hope your night's going smooth…` },
  { n:3, at:240, kind:'say', who:'DEPUTY TYLER BOONE', wait:true, text:`Hey. Tyler Boone, the sheriff's nephew. Say, did a man in a suit come by here? Gray suit, hat? No? Never mind. Forget I asked. Lock up... no, don't lock up. Never mind.` },
  { n:4, at:5,  kind:'say', who:'MISS BERNIE', wait:true, text:`Baked chicken tonight, and there's a packet of salt in there. Put a line of it across the back door. Don't ask me, ask my mama's mama. The storm's coming, baby. Keep the canopy on.`, plate:true },
  { n:4, at:120, kind:'cine', fn:'bernieLore', story:true },
  { n:4, at:75, kind:'radio', who:'WGHC 1170', text:`…(static, and under the carrier a low hum that is not music)…` },
  { n:4, at:125, kind:'say', who:'EARL DUKES', wait:true, text:`Night, son. I worked this counter twenty-nine years. In '68 there was a boy here, Albright, from Ohio. Locked every door and killed the canopy. He wasn't wrong that something was out there. He was wrong about the doors. You don't keep it out. You keep the same hours, so it knows where the edge is.` },
  { n:4, at:265, kind:'radio', who:'WGHC 1170', text:`…if you're out on the low road tonight, turn back…` },
  { n:5, at:5, kind:'phone', who:'MISS BERNIE', voice:'bernie-11', story:true, text:`"Baby, it's Bernie. I can't come tonight, Daddy took a turn. Listen to me. No plate tonight, so you hold on. Don't you let nobody sit down in that booth. And if it gets to countin'... you count with it. I'll be there before the sun. I promise you."` },
  { n:5, at:70, kind:'radio', who:'WHCR 101.3', text:`…Friday night mixshow, y'all, the last shift of Halloween week… (the song finishes its last bar, and finishes it again)…` },
  { n:5, at:290, kind:'radio', who:'WGHC 1170', text:`…we remember seven from the fall of sixty-eight. Hattie Rawls. Floyd Mayfield. Wendell Boone. Josie Tate. Roy Lee Gaines. Eugene Pike. And the seventh… (static) …thank you for listening…` }
];

const NOTES = [
  { id:'n1a', n:1, title:'Welcome (Earl)', text:`Welcome. Broom by the door. Canopy stays on all night. Front stays unlocked, no matter who tells you different. Eat what Bernie brings. If the cooler drips, it's the pipes. It's always the pipes. — E.D.` },
  { id:'n1b', n:1, title:'Back hall (Bernie)', text:`Blue paint is for the back door and the canopy. Don't ask me why, ask Mama's mama. — B.` },
  { id:'n2a', n:2, title:'Mt. Zion bulletin', text:`Mt. Zion Missionary Baptist. Day of prayer, October 27. For our seven. All welcome.` },
  { id:'n2b', n:2, title:'Flyleaf of the Mayfield family Bible (photocopy)', text:`Written by Abram Mayfield in 1866, so it is not lost. Peter and Sabra, my mother's people, were held by Elias Pratt and worked his mill race. They were laid down by the water. Pratt wrote no names. We write them. We have not moved them. We do not move them.` },
  { id:'n3a', n:3, title:'County form', text:`INCIDENT: Route 9 station, 10/21 to 10/31/1968. Disposition: NO ACTION. Entries 1 to 7 (7 withheld). Initialed J.B.T. Names on the attached page: Hattie Rawls, Floyd Mayfield, Wendell Boone, Josie Tate, Roy Lee Gaines, Eugene Pike. The seventh line has been scratched out in pencil.` },
  { id:'n3b', n:3, title:'County map, margin note', text:`Below the line: no building. No digging. See 1853.` },
  { id:'n4a', n:4, title:'Cooler door (1968)', text:`Taped inside the cooler door, in a hand that isn't anyone's here: "I locked the doors. It was already inside the count."` },
  { id:'n4b', n:4, title:'Earl', text:`The low side was the quarters, before. Anybody over sixty will tell you not to dig down there. They won't tell you why unless you ask them right.` },
  { id:'n5a', n:5, title:'Taped to the till (Earl)', text:`If it ever looks like you at the counter and you aren't, don't argue with it. Walk out the back. — E.` }
];

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

export class Story {
  constructor(eng, game){
    this.e = eng; this.g = game; this.fired = new Set(); this.seen = new Set(); this.plateReady = false; this.plateEaten = false;
    this.broomTipped = false; this.broomOK = true; this.pending = [];
    try{ const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if(s){ (s.seen||[]).forEach(x=>this.seen.add(x)); this.act1Seen = !!s.act1Seen; this.act1Done = !!s.act1Done; } }catch(e){}
  }
  save(extra){ mergeHollow(Object.assign({ seen:[...this.seen], act1Seen:!!this.act1Seen, act1Done:!!this.act1Done }, extra || {})); }
  // ---- world dressing: broom, plate, office wall, haint-blue trim, low ground + foundation (Night 5 shot) ----
  build(world){
    const S = world.scene; this.world = world;
    const flat = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color:c, roughness:r });
    // broom by the front door (right of the door, straws up)
    const broom = this.broom = new THREE.Group(); broom.position.set(SPOT.door[0] + 1.15, 0, SPOT.door[1] + 0.35);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014,0.014,1.15,8), flat(0x8a6a44)); handle.position.y = 0.58; broom.add(handle);
    const straw = new THREE.Mesh(new THREE.ConeGeometry(0.09,0.28,10), flat(0xc8a85a, 1)); straw.position.y = 1.2; broom.add(straw);   // straws up
    S.add(broom);
    // plate on the counter (foil)
    const plate = this.plateMesh = new THREE.Group(); plate.position.set(-4.0, 1.0, -0.1);
    const pl = new THREE.Mesh(new THREE.BoxGeometry(0.34,0.05,0.26), new THREE.MeshStandardMaterial({color:0xd8dadc, roughness:0.25, metalness:0.8, emissive:0x202428, emissiveIntensity:0.4})); pl.position.y = 0.03; plate.add(pl);
    plate.visible = false; S.add(plate);
    // office wall: time-clock rack with cards + corkboard
    const wall = new THREE.Group(); wall.position.set(2.9, 1.45, -11.43); S.add(wall);
    const cork = new THREE.Mesh(new THREE.PlaneGeometry(1.1,0.7), flat(0x9a6a3a, 1)); wall.add(cork);
    for(let i=0;i<4;i++){ const p = new THREE.Mesh(new THREE.PlaneGeometry(0.2,0.26), flat(i%2?0xeeeadc:0xdcd8c8, 1)); p.position.set(-0.38+i*0.25, 0.08*(i%2?1:-1), 0.01); p.rotation.z = (i-1.5)*0.06; wall.add(p); }
    const rack = new THREE.Group(); rack.position.set(1.85, 1.35, -11.43); S.add(rack);
    const rb = new THREE.Mesh(new THREE.BoxGeometry(0.5,0.62,0.05), flat(0x3a3c3e, 0.6)); rack.add(rb);
    const cards = []; for(let i=0;i<4;i++){ const c = new THREE.Mesh(new THREE.PlaneGeometry(0.1,0.42), flat(i===3?0xc9b98a:0xeeeadc, 1)); c.position.set(-0.18+i*0.12, 0, 0.03); rack.add(c); cards.push(c); }
    this.rackCards = cards; this.albright = cards[3];
    // haint blue: canopy edge trim + back door frame
    const blue = new THREE.MeshStandardMaterial({ color:0x8fd8cc, roughness:0.7, emissive:0x2a5a54, emissiveIntensity:0.35 });
    const strip = (w,d,x,z)=>{ const m = new THREE.Mesh(new THREE.BoxGeometry(w,0.14,d), blue); m.position.set(x, 4.28, z); S.add(m); };
    strip(22, 0.18, 0, 7.05); strip(22, 0.18, 0, 17.35); strip(0.18, 10.4, -10.95, 12.2); strip(0.18, 10.4, 10.95, 12.2);
    const rx = SPOT.rearExit[0], rz = SPOT.rearExit[1] + 0.2;
    [[-0.55,0],[0.55,0]].forEach(([dx])=>{ const p = new THREE.Mesh(new THREE.BoxGeometry(0.08,2.2,0.1), blue); p.position.set(rx+dx, 1.1, rz); S.add(p); });
    const hd = new THREE.Mesh(new THREE.BoxGeometry(1.2,0.08,0.1), blue); hd.position.set(rx, 2.2, rz); S.add(hd);
    // low ground behind the station + the old foundation (dressing only, never an enemy). Slow "breathing" on a tarp and stone outline.
    const mud = new THREE.Mesh(new THREE.PlaneGeometry(90,60).rotateX(-Math.PI/2), flat(0x16160f, 1)); mud.position.set(0,-0.01,-46); S.add(mud);
    const found = this.foundation = new THREE.Group(); found.position.set(-8,0,-30); S.add(found);
    const stone = flat(0x4a4a44, 0.95);
    for(let i=0;i<22;i++){ const a = i/22; const side = Math.floor(a*4), t = (a*4)%1; const x = side===0 ? -3+6*t : side===2 ? 3-6*t : side===1 ? 3 : -3, z = side===1 ? -4+8*t : side===3 ? 4-8*t : side===0 ? -4 : 4;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.7+((i*37)%5)*0.07,0.3+((i*13)%4)*0.06,0.5), stone); b.position.set(x,0.12,z); b.rotation.y = (i*0.7)%0.6; found.add(b); }
    this.tarp = new THREE.Mesh(new THREE.PlaneGeometry(5,7,12,12).rotateX(-Math.PI/2), flat(0x2a3a30, 1)); this.tarp.position.y = 0.2; found.add(this.tarp);
    this._tarpBase = Float32Array.from(this.tarp.geometry.attributes.position.array);
    this.fogLow = new THREE.Mesh(new THREE.PlaneGeometry(40,40).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({ color:0x7a8a9a, transparent:true, opacity:0.0, depthWrite:false })); this.fogLow.position.set(-8,0.6,-30); this.fogLow.renderOrder = 4; S.add(this.fogLow);
    this.setBroom(true);
  }
  setBroom(ok){ this.broomOK = ok; this.broom.rotation.z = ok ? 0 : 1.3; this.broom.position.y = ok ? 0 : 0.02; }
  breathe(on){ this._breathe = on; if(!on){ this.fogLow.material.opacity = 0; const pa = this.tarp.geometry.attributes.position; pa.array.set(this._tarpBase); pa.needsUpdate = true; } }
  update(dt, t){
    if(this._breathe){
      const ph = (Math.sin(t * 0.9 - 1.2) * 0.5 + 0.5);                    // one slow breath every ~7 s
      const pa = this.tarp.geometry.attributes.position, b = this._tarpBase;
      for(let i=0;i<pa.count;i++){ const x = b[i*3], z = b[i*3+2]; pa.array[i*3+1] = b[i*3+1] + ph * 0.28 * Math.max(0, 1 - Math.hypot(x/2.5, z/3.5)); }
      pa.needsUpdate = true; this.fogLow.material.opacity = 0.08 + ph * 0.16;
    }
  }
  // ---- per-night ----
  startNight(n){
    this.n = n; this.openingDone = false; this.fired = new Set(); this.plateReady = false; this.plateEaten = false; this.pending.length = 0;
    this.plateMesh.visible = false; this.setBroom(true);
    this.g.log(`OPENING NOTE: broom by the door. Canopy on all night. Front door stays unlocked. Eat before midnight. Count the till twice.`, 'CLIPBOARD');
  }
  tick(clock){
    const G = this.g.G; if(!this.n || G.phase !== 'active') return;
    for(const b of BEATS){ if(b.n !== this.n || this.fired.has(b) || clock < b.at) continue; if(b.opening && this.openingDone){ this.fired.add(b); continue; } this.pending.push(b); this.fired.add(b); }
    if(!this.pending.length || this.busy) return;
    if(this.g.dlg.waiting || this.g.dlg.typing || this.g.panelOpen || this.g.camsOpen || !$('sheet').hidden) return;
    const b = this.pending.shift(); this.play(b);
  }
  async play(b){
    const g = this.g; this.busy = true;
    try{
      if(b.kind === 'cine'){ if(!b.story || g.mode === 'story') await this[b.fn](); }
      else if(b.kind === 'broom'){ this.setBroom(false); g.toastMsg(b.text); g.log(b.text, 'DOOR'); }
      else if(b.kind === 'radio'){ AU.radio(); g.log(`${b.who}: ${b.text}`, 'RADIO'); await g.say(b.who, b.text, { radio:true }); }
      else if(b.kind === 'phone'){ if(b.story && g.mode !== 'story'){ this.busy = false; return; } AU.ring(); await new Promise(r => setTimeout(r, 900)); let vo = null;
        if(b.voice && !this.e.testMode && !AU.muted && !this.noVoice){ try{ vo = new Audio(`assets/audio/${b.voice}.mp3`); vo.volume = 0.9; vo.play().catch(()=>{}); }catch(e){} }
        await g.say(b.who + ' (LANDLINE)', b.text, { wait:true }); if(vo){ try{ vo.pause(); }catch(e){} } g.log(`${b.who} called to check on you.`, 'PHONE'); }
      else { if(b.plate){ this.plateReady = true; this.plateMesh.visible = true; AU.bell(); }
        let vo = null; if(b.voice && !this.e.testMode && !AU.muted && !this.noVoice){ try{ vo = new Audio(`assets/audio/${b.voice}.mp3`); vo.volume = 0.9; vo.play().catch(()=>{}); }catch(e){} }
        g.log(`${b.who} stopped by.`, 'VISIT'); await g.say(b.who, b.text, { wait:true }); if(vo){ try{ vo.pause(); }catch(e){} } }
    }catch(e){ console.warn('story beat', e); }
    this.busy = false;
  }
  // ---- interactions (main.js INTER) ----
  interactions(V){
    return [
      { id:'plate', pos:()=>V(-4.0,1.05,-0.1), range:2.6, ok:()=>this.plateReady && !this.plateEaten, label:()=>'Eat the plate', use:()=>{
          this.plateEaten = true; Ledger.note('plateEaten'); this.plateMesh.visible = false; this.g.change('sanity', 6); this.g.toastMsg('You eat. It is still warm. +6 Sanity.'); this.g.log('You ate before midnight.', 'ROUTINE'); AU.click(); } },
      { id:'broom', pos:()=>V(SPOT.door[0]+1.15, 0.7, SPOT.door[1]+0.35), range:2.4, ok:()=>!this.broomOK, label:()=>'Stand the broom back up', use:()=>{ this.setBroom(true); Ledger.note('broomRestored'); this.g.toastMsg('Straws up, by the door.'); this.g.log('You stood the broom back up.', 'ROUTINE'); AU.click(); } },
      { id:'office-wall', pos:()=>V(2.4,1.4,-10.9), range:2.4, label:()=>'Read the time clock and corkboard', use:()=>this.openWall() }
    ];
  }
  openWall(){
    const n = this.g.G.night || 1, mode = this.g.mode;
    const notes = NOTES.filter(x => x.n <= n);
    notes.forEach(x => this.seen.add(x.id)); this.save();
    const cards = `<p><b>TIME CLOCK</b></p><ul><li>${this.g.PLAYER || 'NEW CLERK'}: IN 10:00 PM (this week)</li><li>DALE: day shift</li><li>E. DUKES: RETIRED 2003</li><li style="opacity:.85">D. ALBRIGHT: IN 10/21/68 ... <i>no OUT</i></li></ul>`;
    this.g.sheet('OFFICE WALL', cards + `<p><b>CORKBOARD</b></p>` + notes.map(x => `<p><b>${x.title}</b><br>${x.text}</p>`).join(''));
  }

  // ---- Miss Bernie: shared actor helper (opening cutscene + Night 5 cliffhanger) ----
  spawnBernie(x, z, yaw = Math.PI){
    const A = this.e.actors; if(!A.base2k || !A.base2k['female-denim']) return null;
    const a = A.spawn({ id:'miss-bernie', archetype:'mom', isMonster:false, name:'Miss Bernie', tells:[], _rig:'female-denim' }, new Set());
    if(this.e.guard) [x, z] = this.e.guard.snap(x, z, 0.26);
    a.root.position.set(x, 0, z); if(a.body && a.body.x !== undefined){ a.body.x = x; a.body.z = z; } a.root.rotation.y = yaw; a.faceYaw = yaw; a.path = []; a.speed = 1.4; a.carry = false;
    return a;
  }
  // ---- Opening cutscene (Night 1, Story mode): Bernie walks in out of the fog, sets the plate down, warns, leaves. 44 s, skippable. ----
  async openingCutscene(){
    const g = this.g, eng = this.e, A = eng.actors, G = g.G, test = !!eng.testMode, k = test ? 0.04 : 1;
    const ov = $('cliff'), cap = $('cliff-cap'), fade = $('open-fade'), skipBtn = $('cliff-skip');
    let skipped = false; const onSkip = (ev) => { if(ev){ ev.stopPropagation(); ev.preventDefault && ev.preventDefault(); } skipped = true; };
    const onKey = (ev) => { if(ev.code === 'Escape' || ev.code === 'Enter' || ev.code === 'Space'){ onSkip(ev); } };
    const wait = async (ms) => { const end = performance.now() + ms * k; while(performance.now() < end && !skipped) await sleep(30); };
    const saved = { bg:this.world.scene.background.clone(), fog:this.world.scene.fog.color.clone() };
    G.phase = 'resolving'; g.closeAll(); eng.setControl(false);
    // a locked pointer sends every click to the canvas: keep it free for the whole cutscene so SKIP is clickable
    const unlock = () => { try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(e){} }; document.addEventListener('pointerlockchange', unlock); unlock();
    ov.hidden = false; ov.classList.add('on'); document.body.classList.add('cliff-on'); fade.hidden = false; fade.classList.remove('clear');
    skipBtn.hidden = false; skipBtn.textContent = 'SKIP'; skipBtn.onclick = onSkip; addEventListener('keydown', onKey, true);
    const traffic = eng.traffic; let car = null, bernie = null, voice = null;
    const say = (who, txt) => { cap.className = 'on bernie'; cap.innerHTML = `<b>${who}</b>${txt}`; };
    const hush = () => { cap.className = ''; cap.innerHTML = ''; };
    const camAt = (p, l) => { eng.camOverride = { pos:new THREE.Vector3(...p), look:new THREE.Vector3(...l) }; };
    // smooth camera moves between two framings over `ms`
    const move = async (p0, l0, p1, l1, ms) => { const t0 = performance.now(); const P = new THREE.Vector3(), L = new THREE.Vector3(); const dur = ms * k;
      while(!skipped){ const u = Math.min(1, (performance.now() - t0) / Math.max(1, dur)); const e = u * u * (3 - 2 * u);
        P.set(p0[0] + (p1[0]-p0[0])*e, p0[1] + (p1[1]-p0[1])*e, p0[2] + (p1[2]-p0[2])*e); L.set(l0[0] + (l1[0]-l0[0])*e, l0[1] + (l1[1]-l0[1])*e, l0[2] + (l1[2]-l0[2])*e); eng.camOverride = { pos:P.clone(), look:L.clone() };
        if(u >= 1) break; await sleep(16); } };
    const speak = (i, who, txt) => { say(who, txt); if(test || AU.muted || this.noVoice) return; try{ voice = new Audio(`assets/audio/bernie-${i}.mp3`); voice.volume = 0.95; voice.play().catch(()=>{}); }catch(e){} };
    try{
      // set: Bernie's car pulled up on the east shoulder, lights on, fog; the plate is NOT on the counter yet
      this.plateMesh.visible = false; this.plateReady = false;
      if(traffic){ car = traffic.build('sedan-2000s', { color:0x6a3038, variant:'clean', lights:true }) || traffic.build('estate-2000s', { color:0x6a3038, variant:'clean', lights:true });
        if(car){ traffic.place(car, 13.4, 7.4, 0); traffic.add(car); car.state = 'story'; car.v = 0.5; car.lampHold = 99; } }
      bernie = this.spawnBernie(11.6, 9.6, -Math.PI * 0.55);
      if(bernie){ bernie.carry = true; bernie.setPlateInHand && bernie.setPlateInHand(true); }
      AU.noise(3.0, 0.04, 180);
      camAt([2.2, 1.45, 11.0], [9.5, 1.3, 8.2]);
      await sleep(60); fade.classList.add('clear');
      // ---- shot 1 (0-7 s): the lot, her car, she walks toward the store ----
      const route = [[SPOT.door[0] + 2.2, 6.6], SPOT.doorOut, SPOT.doorIn, SPOT.hatch, SPOT.customer];
      if(bernie){ A.walkTo(bernie, route, () => { bernie.faceYaw = Math.PI; }); }
      const shot1 = move([2.2, 1.45, 11.0], [9.5, 1.3, 8.2], [3.0, 1.5, 9.4], [6.6, 1.4, 6.0], 6800);
      await wait(1800); speak(1, 'MISS BERNIE', 'Well, evenin\', baby. Welcome to Hollow Creek. Come on in out of that fog... let me look at you.');
      await shot1;
      // ---- shot 2 (7-13.5 s): inside, she crosses the store toward the counter ----
      AU.bell();
      const shot2 = move([-2.8, 1.5, -0.4], [2.2, 1.35, 1.8], [-3.6, 1.5, -0.5], [-0.5, 1.35, 1.2], 6200);
      await wait(6000);
      // ---- shot 3 (13.5-36 s): the counter, from where the clerk stands ----
      if(bernie){ A.stopPose(bernie); bernie.path = []; bernie.legs = []; const px = SPOT.customer[0], pz = SPOT.customer[1];
        // slow devices run the walk behind the cut: if she is not at the counter yet, she is there when the camera cuts (the cut hides it)
        if(Math.hypot(bernie.root.position.x - px, bernie.root.position.z - pz) > 0.35){ bernie.root.position.set(px, 0, pz); if(bernie.body && bernie.body.x !== undefined){ bernie.body.x = px; bernie.body.z = pz; } }
        bernie.root.rotation.y = Math.PI; bernie.faceYaw = Math.PI; }
      camAt([-4.7, 1.62, -0.55], [-5.2, 1.45, 0.85]);
      const slow = move([-4.7, 1.62, -0.55], [-5.2, 1.45, 0.85], [-4.95, 1.6, -0.1], [-5.2, 1.5, 0.85], 22000);
      if(bernie){ bernie.carry = false; bernie.setPlateInHand && bernie.setPlateInHand(true); A.play(bernie, 'reach', { once:true }); }
      speak(2, 'MISS BERNIE', 'Now eat this. Whiting, greens, and cornbread, still warm. You eat it before midnight, you hear me?');
      await wait(900); AU.click && AU.click(); this.plateMesh.visible = true; this.plateReady = true; if(bernie && bernie.setPlateInHand) bernie.setPlateInHand(false); AU.bell && AU.tone(660, 0.18, 'triangle', 0.1, 0);
      await wait(5400); if(bernie){ A.play(bernie, 'loiter_talk'); }
      speak(3, 'MISS BERNIE', 'And keep that broom by the door. Straws up. Don\'t ask me why. Just keep it there.');
      await wait(6800);
      speak(4, 'MISS BERNIE', 'And, baby... if somebody come in here after three... and they know your name... don\'t say it back.');
      this.world.scene.fog.color.lerp(new THREE.Color(0x1c242e), 0.5);
      await wait(8900); hush();
      await wait(500);
      // ---- shot 4 (36-41 s): she goes; "goodnight" ----
      if(bernie){ A.stopPose(bernie); A.walkTo(bernie, [SPOT.hatch, SPOT.doorIn, SPOT.doorOut, [SPOT.door[0] + 2.2, 6.6]], () => {}); }
      speak(5, 'MISS BERNIE', 'Goodnight now. Lord keep you.');
      await move([-3.6, 1.5, -0.4], [2.4, 1.3, 1.8], [-1.6, 1.52, -0.3], [3.6, 1.2, 2.0], 4800);
      hush();
      // ---- shot 5 (41-44 s): outside, her lights pull away into the fog ----
      if(bernie) bernie.root.visible = false;
      AU.car(13, 8);
      camAt([6.2, 1.4, 4.6], [13.4, 1.0, 12]);
      if(car){ const t0 = performance.now(); const dur = 3600 * k; car.state = 'story';
        const tick = async () => { while(!skipped){ const u = Math.min(1, (performance.now() - t0) / dur); const e = u * u; car.z = 7.4 + e * 55; car.x = 13.4 + Math.sin(u * 2.2) * 0.8; traffic.place(car, car.x, car.z, 0.0); car.brk = u < 0.2 ? 1 : 0; if(u >= 1) break; await sleep(16); } };
        await Promise.all([tick(), move([6.2, 1.4, 4.6], [13.4, 1.0, 12], [7.0, 1.45, 4.8], [13.4, 1.0, 26], 3600)]); }
      else await wait(3200);
      fade.classList.remove('clear'); await wait(900);
    }catch(e){ console.warn('openingCutscene', e); }
    // ---- cleanup (also the skip path): everything lands in the same final state ----
    removeEventListener('keydown', onKey, true); skipBtn.onclick = null;
    document.removeEventListener('pointerlockchange', unlock);
    if(voice){ try{ voice.pause(); }catch(e){} voice = null; }
    if(bernie) A.remove(bernie);
    if(car && traffic) traffic.remove(car);
    this.plateMesh.visible = true; this.plateReady = true; this.plateEaten = false;
    this.world.scene.background.copy(saved.bg); this.world.scene.fog.color.copy(saved.fog);
    eng.camOverride = null; hush(); ov.classList.remove('on'); ov.hidden = true; document.body.classList.remove('cliff-on'); skipBtn.hidden = true;
    fade.classList.add('clear'); setTimeout(() => { fade.hidden = true; }, 1300);
    G.phase = 'intro'; this.openingDone = true; this.openingSeen = true; this.save();
    return !skipped;
  }

  // ---- shared cutscene kit (overlay, SKIP, subtitles, voice, camera moves); `end()` restores everything ----
  cineKit(){
    const g = this.g, eng = this.e, G = g.G, test = !!eng.testMode, k = test ? 0.04 : 1;
    const ov = $('cliff'), cap = $('cliff-cap'), fade = $('open-fade'), skipBtn = $('cliff-skip');
    const K = { k:k * (window.__cineSlow || 1), test, skipped:false, voice:null };
    K.stage = (n) => { window.__cineStage = n; };
    const onSkip = (ev) => { if(ev){ ev.stopPropagation(); ev.preventDefault && ev.preventDefault(); } K.skipped = true; if(K.voice){ try{ K.voice.pause(); }catch(e){} } };
    const onKey = (ev) => { if(ev.code === 'Escape' || ev.code === 'Enter' || ev.code === 'Space') onSkip(ev); };
    const unlock = () => { try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(e){} };
    const saved = { bg:this.world.scene.background.clone(), fog:this.world.scene.fog.color.clone(), phase:G.phase };
    K.start = () => { G.phase = 'resolving'; g.closeAll(); eng.setControl(false); document.addEventListener('pointerlockchange', unlock); unlock();
      ov.hidden = false; ov.classList.add('on'); document.body.classList.add('cliff-on'); fade.hidden = false; fade.classList.remove('clear');
      skipBtn.hidden = false; skipBtn.textContent = 'SKIP'; skipBtn.onclick = onSkip; addEventListener('keydown', onKey, true); };
    K.wait = async (ms) => { const end = performance.now() + ms * k; while(performance.now() < end && !K.skipped) await sleep(30); };
    K.say = (who, txt, cls = 'bernie') => { cap.className = 'on ' + cls; cap.innerHTML = `<b>${who}</b>${txt}`; };
    K.hush = () => { cap.className = ''; cap.innerHTML = ''; };
    K.camAt = (p, l) => { eng.camOverride = { pos:new THREE.Vector3(...p), look:new THREE.Vector3(...l) }; };
    K.move = async (p0, l0, p1, l1, ms, shake = 0) => { const t0 = performance.now(); const P = new THREE.Vector3(), L = new THREE.Vector3(); const dur = ms * k;
      while(!K.skipped){ const u = Math.min(1, (performance.now() - t0) / Math.max(1, dur)); const e = u * u * (3 - 2 * u), s = shake * (1 - u);
        P.set(p0[0] + (p1[0]-p0[0])*e + (Math.random()-0.5)*s, p0[1] + (p1[1]-p0[1])*e + (Math.random()-0.5)*s, p0[2] + (p1[2]-p0[2])*e); L.set(l0[0] + (l1[0]-l0[0])*e, l0[1] + (l1[1]-l0[1])*e, l0[2] + (l1[2]-l0[2])*e); eng.camOverride = { pos:P.clone(), look:L.clone() };
        if(u >= 1) break; await sleep(16); } };
    K.speak = (file, who, txt) => { K.say(who, txt); if(test || AU.muted || this.noVoice || K.skipped) return; try{ K.voice = new Audio(`assets/audio/${file}.mp3`); K.voice.volume = 1.0; K.voice.play().catch(()=>{}); }catch(e){} };
    K.end = (phase) => { removeEventListener('keydown', onKey, true); skipBtn.onclick = null; document.removeEventListener('pointerlockchange', unlock);
      if(K.voice){ try{ K.voice.pause(); }catch(e){} K.voice = null; }
      this.world.scene.background.copy(saved.bg); this.world.scene.fog.color.copy(saved.fog);
      eng.camOverride = null; K.hush(); ov.classList.remove('on'); ov.hidden = true; document.body.classList.remove('cliff-on'); skipBtn.hidden = true;
      fade.classList.add('clear'); setTimeout(() => { fade.hidden = true; }, 1300);
      G.phase = phase || (saved.phase === 'resolving' ? 'active' : saved.phase); eng.setControl(true); };
    K.fadeIn = async () => { await sleep(60); fade.classList.add('clear'); };
    K.fadeOut = async (ms = 900) => { fade.classList.remove('clear'); await K.wait(ms); };
    return K;
  }
  // ---- Night 2 beat (also GS3D.cine.bernieHide()): the wrong customer at the register. Bernie grabs the clerk and pulls them down behind the counter. ~12 s, skippable. ----
  async bernieHide(){
    if(this._hideBusy) return false; this._hideBusy = true;
    const A = this.e.actors, K = this.cineKit(); let bern = null, wrong = null;
    try{
      K.start();
      const cx = SPOT.clerk[0], cz = SPOT.clerk[1], [ux, uz] = SPOT.customer;
      const eye = [cx, 1.62, cz], atCust = [ux, 1.5, uz];
      // the wrong customer: at the register, dead still, facing the clerk, head a little too far over
      const mt = A.baseMon && (A.baseMon['pressed-salesman'] ? 'pressed-salesman' : Object.keys(A.baseMon)[0]);
      if(mt){ wrong = A.spawn({ id:'hc-wrong-customer', name:'Customer', archetype:mt, _monGlb:mt, isMonster:true, tells:[] }, new Set());
        { const sp = this.e.guard ? this.e.guard.snap(ux, uz, 0.26) : [ux, uz]; wrong.root.position.set(sp[0], 0, sp[1]); } if(wrong.body){ wrong.body.x = ux; wrong.body.z = uz; } wrong.path = []; wrong.root.rotation.y = Math.PI; wrong.faceYaw = Math.PI; wrong.root.rotation.z = 0.1; }
      // Bernie comes out of the back, behind the clerk's right shoulder
      const bx = cx + 1.25, bz = cz - 0.35;
      bern = this.spawnBernie(bx, bz, -Math.PI / 2 - 0.25);
      this.world.scene.fog.color.lerp(new THREE.Color(0x10151c), 0.6); AU.noise(2.2, 0.035, 160);
      K.camAt(eye, atCust); await K.fadeIn();
      K.stage('hide-wrong'); await K.wait(2000);
      // she reaches in from the right: the camera whips to her
      if(bern){ A.play(bern, 'reach', { once:true, speed:1.4 }); }
      K.speak('bernie-hide', 'MISS BERNIE', '<i>(whispering)</i> Come here, baby...');
      await K.move(eye, atCust, [cx + 0.1, 1.58, cz - 0.05], [bx, 1.35, bz], 550, 0.04);
      // the tug: pulled toward her and down behind the counter; she drops into a crouch with you
      const low = [cx + 0.55, 0.98, cz - 0.55], face = [bx, 0.98, bz];
      const t0 = performance.now(); const sink = async () => { while(!K.skipped && bern){ const u = Math.min(1, (performance.now() - t0) / (900 * K.k)); bern.root.position.y = -0.62 * u * u * (3 - 2 * u); bern.root.rotation.x = 0.12 * u; if(u >= 1) break; await sleep(16); } };
      await Promise.all([K.move([cx + 0.1, 1.58, cz - 0.05], [bx, 1.35, bz], low, face, 900, 0.09), sink()]);
      if(bern){ A.play(bern, 'idle'); } K.stage('hide-crouch');
      K.say('MISS BERNIE', "<i>(whispering)</i> Come here, baby... Don't&mdash; don't look at the register. Don't... don't say nothin' to it.");
      // crouched, trembling; she looks back over her shoulder at the register, then back at you
      const yaw0 = Math.atan2(low[0] - bx, low[2] - bz), yawBack = Math.atan2(ux - bx, uz - bz);
      const t1 = performance.now(), hold = 8600;   // at least 8.6 s, and never cut her off: keep going until the line has finished
      const talking = () => K.voice && !K.voice.ended && !K.voice.paused && K.voice.currentTime > 0;
      while(!K.skipped && (performance.now() - t1 < hold * K.k || talking())){ const u = Math.min(1, (performance.now() - t1) / (hold * K.k));
        if(u > 0.3) K.stage('hide-look'); const look = u < 0.15 ? u / 0.15 : u < 0.55 ? 1 : u < 0.7 ? 1 - (u - 0.55) / 0.15 : 0, e = look * look * (3 - 2 * look);
        if(bern){ bern.root.rotation.y = yaw0 + (yawBack - yaw0) * 0.75 * e; bern.faceYaw = bern.root.rotation.y;
          bern.root.position.x = bx + (Math.random() - 0.5) * 0.012; bern.root.position.z = bz + (Math.random() - 0.5) * 0.012; }
        await sleep(30); }
      K.hush();
      // you peek over the counter: the register is empty
      if(wrong){ A.remove(wrong); wrong = null; }
      await K.move(low, face, [cx + 0.2, 1.18, cz - 0.2], [ux, 1.35, uz], 1400);
      K.stage('hide-peek'); await K.wait(1300);
      await K.fadeOut(900);
    }catch(e){ console.warn('bernieHide', e); }
    if(wrong) A.remove(wrong); if(bern) A.remove(bern);
    const ok = !K.skipped; K.end(); this._hideBusy = false; K.stage('done');
    this.g.log('Miss Bernie pulled you down behind the counter. Something was standing at the register. When you looked again it was gone.', 'STORY');
    Ledger.note && Ledger.note('bernieHide');
    return ok;
  }

  // ---- Night 4 beat (also GS3D.cine.bernieLore()): Miss Bernie back from the hospital, the town, the plates, the rules. ~66 s, skippable, subtitled. ----
  async bernieLore(){
    if(this._loreBusy) return false; this._loreBusy = true;
    const A = this.e.actors, K = this.cineKit(); let bern = null;
    const L = [
      [6, 6100, "Sit down a minute, baby. Daddy's resting. <i>(sighs)</i> I can't sit up there no more tonight."],
      [7, 11100, "This whole town sits low. Water runs to the creek... and everything else runs with it. Old folks used to say the low ground keeps what you put in it."],
      [8, 13800, "Thirty years I been bringing plates to this counter. Thirty years. Not one clerk I fed ever got hurt. The ones who didn't eat... some of 'em never clocked out. Their cards are still on that wall."],
      [9, 12000, "So. You eat before midnight. Broom by the door, straws up. And that blue up on the ceiling, you leave it be. Haint blue. Don't nothin' cross it that ain't supposed to."],
      [10, 7300, "And whatever's out there tonight... it's not yours to fix. You just keep the lights on. And you keep breathin'."] ];
    try{
      K.start();
      const [ux, uz] = SPOT.customer, cx = SPOT.clerk[0], cz = SPOT.clerk[1];
      bern = this.spawnBernie(ux, uz, Math.PI); if(bern){ A.play(bern, 'loiter_talk'); }
      const pov = [cx + 0.15, 1.6, cz + 0.1], atB = [ux, 1.5, uz];
      K.camAt(pov, atB); await K.fadeIn(); K.stage('lore-1');
      K.speak('bernie-6', 'MISS BERNIE', L[0][2]); await K.move(pov, atB, [cx + 0.05, 1.58, cz + 0.4], [ux, 1.55, uz], L[0][1]);
      // the town: past her shoulder, out through the glass into the fog over the low ground
      K.stage('lore-2'); K.speak('bernie-7', 'MISS BERNIE', L[1][2]);
      await K.move([ux - 1.1, 1.55, uz - 1.3], [ux + 2, 1.3, 10], [ux - 0.8, 1.5, uz - 1.0], [ux + 3, 1.2, 14], L[1][1]);
      // the office wall: the time clock and the cards that never punched out
      K.stage('lore-3'); K.speak('bernie-8', 'MISS BERNIE', L[2][2]);
      const half = L[2][1] * 0.45; await K.move([cx + 0.05, 1.58, cz + 0.4], [ux, 1.55, uz], [cx, 1.6, cz + 0.55], [ux, 1.58, uz], half);
      await K.move([2.4, 1.45, -9.4], [2.4, 1.4, -10.9], [2.4, 1.42, -9.9], [2.4, 1.4, -10.9], L[2][1] - half);
      // the rules: the broom by the door, then up at the haint blue
      K.stage('lore-4'); K.speak('bernie-9', 'MISS BERNIE', L[3][2]);
      const d = SPOT.door; await K.move([d[0] - 1.6, 1.3, d[1] - 1.2], [d[0] + 1.15, 0.6, d[1] + 0.35], [d[0] - 1.3, 1.25, d[1] - 1.0], [d[0] + 1.15, 0.7, d[1] + 0.35], L[3][1] * 0.45);
      await K.move([0, 1.5, 3.2], [0, 4.6, 9], [0, 1.45, 3.4], [0, 5.0, 10], L[3][1] * 0.55);
      // close on her
      K.stage('lore-5'); K.speak('bernie-10', 'MISS BERNIE', L[4][2]); if(bern) A.play(bern, 'idle');
      await K.move([ux + 0.35, 1.55, uz - 0.9], [ux, 1.52, uz], [ux + 0.25, 1.55, uz - 0.7], [ux, 1.55, uz], L[4][1]);
      K.hush(); await K.fadeOut(900);
    }catch(e){ console.warn('bernieLore', e); }
    if(bern) A.remove(bern);
    const ok = !K.skipped; K.end(); this._loreBusy = false; K.stage('done');
    this.g.log('Miss Bernie sat with you a while. The low ground keeps what you put in it. Eat before midnight. Broom straws up. Leave the blue be.', 'STORY');
    Ledger.note && Ledger.note('bernieLore');
    return ok;
  }

  // ---- Night 5 cliffhanger ----
  async shiftChange(){
    const g = this.g, eng = this.e, G = g.G, test = !!eng.testMode, k = test ? 0.04 : 1;
    const ov = document.getElementById('cliff'); const cap = document.getElementById('cliff-cap'), frame = document.getElementById('cliff-cam'), stamp = document.getElementById('cliff-card');
    const skipBtn = document.getElementById('cliff-skip');
    try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(e){}
    let skipped = false; const skipOK = this.act1Seen; skipBtn.hidden = !skipOK; skipBtn.onclick = () => { skipped = true; };
    const wait = async (ms) => { const end = performance.now() + ms*k; while(performance.now() < end && !skipped) await sleep(40); };
    const say = async (who, txt, ms) => { cap.innerHTML = `<b>${who}</b> ${txt}`; cap.classList.add('on'); await wait(ms); cap.classList.remove('on'); await wait(250); };
    const cam = (pos, look) => { eng.camOverride = { pos: new THREE.Vector3(...pos), look: new THREE.Vector3(...look) }; };
    const camText = (a, b) => { frame.hidden = false; frame.innerHTML = `<span>${a}</span><span class="rec">● REC</span><i>${b}</i>`; };
    G.phase = 'resolving'; g.closeAll(); eng.setControl(false); ov.hidden = false; ov.classList.add('on'); document.body.classList.add('cliff-on');
    const A = this.g.e.actors; let clone = null, bern = null;
    const savedBg = this.world.scene.background.clone(), savedFog = this.world.scene.fog.color.clone();
    try{
      // 1. CAM 4: the low ground, the fog moving in and out
      cam([-4.6, 2.9, -12.4], [-8, 0.6, -34]); camText('CAM 4  BACK LOT', '05:36 AM  FRI 10/28/2005'); this.breathe(true); AU.noise(2.5, 0.05, 160);
      await wait(6500);
      // 2. dead air on every station
      camText('CAM 4  BACK LOT', '05:48 AM  FRI 10/28/2005'); AU.static(); const was = AU.muted; AU.setMuted(true); await say('RADIO', 'WHCR 101.3 ... WGHC 1170 ... WSOL 96.9 ... (dead air on all three)', 3200); AU.setMuted(was);
      // 3. the time clock punches in the back
      AU.breaker(); await wait(500); AU.thud(); await wait(900); AU.thud();
      cam([0.62, 1.62, -7.0], [2.3, 1.35, -11.2]); frame.hidden = true; stamp.hidden = false; stamp.className = 'on';
      stamp.innerHTML = `<div class="tc"><b>${(g.PLAYER||'CLERK').toUpperCase()}</b><span class="st in">IN 5:58 AM FRI</span></div><div class="tc old"><b>D. ALBRIGHT</b><small>IN 10/21/68</small><span class="st out">OUT</span></div>`;
      await wait(5200); stamp.hidden = true;
      // 4. CAM 2: a clerk at the register, in your uniform
      clone = A.spawn({ id:'second-shift', archetype:'the-gentleman', isMonster:false, name:g.PLAYER || 'Clerk' }, new Set()); clone.root.position.set(SPOT.clerk[0], 0, SPOT.clerk[1]); clone.root.rotation.y = 0;
      if(clone.body && clone.body.x !== undefined) { clone.body.x = SPOT.clerk[0]; clone.body.z = SPOT.clerk[1]; }
      cam([-0.4, 2.85, 2.6], [-5.2, 1.0, 0.0]); camText('CAM 2  COUNTER', '05:58 AM  FRI 10/28/2005'); AU.noise(0.4, 0.2, 2200);
      const ragged = (G.totalMistakes || 0) > 0 || G.served > 0;
      await wait(3500);
      if(ragged){ cap.innerHTML = '<b>CAM 2</b> The name tag is on the wrong side.'; cap.classList.add('on'); await wait(2400); cap.classList.remove('on'); }
      // 5. Bernie
      bern = this.spawnBernie(-5.2, 1.0, Math.PI); if(bern){ bern.root.position.x = -5.2; this.e.actors.play(bern, 'idle'); this.e.actors.stopPose(bern); bern.setPlateInHand && bern.setPlateInHand(false); }
      AU.bell(); await say('MISS BERNIE', '"Morning, baby."', 2200);
      await say('MISS BERNIE', 'She says it to the clerk at the register. Then she sees you in the hall. Her smile goes.', 3200);
      await say('MISS BERNIE', '"Come here. Don\'t look at the register. Don\'t say anything to it."', 3400);
      // 6. out the back at dawn
      if(bern){ bern.root.position.set(-5.3, 0, -15.0); if(bern.body && bern.body.x !== undefined){ bern.body.x = -5.3; bern.body.z = -15.0; } bern.root.rotation.y = 0; bern.faceYaw = 0; this.e.actors.play(bern, 'loiter_talk'); }
      frame.hidden = true; cam([SPOT.rearExit[0], 1.6, SPOT.rearExit[1] - 1.4], [-8, 0.9, -34]);
      this.world.scene.background.set(0x3a4a5a); this.world.scene.fog.color.set(0x4e5e6e);
      await say('MISS BERNIE', '(She presses a packet of salt into your hand.) "Those are our people down there. They\'ve been waiting a long time to be counted. Don\'t thank it. Don\'t dig."', 5200);
      AU.tone(46, 3.2, 'sine', 0.18, 0); AU.noise(3.4, 0.08, 220); await wait(900); AU.tone(52, 2.6, 'sine', 0.1, 0.4);
      await wait(2800);
      await say('MISS BERNIE', '"Go home. Sleep. Put the broom by <i>your</i> door."', 3600);
      await wait(1200);
      // 7. dale at six
      await say('', 'At six, Dale walks in the front, hangs up his jacket, and says <i>"Morning"</i> to the register. He does not look toward the hall.', 4200);
    }catch(e){ console.warn('shiftChange', e); }
    this.breathe(false); if(clone) A.remove(clone); if(bern) A.remove(bern);
    this.world.scene.background.copy(savedBg); this.world.scene.fog.color.copy(savedFog);
    eng.camOverride = null; cap.classList.remove('on'); frame.hidden = true; stamp.hidden = true; ov.classList.remove('on'); ov.hidden = true; document.body.classList.remove('cliff-on');
    this.act1Seen = true; this.save();
  }
}
const $ = (id) => document.getElementById(id);
