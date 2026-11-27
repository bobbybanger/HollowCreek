// GRAVE SHIFT 3D — lightweight collision + navigation (no physics engine; mobile-cheap).
// Static colliders are axis-aligned boxes in XZ (world.colliders, {x0,x1,z0,z1}); dynamic bodies are circles (player, NPCs)
// or oriented boxes (cars). Agents are circles; everything resolves by closest-point push-out, 3 passes.
// NavGrid: 0.25 m occupancy grid built from the statics (inflated by the walker radius) + a dynamic layer for parked cars;
// A* (octile) + line-of-sight string pulling gives NPCs paths that never cut through shelves, walls or cars.

const CELL = 2.0; // spatial hash cell for statics (m)

export class Physics {
  constructor(statics){ this.statics = statics; this.bodies = new Set(); this.hash = new Map(); this.built = false; }
  build(){
    this.hash.clear();
    this.statics.forEach((c, i)=>{ c._i = i;
      for(let gx = Math.floor(c.x0/CELL); gx <= Math.floor(c.x1/CELL); gx++) for(let gz = Math.floor(c.z0/CELL); gz <= Math.floor(c.z1/CELL); gz++){
        const k = gx*4096 + gz; let a = this.hash.get(k); if(!a) this.hash.set(k, a = []); a.push(c); } });
    this.built = true; this._n = this.statics.length;
  }
  near(x, z, r){
    if(!this.built || this._n !== this.statics.length) this.build();
    const out = new Set();
    for(let gx = Math.floor((x-r)/CELL); gx <= Math.floor((x+r)/CELL); gx++) for(let gz = Math.floor((z-r)/CELL); gz <= Math.floor((z+r)/CELL); gz++){
      const a = this.hash.get(gx*4096 + gz); if(a) for(const c of a) out.add(c); }
    return out;
  }
  add(b){ this.bodies.add(b); return b; }
  remove(b){ this.bodies.delete(b); }
  // circle (x,z,r) vs AABB: returns push vector or null
  static pushAABB(x, z, r, x0, x1, z0, z1){
    const cx = Math.max(x0, Math.min(x, x1)), cz = Math.max(z0, Math.min(z, z1));
    let dx = x - cx, dz = z - cz; const d2 = dx*dx + dz*dz;
    if(d2 >= r*r) return null;
    if(d2 > 1e-10){ const d = Math.sqrt(d2), k = (r - d)/d; return [dx*k, dz*k]; }
    // centre inside the box: leave along the shallowest face
    const l = x - x0 + r, rr = x1 - x + r, b = z - z0 + r, f = z1 - z + r, m = Math.min(l, rr, b, f);
    if(m === l) return [-l, 0]; if(m === rr) return [rr, 0]; if(m === b) return [0, -b]; return [0, f];
  }
  static pushOBB(x, z, r, o){
    const c = Math.cos(o.yaw), s = Math.sin(o.yaw), lx = (x - o.x)*c - (z - o.z)*s, lz = (x - o.x)*s + (z - o.z)*c;
    const p = Physics.pushAABB(lx, lz, r, -o.hw, o.hw, -o.hd, o.hd); if(!p) return null;
    return [p[0]*c + p[1]*s, -p[0]*s + p[1]*c];
  }
  // resolve a circle against statics and (optionally) dynamic bodies; returns [x, z, hits]
  resolve(x, z, r, self, opt = {}){
    let hits = 0;
    for(let pass = 0; pass < 3; pass++){
      let moved = false;
      if(opt.statics !== false) for(const c of this.near(x, z, r + 0.1)){
        if(c.walk) continue; const p = Physics.pushAABB(x, z, r, c.x0, c.x1, c.z0, c.z1); if(p){ x += p[0]; z += p[1]; moved = true; hits++; } }
      if(opt.dynamic !== false) for(const b of this.bodies){
        if(b === self || b.off || (opt.skip && opt.skip(b))) continue;
        let p = null;
        if(b.type === 'circle'){ const dx = x - b.x, dz = z - b.z, R = r + b.r, d2 = dx*dx + dz*dz;
          if(d2 < R*R){ const d = Math.sqrt(d2); p = d < 1e-4 ? [R, 0] : [dx/d*(R-d), dz/d*(R-d)]; } }
        else p = Physics.pushOBB(x, z, r, b);
        if(p){ x += p[0]; z += p[1]; moved = true; hits++; }
      }
      if(!moved) break;
    }
    return [x, z, hits];
  }
  // is a circle free of statics (and optionally bodies)?
  free(x, z, r, self, withBodies){
    for(const c of this.near(x, z, r)) if(!c.walk && Physics.pushAABB(x, z, r, c.x0, c.x1, c.z0, c.z1)) return false;
    if(withBodies) for(const b of this.bodies){ if(b === self || b.off) continue;
      if(b.type === 'circle'){ const dx = x - b.x, dz = z - b.z; if(dx*dx + dz*dz < (r + b.r)**2) return false; }
      else if(Physics.pushOBB(x, z, r, b)) return false; }
    return true;
  }
  // oriented box vs oriented box (separating axis), used by traffic tests and car spacing
  static obbOverlap(a, b, pad = 0){
    const axes = [[Math.cos(a.yaw), -Math.sin(a.yaw)], [Math.sin(a.yaw), Math.cos(a.yaw)], [Math.cos(b.yaw), -Math.sin(b.yaw)], [Math.sin(b.yaw), Math.cos(b.yaw)]];
    const proj = (o, ax)=>{ const c = Math.cos(o.yaw), s = Math.sin(o.yaw);
      // local x axis = (c, -s), local z axis = (s, c)
      return Math.abs((c*ax[0] - s*ax[1]))*o.hw + Math.abs((s*ax[0] + c*ax[1]))*o.hd; };
    const dx = b.x - a.x, dz = b.z - a.z;
    for(const ax of axes){ const d = Math.abs(dx*ax[0] + dz*ax[1]); if(d > proj(a, ax) + proj(b, ax) + pad) return false; }
    return true;
  }
}

/* ---------------- navigation grid ---------------- */
export class NavGrid {
  constructor(x0, z0, x1, z1, cell = 0.25){
    this.x0 = x0; this.z0 = z0; this.cell = cell; this.w = Math.ceil((x1 - x0)/cell); this.h = Math.ceil((z1 - z0)/cell);
    const n = this.w*this.h; this.base = new Uint8Array(n); this.dyn = new Uint16Array(n);
    this.g = new Float32Array(n); this.came = new Int32Array(n); this.gen = new Uint32Array(n); this.closed = new Uint32Array(n); this.stamp = 0;
  }
  idx(x, z){ const i = Math.floor((x - this.x0)/this.cell), j = Math.floor((z - this.z0)/this.cell); if(i < 0 || j < 0 || i >= this.w || j >= this.h) return -1; return j*this.w + i; }
  cx(k){ return this.x0 + ((k % this.w) + 0.5)*this.cell; } cz(k){ return this.z0 + (Math.floor(k/this.w) + 0.5)*this.cell; }
  blocked(k){ return k < 0 || this.base[k] || this.dyn[k] > 0; }
  build(statics, inflate){
    this.base.fill(0);
    for(const c of statics){ if(c.walk || c.nav === false) continue;
      const i0 = Math.max(0, Math.floor((c.x0 - inflate - this.x0)/this.cell)), i1 = Math.min(this.w-1, Math.floor((c.x1 + inflate - this.x0)/this.cell));
      const j0 = Math.max(0, Math.floor((c.z0 - inflate - this.z0)/this.cell)), j1 = Math.min(this.h-1, Math.floor((c.z1 + inflate - this.z0)/this.cell));
      for(let j = j0; j <= j1; j++) for(let i = i0; i <= i1; i++){ const x = this.x0 + (i + 0.5)*this.cell, z = this.z0 + (j + 0.5)*this.cell;
        if(x > c.x0 - inflate && x < c.x1 + inflate && z > c.z0 - inflate && z < c.z1 + inflate) this.base[j*this.w + i] = 1; }
    }
  }
  // stamp (+1) / unstamp (-1) an oriented box (parked car) into the dynamic layer
  stampOBB(o, inflate, sign){
    const R = Math.hypot(o.hw, o.hd) + inflate, c = Math.cos(o.yaw), s = Math.sin(o.yaw);
    for(let z = o.z - R; z <= o.z + R; z += this.cell) for(let x = o.x - R; x <= o.x + R; x += this.cell){
      const k = this.idx(x, z); if(k < 0) continue; const px = this.cx(k), pz = this.cz(k);
      const lx = (px - o.x)*c - (pz - o.z)*s, lz = (px - o.x)*s + (pz - o.z)*c;
      if(Math.abs(lx) < o.hw + inflate && Math.abs(lz) < o.hd + inflate){ if(o._stamped && o._stamped.has(k) === (sign > 0)) continue;
        (o._stamped ||= new Set()); if(sign > 0){ o._stamped.add(k); this.dyn[k]++; } else { o._stamped.delete(k); this.dyn[k] = Math.max(0, this.dyn[k]-1); } }
    }
  }
  unstampOBB(o){ if(!o._stamped) return; for(const k of o._stamped) this.dyn[k] = Math.max(0, this.dyn[k]-1); o._stamped.clear(); }
  nearestFree(k, maxR = 12){
    if(k >= 0 && !this.blocked(k)) return k; if(k < 0) return -1;
    const i0 = k % this.w, j0 = Math.floor(k/this.w);
    for(let r = 1; r <= maxR; r++) for(let dj = -r; dj <= r; dj++) for(let di = -r; di <= r; di++){
      if(Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const i = i0 + di, j = j0 + dj; if(i < 0 || j < 0 || i >= this.w || j >= this.h) continue;
      const kk = j*this.w + i; if(!this.blocked(kk)) return kk; }
    return -1;
  }
  los(ax, az, bx, bz){
    const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d/(this.cell*0.5));
    for(let i = 1; i < n; i++){ const t = i/n; if(this.blocked(this.idx(ax + (bx - ax)*t, az + (bz - az)*t))) return false; }
    return true;
  }
  findPath(sx, sz, tx, tz, maxNodes = 30000){
    let s = this.nearestFree(this.idx(sx, sz)), t = this.nearestFree(this.idx(tx, tz));
    if(s < 0 || t < 0) return null;
    if(s === t) return [[tx, tz]];
    const W = this.w, st = ++this.stamp, heap = [s], f = new Map();
    const H = (k)=>{ const dx = Math.abs((k % W) - (t % W)), dz = Math.abs(Math.floor(k/W) - Math.floor(t/W)); return (Math.max(dx, dz) + 0.4142*Math.min(dx, dz)); };
    this.gen[s] = st; this.g[s] = 0; this.came[s] = -1; f.set(s, H(s));
    const push = (k)=>{ heap.push(k); let i = heap.length - 1; while(i > 0){ const p = (i - 1) >> 1; if(f.get(heap[p]) <= f.get(heap[i])) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = ()=>{ const top = heap[0], last = heap.pop(); if(heap.length){ heap[0] = last; let i = 0; for(;;){ const l = 2*i + 1, r = l + 1; let m = i;
      if(l < heap.length && f.get(heap[l]) < f.get(heap[m])) m = l; if(r < heap.length && f.get(heap[r]) < f.get(heap[m])) m = r; if(m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
    const nb = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.4142],[1,-1,1.4142],[-1,1,1.4142],[-1,-1,1.4142]];
    let found = false, count = 0;
    while(heap.length && count++ < maxNodes){
      const k = pop(); if(this.closed[k] === st) continue; this.closed[k] = st; if(k === t){ found = true; break; }
      const i = k % W, j = Math.floor(k/W);
      for(const [di, dj, c] of nb){ const ii = i + di, jj = j + dj; if(ii < 0 || jj < 0 || ii >= W || jj >= this.h) continue; const kk = jj*W + ii;
        if(this.blocked(kk) || this.closed[kk] === st) continue;
        if(di && dj && (this.blocked(j*W + ii) || this.blocked(jj*W + i))) continue;   // no corner cutting
        const g = this.g[k] + c; if(this.gen[kk] !== st || g < this.g[kk]){ this.gen[kk] = st; this.g[kk] = g; this.came[kk] = k; f.set(kk, g + H(kk)); push(kk); } }
    }
    if(!found) return null;
    const cells = []; for(let k = t; k !== -1; k = this.came[k]) cells.push(k); cells.reverse();
    // string pulling
    const pts = cells.map(k=>[this.cx(k), this.cz(k)]); pts[0] = [sx, sz]; pts[pts.length - 1] = [tx, tz];
    if(this.blocked(this.idx(tx, tz))) pts[pts.length - 1] = [this.cx(t), this.cz(t)];
    const out = []; let a = 0;
    while(a < pts.length - 1){ let b = pts.length - 1; while(b > a + 1 && !this.los(pts[a][0], pts[a][1], pts[b][0], pts[b][1])) b--; out.push(pts[b]); a = b; }
    return out;
  }
}
