// Post-processing (bloom + VHS: grain, scanlines, chromatic aberration, tracking wobble) and the CCTV feed renderer.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FilmPass } from 'three/addons/postprocessing/FilmPass.js';
import { FXAAPass } from 'three/addons/postprocessing/FXAAPass.js';

const VHS = {
  uniforms:{ tDiffuse:{value:null}, uTime:{value:0}, uAmt:{value:0.3}, uGlitch:{value:0}, uRes:{value:new THREE.Vector2(1,1)}, uFx:{value:1} },
  vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader:`uniform sampler2D tDiffuse; uniform float uTime, uAmt, uGlitch, uFx; uniform vec2 uRes; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){
      vec2 uv = vUv;
      if(uFx < 0.5){ gl_FragColor = texture2D(tDiffuse, uv); return; }
      float band = step(0.985 - uGlitch*0.08, h(vec2(floor(uv.y*60.0), floor(uTime*8.0))));
      uv.x += (band*0.02 + sin(uv.y*240.0 + uTime*20.0)*0.0006)*(0.4+uAmt+uGlitch*3.0);
      float ca = (0.0015 + uAmt*0.0045 + uGlitch*0.006) * length(vUv-0.5)*2.0;
      vec3 c = vec3(texture2D(tDiffuse, uv + vec2(ca,0.0)).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - vec2(ca,0.0)).b);
      float g = h(vUv*uRes + fract(uTime*37.0)) - 0.5; c += g*(0.02 + uAmt*0.06);
      c *= 0.94 + 0.06*sin(vUv.y*uRes.y*1.5707);
      float v = smoothstep(0.95, 0.35, length(vUv-0.5)); c *= mix(0.55, 1.0, v);
      c = mix(c, c*vec3(1.05,0.98,0.88), 0.5);
      gl_FragColor = vec4(c, 1.0);
    }`
};
const CRT = {
  uniforms:{ tDiffuse:{value:null}, uTime:{value:0}, uNoise:{value:0.1}, uOff:{value:0}, uGamma:{value:0.85}, uGain:{value:1.25}, uVig:{value:0.75} },
  vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader:`uniform sampler2D tDiffuse; uniform float uTime, uNoise, uOff, uGamma, uGain, uVig; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 uv = vUv; uv.x += sin(uv.y*90.0+uTime*7.0)*0.0015 + step(0.992, h(vec2(floor(uv.y*40.0), floor(uTime*6.0))))*0.03;
      vec3 c = texture2D(tDiffuse, uv).rgb; float l = dot(c, vec3(0.3,0.59,0.11)); l = pow(l, uGamma)*uGain;
      vec3 col = vec3(l*0.78, l*1.05, l*0.72); col += (h(vUv*300.0+uTime)-0.5)*uNoise; col *= 0.85+0.15*sin(vUv.y*480.0);
      col *= mix(1.0, smoothstep(0.75, 0.25, length(vUv-0.5)), uVig);
      if(uOff > 0.5){ col = vec3(h(vUv*200.0+uTime)*0.35); }
      gl_FragColor = vec4(col, 1.0); }`
};

export class FX {
  constructor(renderer, scene, camera, Q){
    this.r = renderer; this.Q = Q;
    this.composer = new EffectComposer(renderer);
    this.composer.addPass(new RenderPass(scene, camera));
    // stack per Jamal's LIGHTING.md: tiny bloom (tubes, sign, CRTs only), FilmPass grain, OutputPass (ACES + sRGB), VHS shift/vignette, FXAA last
    if(Q.bloom){ this.bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.5, 0.55, 0.7); this.composer.addPass(this.bloom); }
    this.film = new FilmPass(0.35, false); this.composer.addPass(this.film);
    this.composer.addPass(new OutputPass());
    this.vhs = new ShaderPass(VHS); this.composer.addPass(this.vhs);
    this.fxaa = new FXAAPass(); this.composer.addPass(this.fxaa);
    // CRT quad for in-UI feeds
    this.crtScene = new THREE.Scene(); this.crtCam = new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    this.crtMat = new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.clone(CRT.uniforms), vertexShader:CRT.vertexShader, fragmentShader:CRT.fragmentShader});
    // phone-readable overlay feed (mobile polish): lift shadows so figures read on a small screen
    this.crtMat.uniforms.uGamma.value = 0.55; this.crtMat.uniforms.uGain.value = 1.7; this.crtMat.uniforms.uVig.value = 0.45; this.crtQuad = new THREE.Mesh(new THREE.PlaneGeometry(2,2), this.crtMat); this.crtScene.add(this.crtQuad);
  }
  setSize(w,h){ this.composer.setSize(w,h); this.vhs.uniforms.uRes.value.set(w,h); }
  render(t, amt, glitch, fxOn){ this.film.enabled = fxOn; const u = this.vhs.uniforms; u.uTime.value = t; u.uAmt.value = amt; u.uGlitch.value = glitch; u.uFx.value = fxOn?1:0; this.composer.render(); }
  // render a CCTV camera into its render target (used by in-world CRTs and the overlay)
  renderCam(scene, c){ const r = this.r; const prev = r.getRenderTarget(); r.setRenderTarget(c.rt); r.clear(); r.render(scene, c.cam); r.setRenderTarget(prev); }
  // draw a target to a DOM rect on the canvas, through the CRT shader
  blitToRect(tex, rect, t, noise, off){
    const r = this.r, dpr = r.getPixelRatio(), H = r.domElement.clientHeight;
    const x = rect.left, y = H - rect.bottom, w = rect.width, h = rect.height; if(w<2||h<2) return;
    this.crtMat.uniforms.tDiffuse.value = tex; this.crtMat.uniforms.uTime.value = t; this.crtMat.uniforms.uNoise.value = noise; this.crtMat.uniforms.uOff.value = off?1:0;
    r.setScissorTest(true); r.setScissor(x,y,w,h); r.setViewport(x,y,w,h); r.render(this.crtScene, this.crtCam); r.setScissorTest(false);
    r.setViewport(0,0,r.domElement.clientWidth, H);
  }
  crtMaterial(tex){ const m = new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.clone(CRT.uniforms), vertexShader:CRT.vertexShader, fragmentShader:CRT.fragmentShader}); m.uniforms.tDiffuse.value = tex; m.uniforms.uNoise.value = 0.12; return m; }
}
