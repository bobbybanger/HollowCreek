// HOLLOW CREEK: collision guard. Nothing that walks may end a frame inside a wall, shelf, counter, cooler or prop.
// Every frame (after the player, and again after the actors + p2 monsters have moved) each body is re-simulated from where it stood last frame to where it
// ended up, in sub-steps smaller than its radius, sliding along the static AABBs. Jumps over GUARD_TELEPORT metres count as teleports: those are only pushed
// out of geometry (and onto the nearest free nav cell if that fails). Covers the player, NPCs, every monster type, chasers, crowd/trailer spawns and cine scripts.
const R_DEFAULT = 0.26, GUARD_TELEPORT = 2.5;

export function createCollisionGuard(eng){
  const G = { phys:null, nav:null, fixes:0, tele:0, lastFix:null, on:true };
  const phys = () => G.phys || (G.phys = eng.phys), nav = () => G.nav || (G.nav = eng.nav);
  const radiusOf = (a) => (a.body && a.body.r) || R_DEFAULT;
  const free = (x, z, r, self, bodies) => phys().free(x, z, r * 0.9, self || null, !!bodies);
  // closest free point to (x,z) for a circle of radius r: the circle itself first, then the nav grid, then a spiral
  // withBodies: also keep clear of parked cars and other walkers (spawn placement); self: the body to ignore
  G.snap = (x, z, r = R_DEFAULT, self = null, withBodies = false) => {
    if(!phys()) return [x, z];
    if(free(x, z, r, self, withBodies)) return [x, z];
    const [rx, rz] = phys().resolve(x, z, r, self, { dynamic:false }); if(free(rx, rz, r, self, withBodies)) return [rx, rz];
    for(let rad = 0.25; rad < 10; rad += 0.25) for(let a = 0; a < 6.283; a += 0.35){ const sx = x + Math.cos(a) * rad, sz = z + Math.sin(a) * rad; if(free(sx, sz, r, self, withBodies)) return [sx, sz]; }
    const N = nav(); if(N){ const k = N.nearestFree(N.idx(x, z), 40); if(k >= 0){ const cx = N.cx(k), cz = N.cz(k); if(free(cx, cz, r)) return [cx, cz]; } }
    return [x, z];
  };
  G.isFree = (x, z, r = R_DEFAULT) => !phys() || free(x, z, r);
  // walk from (ax,az) toward (bx,bz) in small steps, sliding along statics; returns the final [x,z]
  const sweep = (ax, az, bx, bz, r) => {
    const P = phys(); const d = Math.hypot(bx - ax, bz - az); const n = Math.max(1, Math.ceil(d / (r * 0.45)));
    let x = ax, z = az;
    for(let i = 1; i <= n; i++){ const t = i / n; const tx = ax + (bx - ax) * t, tz = az + (bz - az) * t;
      const [rx, rz] = P.resolve(tx, tz, r, null, { dynamic:false });
      // a sub-step that still can't be made free (corner pinch) stays where we were
      if(P.free(rx, rz, r * 0.9, null, false)){ x = rx; z = rz; } else break; }
    return [x, z];
  };
  const fix = (pos, last, r, body, tag) => {
    const x = pos.x, z = pos.z;
    if(!isFinite(x) || !isFinite(z)){ if(last){ pos.x = last.x; pos.z = last.z; } return; }
    let nx = x, nz = z;
    if(!last || Math.hypot(x - last.x, z - last.z) > GUARD_TELEPORT){ if(last) G.tele++; if(!free(x, z, r)){ [nx, nz] = G.snap(x, z, r); } }
    else if(Math.hypot(x - last.x, z - last.z) > 1e-4 || !free(x, z, r)){ [nx, nz] = sweep(last.x, last.z, x, z, r); if(!free(nx, nz, r)) [nx, nz] = G.snap(nx, nz, r); }
    if(Math.hypot(nx - x, nz - z) > 0.002){ G.fixes++; G.lastFix = { tag, from:[+x.toFixed(2), +z.toFixed(2)], to:[+nx.toFixed(2), +nz.toFixed(2)] }; pos.x = nx; pos.z = nz; if(body){ body.x = nx; body.z = nz; } }
    if(last){ last.x = pos.x; last.z = pos.z; } return true;
  };
  const lastOf = new WeakMap();
  G.player = () => { if(!G.on || !phys() || !eng.player) return; const P = eng.player; let l = lastOf.get(P);
    if(!l){ l = { x:P.pos.x, z:P.pos.z }; lastOf.set(P, l); fix(P.pos, null, P.radius || 0.26, P.body, 'player'); l.x = P.pos.x; l.z = P.pos.z; }
    else fix(P.pos, l, P.radius || 0.26, P.body, 'player');
    if(P.cam){ P.cam.position.x = P.pos.x; P.cam.position.z = P.pos.z; } };
  G.actors = () => { if(!G.on || !phys()) return;
    for(const a of eng.actors.list){ if(a.noClip || !a.root) continue; const p = a.root.position; let l = lastOf.get(a);
      if(!l){ lastOf.set(a, { x:p.x, z:p.z }); fix(p, null, radiusOf(a), a.body, a.cust ? a.cust.id : 'actor'); lastOf.get(a).x = p.x; lastOf.get(a).z = p.z; continue; }
      fix(p, l, radiusOf(a), a.body, a.cust ? a.cust.id : 'actor'); } };
  G.step = () => { G.player(); G.actors(); };
  return G;
}
