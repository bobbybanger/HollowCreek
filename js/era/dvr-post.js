/* GRAVE SHIFT — 2005 DVR / camcorder post-processing (three.js r160+, tested r187).
 *
 *   import * as THREE from 'three';
 *   import { DVRPost } from './dvr-post.js';
 *   const dvr = new DVRPost(THREE, renderer, { mode: 'dvr', camLabel: 'CAM 2', assetBase: '../../' });
 *   // each frame (replaces renderer.render):
 *   dvr.render(scene, camera, dt);
 *   // tells
 *   dvr.glitch(0.6, 1);        // 0.6 s of tears/block jumps at strength 1  (static-man reveal)
 *   dvr.hitch(1.5);            // timestamp repeats one second + frame hold (lot-lurker, pressed-salesman)
 *   dvr.scramble(2);           // burned-in timestamp digits scramble (static-man)
 *   dvr.frost = 1;             // cold-caller frost vignette (also set on EVERY DVR instance)
 *   dvr.signalLost = 1;        // NO SIGNAL block storm (breaker-eater)
 *   dvr.setMode('camcorder');  // MiniDV: REC / SP / battery / date OSD, warmer, finer blocks
 *
 * EffectComposer: `composer.addPass(dvr.asPass())` as the LAST pass (do not add OutputPass after it: the shader applies
 * its own tone curve + display gamma). Per-camera: one DVRPost per monitor render target is fine: pass `target` to render().
 * No scanlines by design. Textures from the repo: vfx/dvr/frost_vignette.png (frost), textures-2000s/*-osd-overlay.png (osd:'baked').
 */
import { DVR_VERT, DVR_FRAG } from './dvr-shaders.js';

const pad = (n, w = 2) => String(n).padStart(w, '0');
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export class DVRPost {
  constructor(THREE, renderer, opts = {}) {
    this.THREE = THREE; this.renderer = renderer;
    const o = this.opts = Object.assign({ mode: 'dvr', camLabel: 'CAM 1', assetBase: './', osd: 'live', fps: 12,
      start: new Date(2005, 9, 14, 2, 13, 41), timeScale: 1, scale: 1 }, opts);
    this.mode = o.mode; this.camLabel = o.camLabel;
    this.clock = o.start.getTime(); this._t = 0;
    this._glitch = { t: 0, dur: 0, amp: 0 }; this._hitchT = 0; this._scrT = 0; this._lastKey = '';
    this.macro = 0.55; this.grade = 1; this.noise = 1; this.chroma = 0.85; this.vignette = 0.45; this.exposure = 1;
    this.frost = 0; this.signalLost = 0; this.baseGlitch = 0;
    const T = THREE;
    this.rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true });
    this.cv = document.createElement('canvas'); this.cv.width = 640; this.cv.height = 480; this.cx = this.cv.getContext('2d');
    this.osdTex = new T.CanvasTexture(this.cv); this.osdTex.minFilter = T.NearestFilter; this.osdTex.magFilter = T.NearestFilter; this.osdTex.generateMipmaps = false;
    const loader = new T.TextureLoader(); const base = o.assetBase;
    this.frostTex = loader.load(base + 'vfx/dvr/frost_vignette.png');
    this.overlayTex = new T.Texture(); this.overlayTex.image = document.createElement('canvas');
    this._loadOverlay(loader);
    this.uniforms = {
      tDiffuse: { value: this.rt.texture }, tOSD: { value: this.osdTex }, tFrost: { value: this.frostTex }, tOverlay: { value: this.overlayTex },
      uTime: { value: 0 }, uMode: { value: 0 }, uVirtual: { value: new T.Vector2(320, 240) }, uFps: { value: o.fps }, uExposure: { value: 1 },
      uMacro: { value: this.macro }, uGlitch: { value: 0 }, uGrade: { value: 1 }, uNoise: { value: 1 }, uChroma: { value: 0.85 },
      uVignette: { value: 0.45 }, uFrost: { value: 0 }, uSignalLost: { value: 0 }, uHold: { value: 0 }, uBaked: { value: 0 },
      uTeal: { value: new T.Vector3(0.294, 0.431, 0.541) },   // #4b6e8a
    };
    this.material = new T.ShaderMaterial({ uniforms: this.uniforms, vertexShader: DVR_VERT, fragmentShader: DVR_FRAG, depthTest: false, depthWrite: false });
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.material); this.quad.frustumCulled = false;
    this.qScene = new T.Scene(); this.qScene.add(this.quad); this.qCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.setMode(this.mode); this.setSize();
  }
  _loadOverlay(loader) {
    const f = this.mode === 'camcorder' ? 'camcorder-osd-overlay.png' : 'dvr-osd-overlay.png';
    loader.load(this.opts.assetBase + 'textures-2000s/' + f, (t) => { this.overlayTex = t; this.uniforms.tOverlay.value = t; });
  }
  setMode(m) {
    this.mode = m; const u = this.uniforms; const cam = m === 'camcorder';
    u.uMode.value = cam ? 1 : 0; u.uVirtual.value.set(cam ? 640 : 320, cam ? 480 : 240);
    u.uFps.value = cam ? 24 : this.opts.fps; this.macro = cam ? 0.25 : 0.55; this.chroma = cam ? 0.5 : 0.85; this.grade = cam ? 0.8 : 1; this.vignette = cam ? 0.6 : 0.45;
    u.uBaked.value = this.opts.osd === 'baked' ? 1 : 0; this._lastKey = ''; this._loadOverlay(new this.THREE.TextureLoader());
  }
  setCamera(label) { this.camLabel = label; this._lastKey = ''; }
  setTime(date) { this.clock = date.getTime(); }
  glitch(duration = 0.5, amp = 1) { this._glitch = { t: duration, dur: duration, amp }; }
  hitch(seconds = 1.2) { this._hitchT = seconds; }
  scramble(seconds = 1.5) { this._scrT = seconds; }
  setSize(w, h) {
    const r = this.renderer; const size = r.getSize(new this.THREE.Vector2()); const pr = r.getPixelRatio();
    w = w || size.x * pr; h = h || size.y * pr; this.rt.setSize(Math.max(2, w | 0), Math.max(2, h | 0));
  }
  _stamp() {
    const d = new Date(this.clock); let s = Math.floor(this.clock / 1000);
    if (this._hitchT > 0) s = this._hitchSecond ?? (this._hitchSecond = s);   // repeat one second
    else this._hitchSecond = undefined;
    const e = new Date(s * 1000);
    let txt = this.mode === 'camcorder'
      ? `${MON[e.getMonth()]}.${pad(e.getDate())} ${e.getFullYear()}  ${((e.getHours() + 11) % 12) + 1}:${pad(e.getMinutes())} ${e.getHours() < 12 ? 'AM' : 'PM'}`
      : `${pad(e.getMonth() + 1)}/${pad(e.getDate())}/${e.getFullYear()} ${pad(e.getHours())}:${pad(e.getMinutes())}:${pad(e.getSeconds())}`;
    if (this._scrT > 0) txt = txt.replace(/\d/g, () => '0123456789?#$_O'[(Math.random() * 14) | 0]);
    return { txt, s };
  }
  _drawOSD() {
    const { txt, s } = this._stamp(); const rec = ((this._t * 1.0) % 1.2) < 0.7;
    const key = [this.mode, this.camLabel, txt, rec, this.opts.osd].join('|'); if (key === this._lastKey && this._scrT <= 0) return; this._lastKey = key;
    const c = this.cx; c.clearRect(0, 0, 640, 480); c.textBaseline = 'alphabetic'; c.font = 'bold 26px ui-monospace, "DejaVu Sans Mono", Menlo, monospace';
    const text = (t, x, y, al = 'left', col = '#e8e8e0') => { c.textAlign = al; c.fillStyle = '#000'; c.fillText(t, x + 2, y + 2); c.fillStyle = col; c.fillText(t, x, y); };
    if (this.opts.osd === 'none') { this.osdTex.needsUpdate = true; return; }
    if (this.opts.osd === 'live') {
      if (this.mode === 'camcorder') {
        if (rec) { c.fillStyle = '#d8281e'; c.beginPath(); c.arc(40, 38, 9, 0, 6.3); c.fill(); }
        text('REC', 58, 48); text('SP  0:' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60), 620, 48, 'right');
        text(txt, 24, 458); c.strokeStyle = '#e8e8e0'; c.lineWidth = 3; c.strokeRect(560, 432, 52, 22); c.fillStyle = '#e8e8e0'; c.fillRect(564, 436, 20, 14);
        for (const [x, y] of [[48, 90], [592, 90], [48, 400], [592, 400]]) { c.fillRect(x - 14, y - 1, 28, 2); c.fillRect(x - 1, y - 14, 2, 28); }
      } else {
        text(this.camLabel, 20, 40); if (rec) { c.fillStyle = '#d8281e'; c.beginPath(); c.arc(560, 31, 8, 0, 6.3); c.fill(); }
        text('REC', 620, 40, 'right'); text(txt, 620, 466, 'right');
      }
    } else if (this.opts.osd === 'baked') { text(this.camLabel, 20, 40); }   // frame comes from the PNG overlay; keep a live cam label
    this.osdTex.needsUpdate = true;
  }
  update(dt) {
    this._t += dt; this.clock += dt * 1000 * this.opts.timeScale;
    if (this._glitch.t > 0) this._glitch.t = Math.max(0, this._glitch.t - dt);
    if (this._hitchT > 0) this._hitchT = Math.max(0, this._hitchT - dt);
    if (this._scrT > 0) this._scrT = Math.max(0, this._scrT - dt);
    const u = this.uniforms; const g = this._glitch;
    u.uTime.value = this._t; u.uGlitch.value = Math.max(this.baseGlitch, g.dur > 0 ? g.amp * (g.t / g.dur) * (0.6 + 0.4 * Math.sin(this._t * 90)) : 0);
    u.uHold.value = this._hitchT > 0 ? 1 : 0; u.uMacro.value = this.macro; u.uGrade.value = this.grade; u.uNoise.value = this.noise; u.uChroma.value = this.chroma;
    u.uVignette.value = this.vignette; u.uFrost.value = this.frost; u.uSignalLost.value = this.signalLost; u.uExposure.value = this.exposure;
    this._drawOSD();
  }
  /** Render scene -> offscreen -> DVR quad. target=null draws to the canvas; or pass a WebGLRenderTarget (for an in-world monitor). */
  render(scene, camera, dt = 1 / 60, target = null) {
    const r = this.renderer; this.update(dt);
    const prev = r.getRenderTarget(); r.setRenderTarget(this.rt); r.clear(); r.render(scene, camera);
    r.setRenderTarget(target); r.render(this.qScene, this.qCam); r.setRenderTarget(prev);
  }
  /** three/addons EffectComposer-compatible pass (must be last). */
  asPass() {
    const self = this; const THREE = this.THREE;
    return { isPass: true, enabled: true, needsSwap: false, clear: false, renderToScreen: true,
      setSize(w, h) { self.setSize(w, h); },
      render(renderer, writeBuffer, readBuffer, deltaTime) {
        self.update(deltaTime || 1 / 60); self.uniforms.tDiffuse.value = readBuffer.texture;
        renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); renderer.render(self.qScene, self.qCam); self.uniforms.tDiffuse.value = self.rt.texture; },
      dispose() { self.dispose(); } };
  }
  dispose() { this.rt.dispose(); this.osdTex.dispose(); this.material.dispose(); this.quad.geometry.dispose(); }
}
export default DVRPost;
