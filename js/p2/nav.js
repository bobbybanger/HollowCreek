/** Nav graph and A* over art/spots.json. Patrol loop is always connected. */
import { spotsData, flattenSpots, dist, resolveSpot } from "./data.js";

const LINK = 7.5; // metres: connect nearby named points

export function buildNavGrid(spots = spotsData) {
  const SP = spots.SPOT || spots;
  const nodes = flattenSpots(SP).map((p, i) => ({ ...p, i }));
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const edges = new Map(); // i -> [{j, cost}]
  const add = (a, b) => {
    if (!a || !b || a.i === b.i) return;
    const c = dist(a, b);
    if (!edges.has(a.i)) edges.set(a.i, []);
    if (!edges.has(b.i)) edges.set(b.i, []);
    if (!edges.get(a.i).some((e) => e.j === b.i)) edges.get(a.i).push({ j: b.i, cost: c });
    if (!edges.get(b.i).some((e) => e.j === a.i)) edges.get(b.i).push({ j: a.i, cost: c });
  };
  // patrol loop
  const patrol = SP.patrol || [];
  for (let i = 0; i < patrol.length - 1; i++) add(byId[`patrol[${i}]`], byId[`patrol[${i + 1}]`]);
  // doorway chains
  const chains = [
    ["doorOut", "door", "doorIn"],
    ["stockDoor", "stockRack", "rearExit", "receiving", "dumpster"],
    ["restroomDoor", "hallDoor", "mop", "breaker", "office"],
    ["clerk", "register", "lightSwitch", "hatch", "coffee", "customer", "trashCan"],
    ["iceChest", "mapRack", "doorIn"],
    ["carPark", "carDoor", "island[1]"],
    ["booth", "parkingWest[0]"]
  ];
  for (const chain of chains) {
    for (let i = 0; i < chain.length - 1; i++) add(byId[chain[i]], byId[chain[i + 1]]);
  }
  // k-nearest / radius links so isolated lot points connect
  for (const a of nodes) {
    const near = nodes.filter((b) => b.i !== a.i).map((b) => ({ b, c: dist(a, b) })).sort((x, y) => x.c - y.c);
    for (const { b, c } of near) {
      if (c <= LINK) add(a, b);
      const deg = (edges.get(a.i) || []).length;
      if (deg >= 3 && c > 4) break;
      if (deg < 2) add(a, b); // guarantee degree >= 2 where possible
    }
  }
  return { nodes, byId, edges, spots };
}

export function nearestNode(grid, pos) {
  let best = null, bestD = Infinity;
  for (const n of grid.nodes) {
    const d = dist(n, pos);
    if (d < bestD) { bestD = d; best = n; }
  }
  return best;
}

export function astar(grid, fromPos, toPos) {
  const start = nearestNode(grid, fromPos);
  const goal = nearestNode(grid, toPos);
  if (!start || !goal) return { path: [], cost: Infinity, ok: false };
  return astarRun(grid, start, goal);
}

function astarRun(grid, start, goal) {
  const open = [{ i: start.i, g: 0, f: dist(start, goal) }];
  const came = new Map();
  const gScore = new Map([[start.i, 0]]);
  const inOpen = new Set([start.i]);
  while (open.length) {
    open.sort((a, b) => a.f - b.f);
    const cur = open.shift();
    inOpen.delete(cur.i);
    if (cur.i === goal.i) {
      const path = [];
      let i = goal.i;
      while (i !== undefined && i !== null) {
        const n = grid.nodes[i];
        path.push({ x: n.x, z: n.z, id: n.id });
        i = came.get(i);
      }
      path.reverse();
      return { path, cost: gScore.get(goal.i), ok: true };
    }
    for (const e of grid.edges.get(cur.i) || []) {
      const tentative = (gScore.get(cur.i) ?? Infinity) + e.cost;
      if (tentative < (gScore.get(e.j) ?? Infinity)) {
        came.set(e.j, cur.i);
        gScore.set(e.j, tentative);
        const n = grid.nodes[e.j];
        if (!inOpen.has(e.j)) {
          open.push({ i: e.j, g: tentative, f: tentative + dist(n, goal) });
          inOpen.add(e.j);
        }
      }
    }
  }
  return { path: [], cost: Infinity, ok: false };
}

export function pathLength(path) {
  let n = 0;
  for (let i = 1; i < path.length; i++) n += dist(path[i - 1], path[i]);
  return n;
}
