// GRAVE SHIFT dialogue: deterministic seeded PRNG (mulberry32) + string hashing (cyrb53 folded to 32 bits).
// No Math.random anywhere in the dialogue engine: same seed + same call sequence = same lines.

/** 32-bit hash of any string/number. */
export function hashString(str, seed = 0) {
  str = String(str);
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h1 ^ h2) >>> 0;
}

/** Combine any number of parts into one 32-bit seed. */
export function seedFrom(...parts) { return hashString(parts.map(p => String(p)).join('\u241F')); }

/** mulberry32: returns a function producing floats in [0,1). */
export function mulberry32(a) {
  a = a >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Small RNG wrapper with helpers. */
export class Rng {
  constructor(seed) { this.seed = (typeof seed === 'number' ? seed : hashString(seed)) >>> 0; this.next = mulberry32(this.seed); }
  float() { return this.next(); }
  int(n) { return Math.floor(this.next() * n); }
  range(a, b) { return a + this.next() * (b - a); }
  chance(p) { return this.next() < p; }
  pick(arr) { return arr.length ? arr[this.int(arr.length)] : undefined; }
  /** Weighted pick: items = [[value, weight], ...] */
  weighted(items) {
    const total = items.reduce((s, [, w]) => s + Math.max(0, w), 0);
    if (total <= 0) return items.length ? items[0][0] : undefined;
    let r = this.next() * total;
    for (const [v, w] of items) { r -= Math.max(0, w); if (r < 0) return v; }
    return items[items.length - 1][0];
  }
  shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = this.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  /** Derive an independent child RNG. */
  fork(...parts) { return new Rng(seedFrom(this.seed, ...parts)); }
}
