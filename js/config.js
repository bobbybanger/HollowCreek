// Shared constants + quality presets
export const LAYER = { ENV:0, MAIN:1, CCTV:2, SHADOW_A:3, SHADOW_B:4, MIRROR:5 };
export const PRESETS = {
  low:  { name:'Low',  pr:1.0,  tex:'lo', models:'lo', shadow:512,  shadowsEnv:false, bloom:false, rect:0, minLights:true, rain:1800, mirror:256, mirrors:1, cctv:[192,144], fog:0.05,  aniso:1, puddles:false },
  med:  { name:'Med',  pr:1.25, tex:'hi', models:'hi', shadow:1024, shadowsEnv:true,  bloom:true,  rect:6, rain:5000, mirror:512, mirrors:1, cctv:[256,192], fog:0.04,  aniso:4, puddles:true },
  high: { name:'High', pr:2.0,  tex:'hi', models:'hi', shadow:2048, shadowsEnv:true,  bloom:true,  rect:7, rain:9000, mirror:1024,mirrors:2, cctv:[320,240], fog:0.035, aniso:8, puddles:true }
};
export const IS_TOUCH = matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
export const IS_SMALL = Math.min(screen.width, screen.height) < 820;
export function defaultPreset(){ return (IS_TOUCH || IS_SMALL) ? 'low' : 'med'; }
export const SETTINGS_KEY = 'gs3d_settings';
export function loadSettings(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return Object.assign({ muted:false, fx:!reduce, big:false, hold:600, quality:defaultPreset(), sens:1.0, invertY:false },
    JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}'));
}
export function saveSettings(s){ localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); }
// world layout anchors (meters). +z points out the front door toward the road.
export const SPOT = {
  playerStart:[-3.8, -1.15], clerk:[-3.8,-1.1], customer:[-3.8, 0.78], door:[3.0, 3.0], doorOut:[3.0, 4.2], doorIn:[3.0, 2.0],
  aisle:[[1.6,-0.75],[4.5,-2.6],[1.6,-2.6],[-1.2,-0.75],[7.4,-2.55],[10.6,-0.4]], carPark:[0.0, 12.2], carDoor:[1.25,12.6], footStart:[9.5, 22.5]
};
