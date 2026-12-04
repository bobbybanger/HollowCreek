// Shared constants + quality presets
export const LAYER = { ENV:0, MAIN:1, CCTV:2, SHADOW_A:3, SHADOW_B:4, MIRROR:5 };
export const PRESETS = {
  low:  { name:'Low',  pr:1.0,  tex:'lo', models:'lo', shadow:512,  shadowsEnv:false, bloom:false, rect:0, minLights:true, rain:1800, mirror:256, mirrors:1, cctv:[192,144], fog:0.05,  aniso:1, puddles:false },
  med:  { name:'Med',  pr:1.25, tex:'hi', models:'hi', shadow:1024, shadowsEnv:true,  bloom:true,  rect:6, rain:5000, mirror:512, mirrors:1, cctv:[256,192], fog:0.04,  aniso:4, puddles:true },
  high: { name:'High', pr:2.0,  tex:'hi', models:'hi', shadow:2048, shadowsEnv:true,  bloom:true,  rect:8, rain:9000, mirror:1024,mirrors:2, cctv:[320,240], fog:0.035, aniso:8, puddles:true }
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
// Overhaul P1: Jamal's art/spots.json (clerk moved to z -1.05 so the clerk-customer distance stays under the 2.0 m proximity range).
export const SPOT = {"playerStart": [-5.2, -1.05], "clerk": [-5.2, -1.05], "register": [-3.1, -0.15], "customer": [-5.2, 0.85], "hatch": [-2.45, 0.6], "coffee": [-1.1, 0.6], "door": [4.6, 3.0], "doorOut": [4.6, 4.3], "doorIn": [4.6, 2.0], "aisleMouths": [[0.62, 1.15], [2.66, 1.15], [4.7, 1.15], [6.74, 1.15], [8.78, 1.15]], "cooler": [9.7, -2.0], "iceChest": [5.7, 2.2], "mapRack": [2.4, 2.4], "stockDoor": [-4.1, -6.5], "hallDoor": [-0.3, -6.5], "restroomDoor": [5.45, -6.5], "overflowDoor": [8.65, -6.5], "rearExit": [-4.6, -11.5], "office": [2.4, -10.0], "safe": [0.9, -11.0], "mop": [2.4, -7.5], "breaker": [4.1, -7.5], "receiving": [-4.6, -12.5], "dumpster": [-8.0, -13.2], "booth": [-12.0, 5.8], "sign": [12.8, 20.2], "island": [[-7.0, 12.2], [0.0, 12.2], [7.0, 12.2]], "pumps": [[-7.0, 10.8], [-7.0, 13.6], [0.0, 10.8], [0.0, 13.6], [7.0, 10.8], [7.0, 13.6]], "carPark": [0.0, 12.2], "carDoor": [1.25, 12.6], "parkingWest": [[-12.75, 7.75], [-12.75, 10.95], [-12.75, 14.15]], "parkingEast": [[13.25, 7.75], [13.25, 10.95], [13.25, 14.15]], "truckPark": [12.75, 19.7], "footStart": [9.5, 22.5], "patrol": [[-3.1, -1.2], [-2.45, 0.6], [4.4, 2.2], [5.7, 2.2], [8.78, -2.0], [4.7, -5.3], [5.45, -6.2], [0.7, -7.2], [2.4, -7.5], [0.5, -8.8], [-4.0, -6.2], [-4.6, -10.8], [0.62, -2.0], [-1.1, 0.7], [-3.1, -1.2]], "coffeeStand": [-1.1, 1.5], "coolerStand": [8.75, -2.0], "iceStand": [5.7, 1.45], "mapStand": [2.4, 1.75], "mopStand": [2.4, -7.5], "caseRack": [-6.4, -10.1], "tally": [-1.7, -7.6], "restroomClean": [5.6, -9.6], "dumpsterStand": [-8.0, -12.2], "gondolaG1": [1.64, -2.0], "gondolaG2": [3.68, -2.0], "registerRack": [-8.95, -1.7], "stockRack": [-5.6, -7.9], "lightSwitch": [-3.6, -0.9], "trashCan": [-3.45, 0.8]};
export const CAMERAS = {store:{pos:[-0.4,2.85,2.6], look:[-5.2,0.9,0.4]}, pumps:{pos:[10.6,4.3,16.8], look:[0,0.4,12.2]}, lot:{pos:[-10.8,2.95,3.6], look:[-8,0.2,16]}, back:{pos:[-1.3,2.7,-6.9], look:[-4.5,0.8,-9.5]}};
// nav bounds for the walk grid (building + lot + rear apron)
export const NAV_BOUNDS = [-17, -15, 17, 23.5];
