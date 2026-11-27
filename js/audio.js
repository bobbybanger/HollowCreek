// GRAVE SHIFT 3D — procedural WebAudio, positional where it matters. Starts on first gesture.
export const Audio = {
  ctx:null, master:null, muted:false, started:false,
  start(){
    if(this.started){ if(this.ctx.state==='suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext||window.webkitAudioContext; if(!AC) return;
    try{
      const ctx = this.ctx = new AC(); this.master = ctx.createGain(); this.master.gain.value = this.muted?0:0.8; this.master.connect(ctx.destination);
      const b = ctx.createBuffer(1, ctx.sampleRate*2, ctx.sampleRate), d = b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; this.nb = b;
      // fluorescent hum, positional at the counter fixture
      this.humPan = this.panner(-3.8,2.9,-0.6, 1.5, 9); this.hum = ctx.createGain(); this.hum.gain.value = 0.08; this.hum.connect(this.humPan);
      [60,120,180].forEach((f,i)=>{ const o=ctx.createOscillator(); o.type=i?'sine':'sawtooth'; o.frequency.value=f; const g=ctx.createGain(); g.gain.value=[0.5,0.3,0.15][i]; o.connect(g); g.connect(this.hum); o.start(); });
      // rain bed: outside level and an inside, low-passed level crossfaded by where the player is
      const src = ctx.createBufferSource(); src.buffer = b; src.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1400; bp.Q.value=0.5; src.connect(bp);
      this.rainOut = ctx.createGain(); this.rainOut.gain.value = 0; bp.connect(this.rainOut); this.rainOut.connect(this.master);
      const lp = ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=700; bp.connect(lp); this.rainIn = ctx.createGain(); this.rainIn.gain.value = 0; lp.connect(this.rainIn); this.rainIn.connect(this.master);
      src.start();
      // low drone that rises as sanity falls
      this.drone = ctx.createGain(); this.drone.gain.value = 0; this.drone.connect(this.master);
      [41.2, 43.65].forEach(f=>{ const o=ctx.createOscillator(); o.type='sawtooth'; o.frequency.value=f; const lp2=ctx.createBiquadFilter(); lp2.type='lowpass'; lp2.frequency.value=180; o.connect(lp2); lp2.connect(this.drone); o.start(); });
      this.started = true;
    }catch(e){ console.warn('audio off', e); }
  },
  panner(x,y,z, ref=1, max=30){ const p = this.ctx.createPanner(); p.panningModel='HRTF'; p.distanceModel='inverse'; p.refDistance=ref; p.maxDistance=max; p.rolloffFactor=1.2;
    if(p.positionX){ p.positionX.value=x; p.positionY.value=y; p.positionZ.value=z; } else p.setPosition(x,y,z); p.connect(this.master); return p; },
  setMuted(m){ this.muted = m; if(this.master) this.master.gain.value = m?0:0.8; },
  suspend(p){ if(this.ctx) p ? this.ctx.suspend() : this.ctx.resume(); },
  listener(cam){
    if(!this.started) return; const L = this.ctx.listener, p = cam.position, t = this.ctx.currentTime;
    const f = [ -Math.sin(cam.rotation.y), 0, -Math.cos(cam.rotation.y) ];
    if(L.positionX){ L.positionX.setTargetAtTime(p.x,t,0.02); L.positionY.setTargetAtTime(p.y,t,0.02); L.positionZ.setTargetAtTime(p.z,t,0.02);
      L.forwardX.setTargetAtTime(f[0],t,0.02); L.forwardY.setTargetAtTime(0,t,0.02); L.forwardZ.setTargetAtTime(f[2],t,0.02); L.upX.value=0; L.upY.value=1; L.upZ.value=0; }
    else { L.setPosition(p.x,p.y,p.z); L.setOrientation(f[0],0,f[2],0,1,0); }
  },
  ambience(area, rain, humOn, sanity){
    if(!this.started) return; const t = this.ctx.currentTime, out = area==='forecourt';
    this.rainOut.gain.setTargetAtTime(rain ? (out?0.14:0.0) : 0, t, 0.4); this.rainIn.gain.setTargetAtTime(rain ? (out?0:0.12) : 0.0, t, 0.4);
    this.hum.gain.setTargetAtTime(humOn ? 0.08 : 0.0, t, humOn?0.3:0.05);
    this.drone.gain.setTargetAtTime(Math.max(0, (60 - sanity)/60) * 0.05, t, 1.0);
  },
  _env(g, t, a, d, peak){ g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(peak,t+a); g.gain.exponentialRampToValueAtTime(0.0001,t+a+d); },
  tone(freq, dur, type, vol, when, at){
    if(!this.started) return; const ctx=this.ctx, t=ctx.currentTime+(when||0); const o=ctx.createOscillator(), g=ctx.createGain(); o.type=type||'sine'; o.frequency.value=freq;
    o.connect(g); g.connect(at ? this.panner(...at) : this.master); this._env(g,t,0.01,dur,vol||0.2); o.start(t); o.stop(t+dur+0.05);
  },
  noise(dur, vol, freq, at, when){
    if(!this.started) return; const ctx=this.ctx, t=ctx.currentTime+(when||0); const s=ctx.createBufferSource(); s.buffer=this.nb; const f=ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq||2500; f.Q.value=.7;
    const g=ctx.createGain(); s.connect(f); f.connect(g); g.connect(at ? this.panner(...at) : this.master); this._env(g,t,0.005,dur,vol||0.3); s.start(t, Math.random()); s.stop(t+dur+0.05);
  },
  bell(){ const at=[3.0,2.3,2.9, 1.5, 25]; this.tone(1318,1.2,'triangle',0.3,0,at); this.tone(1975,0.9,'sine',0.12,0.02,at); this.tone(1046,1.0,'triangle',0.2,0.35,at); },
  step(pos, outside){ this.noise(0.07, outside?0.12:0.06, outside?900:500, [pos.x,0.1,pos.z, 1, 20]); },
  car(x,z){ this.tone(48,2.5,'sawtooth',0.12,0,[x,0.5,z,3,60]); this.noise(2.5,0.12,300,[x,0.5,z,3,60]); },
  knock(){ for(let i=0;i<3;i++) this.noise(0.08,0.6,180,[-3,1.2,-8,1,20], i*0.28); },
  drip(){ this.tone(1800+Math.random()*400,0.06,'sine',0.12,0,[5.5,1,-3,1,12]); },
  ring(){ for(let i=0;i<2;i++){ this.tone(440,0.4,'square',0.05,i*0.5,[-5.9,1.45,-0.55,1,15]); this.tone(480,0.4,'square',0.05,i*0.5,[-5.9,1.45,-0.55,1,15]); } },
  buzz(){ this.tone(120,0.15,'square',0.05,0,[-3.8,2.9,-0.6,1,10]); this.noise(0.12,0.08,4000,[-3.8,2.9,-0.6,1,10]); },
  breaker(){ this.noise(0.15,0.6,250,[-5.9,1.5,-6.6,1,20]); this.tone(70,0.3,'square',0.1,0,[-5.9,1.5,-6.6,1,20]); },
  static(){ this.noise(0.6,0.4,3000); this.noise(0.4,0.25,800); },
  radio(){ this.noise(0.25,0.12,1800,[-5.65,1.1,-1.05,1,12]); this.tone(880,0.08,'square',0.04,0.25,[-5.65,1.1,-1.05,1,12]); },
  register(){ this.tone(2093,0.12,'square',0.06,0,[-3.15,1.1,-0.12,1,15]); this.tone(1568,0.35,'triangle',0.12,0.12,[-3.15,1.1,-0.12,1,15]); },
  click(){ this.tone(600,0.04,'square',0.03); },
  thud(){ if(!this.started) return; this.tone(55,0.5,'sine',0.5); this.tone(38,0.7,'sine',0.35,0.04); this.noise(0.12,0.25,140); }, // wrong-call thud (Aaliyah v2)
  sting(){ if(!this.started) return; [55,58,61.7].forEach(f=>this.tone(f,2.2,'sawtooth',0.12)); this.static(); },
  siren(){ if(!this.started) return; for(let i=0;i<4;i++){ this.tone(700,0.3,'sawtooth',0.05,i*0.6,[-20,1,26,5,80]); this.tone(950,0.3,'sawtooth',0.05,i*0.6+0.3,[-20,1,26,5,80]); } }
};
