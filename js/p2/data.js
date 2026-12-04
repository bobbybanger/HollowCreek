/** Design and art data. Inlined from data.gen.js (browser-safe; no Node built-ins).
 *  Regenerate with: node p2/build-data.js
 */
export {
  DATA_GEN_META,
  monstersData,
  choresData,
  npcLifeData,
  customers3dData,
  spotsData
} from "./data.gen.js";

import { monstersData, spotsData } from "./data.gen.js";

export const fairness = monstersData.fairness;
export const archetypes = monstersData.archetypes;
export const archetypeById = Object.fromEntries(archetypes.map((a) => [a.id, a]));

export function resolveSpot(id, spots = spotsData.SPOT) {
  const m = String(id).match(/^(\w+)(?:\[(\d+)\])?$/);
  if (!m) return null;
  const v = spots[m[1]];
  if (v == null) return null;
  const p = m[2] !== undefined ? (Array.isArray(v) ? v[+m[2]] : undefined) : v;
  if (!Array.isArray(p) || typeof p[0] !== "number") return null;
  return { id, x: p[0], z: p[1] };
}

export function isInterior(pos, spots = spotsData) {
  const b = (spots.meta && spots.meta.building) || { x0: -9.5, x1: 10.5, z0: -11.5, z1: 3 };
  return pos.x >= b.x0 && pos.x <= b.x1 && pos.z >= b.z0 && pos.z <= b.z1;
}

export function dist(a, b) {
  return Math.hypot((a.x ?? a[0]) - (b.x ?? b[0]), (a.z ?? a[1]) - (b.z ?? b[1]));
}

export function flattenSpots(spots = spotsData.SPOT) {
  const out = [];
  const walk = (v, name) => {
    if (v == null) return;
    if (Array.isArray(v) && typeof v[0] === "number") out.push({ id: name, x: v[0], z: v[1] });
    else if (Array.isArray(v)) v.forEach((p, i) => walk(p, `${name}[${i}]`));
  };
  for (const [k, v] of Object.entries(spots)) walk(v, k);
  return out;
}
