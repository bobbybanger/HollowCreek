// Ridge house and ridge road. Procedural boxes, same helpers as the station.
// The house sits at x=120 so it never shares the station's collision hash.
// The road is a short strip south of the house (z 40..124). Travel between them is a fade.
import * as THREE from 'three';

const OX = 120;

function mesh(world, parent, w, h, d, mat, x, y, z, rotY){
  const m = world.box(parent, w, h, d, mat, x, y, z, rotY ? { ry: rotY } : {});
  m.castShadow = false; m.receiveShadow = true;
  return m;
}

function solid(world, parent, cols, w, h, d, mat, x, y, z){
  mesh(world, parent, w, h, d, mat, x, y, z);
  if (y - h / 2 < 1.55) cols.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
}

export function buildHouse(world){
  const g = new THREE.Group(); g.name = 'ridge-house'; g.userData.act2Keep = true;
  const cols = [];
  const wall = world.flat(0xc4b59a, 0.92);
  const wood = world.flat(0x6a4e34, 0.84);
  const floor = world.flat(0x5a5146, 0.95);
  const ceil = world.flat(0xd4cfc2, 0.9);
  const blue = new THREE.MeshStandardMaterial({ color: 0x8fd8cc, roughness: 0.62, emissive: 0x1c4a46, emissiveIntensity: 0.35 });
  const cloth = world.flat(0x6d3048, 0.9);
  const foil = new THREE.MeshStandardMaterial({ color: 0xd8dadc, roughness: 0.28, metalness: 0.72, emissive: 0x222428, emissiveIntensity: 0.25 });
  const paper = world.flat(0xefe6d2, 1);
  const dark = world.flat(0x241c16, 0.9);
  const grass = world.flat(0x3d4a32, 1);
  const X = (x) => OX + x;

  mesh(world, g, 16, 0.08, 24, grass, X(0), -0.04, 4);
  mesh(world, g, 7.2, 0.08, 9.2, floor, X(0), 0.02, -0.2);
  mesh(world, g, 6.6, 0.06, 2.8, floor, X(0), 0.04, 5.6);
  mesh(world, g, 6.8, 0.08, 6.4, ceil, X(0), 2.62, -0.2);
  mesh(world, g, 6.4, 0.08, 2.8, blue, X(0), 2.48, 5.6);

  const wallH = 2.55;
  // shell, with door gaps at the front (z=4.2) and the back (z=-4.6)
  solid(world, g, cols, 0.16, wallH, 8.6, wall, X(-3.28), 1.28, -0.2);
  solid(world, g, cols, 0.16, wallH, 8.6, wall, X(3.28), 1.28, -0.2);
  solid(world, g, cols, 2.5, wallH, 0.16, wall, X(-2.0), 1.28, 4.2);
  solid(world, g, cols, 2.5, wallH, 0.16, wall, X(2.0), 1.28, 4.2);
  solid(world, g, cols, 2.4, wallH, 0.16, wall, X(-2.05), 1.28, -4.6);
  solid(world, g, cols, 2.4, wallH, 0.16, wall, X(2.05), 1.28, -4.6);
  // lintels over the doors
  solid(world, g, cols, 1.5, 0.4, 0.16, wall, X(0), 2.35, 4.2);
  solid(world, g, cols, 1.4, 0.4, 0.16, wall, X(0), 2.35, -4.6);
  // partition between the bedroom and the front room, gap in the middle
  solid(world, g, cols, 2.4, wallH, 0.14, wall, X(-2.0), 1.28, -0.15);
  solid(world, g, cols, 2.4, wallH, 0.14, wall, X(2.0), 1.28, -0.15);

  // window, front room, east wall (a pale pane, not a hole)
  const glass = new THREE.MeshStandardMaterial({ color: 0xc5ddd8, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.45 });
  mesh(world, g, 0.04, 0.9, 1.3, glass, X(3.2), 1.45, 1.6);

  // table, plate, note
  solid(world, g, cols, 1.3, 0.08, 0.78, wood, X(0), 0.74, 1.05);
  solid(world, g, cols, 0.08, 0.7, 0.08, wood, X(-0.52), 0.36, 0.74);
  solid(world, g, cols, 0.08, 0.7, 0.08, wood, X(0.52), 0.36, 0.74);
  solid(world, g, cols, 0.08, 0.7, 0.08, wood, X(-0.52), 0.36, 1.36);
  solid(world, g, cols, 0.08, 0.7, 0.08, wood, X(0.52), 0.36, 1.36);
  const plate = mesh(world, g, 0.34, 0.05, 0.26, foil, X(-0.28), 0.82, 1.05);
  const noteTex = world.canvasTex(256, 160, (c, w, h) => {
    c.fillStyle = '#efe6d2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8a7048'; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = '#2a2418'; c.font = '22px Georgia, serif'; c.textAlign = 'center';
    c.fillText('Eat something.', w / 2, 70); c.fillText('— B.', w / 2, 104);
  });
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.18), new THREE.MeshStandardMaterial({ map: noteTex, roughness: 1 }));
  note.rotation.x = -Math.PI / 2; note.position.set(X(0.32), 0.8, 1.12); g.add(note);

  // bed, quilt, nightstand, clock
  solid(world, g, cols, 1.35, 0.28, 2.05, wood, X(-1.15), 0.28, -3.05);
  const quilt = mesh(world, g, 1.28, 0.1, 1.7, cloth, X(-1.15), 0.48, -2.95);
  solid(world, g, cols, 1.4, 0.55, 0.12, wood, X(-1.15), 0.55, -4.05);
  solid(world, g, cols, 0.42, 0.4, 0.38, wood, X(-0.15), 0.28, -2.35);
  const clockTex = world.canvasTex(256, 128, () => {});
  const clock = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.12), new THREE.MeshBasicMaterial({ map: clockTex, toneMapped: false }));
  clock.position.set(X(-0.15), 0.58, -2.12); g.add(clock);

  // broom by the front door, straws up (bristles at the top)
  const broom = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.15, 6), wood);
  handle.position.y = 0.58;
  const bristle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.1), world.flat(0xc6a15a, 0.95));
  bristle.position.y = 1.22;
  broom.add(handle, bristle);
  broom.position.set(X(1.35), 0, 4.75); g.add(broom);

  // shelf: record book and salt
  solid(world, g, cols, 0.4, 0.9, 0.28, wood, X(-2.85), 0.5, 1.35);
  const book = mesh(world, g, 0.22, 0.04, 0.16, world.flat(0x6a2030, 0.7), X(-2.85), 0.98, 1.32);
  const salt = mesh(world, g, 0.1, 0.12, 0.06, paper, X(-2.85), 0.62, 1.4);
  // porch radio
  const radio = mesh(world, g, 0.28, 0.16, 0.12, dark, X(2.15), 0.7, 5.7);
  mesh(world, g, 0.7, 0.5, 0.4, wood, X(2.15), 0.28, 5.7);

  // porch posts and a yard fence with a gate toward the road (+z)
  [[-2.7, 4.5], [2.7, 4.5], [-2.7, 6.7], [2.7, 6.7]].forEach(([x, z]) => solid(world, g, cols, 0.14, 2.4, 0.14, wood, X(x), 1.2, z));
  solid(world, g, cols, 0.12, 1.0, 8.2, dark, X(-7.2), 0.5, 11);
  solid(world, g, cols, 0.12, 1.0, 8.2, dark, X(7.2), 0.5, 11);
  solid(world, g, cols, 5.2, 1.0, 0.12, dark, X(-3.6), 0.5, 15.3);
  solid(world, g, cols, 5.2, 1.0, 0.12, dark, X(3.6), 0.5, 15.3);

  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffe2a4, emissiveIntensity: 0 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), bulbMat);
  bulb.position.set(X(0), 2.28, 5.6); g.add(bulb);
  const porch = new THREE.PointLight(0xffe2b0, 0, 9, 2);
  porch.position.set(X(0), 2.2, 5.6); g.add(porch);
  const indoor = new THREE.PointLight(0xffe6c4, 3.2, 8, 2);
  indoor.position.set(X(0), 2.3, 1.2); g.add(indoor);

  // salt line (hidden until laid) at the back door
  const saltLine = mesh(world, g, 1.3, 0.02, 0.08, paper, X(0), 0.05, -4.85);
  saltLine.visible = false;

  g.visible = false;
  world.scene.add(g);
  const spot = (x, y, z) => new THREE.Vector3(X(x), y, z);
  return {
    group: g, colliders: cols, plate, note, broom, book, salt, radio, quilt, clock, clockTex, bulbMat, porch, indoor, saltLine,
    spots: {
      spawn: spot(0, 0, 2.45),
      table: spot(0, 1.0, 1.05),
      note: spot(0.32, 0.9, 1.12),
      plate: spot(-0.28, 0.9, 1.05),
      bed: spot(-1.15, 0.7, -3.05),
      pillow: [X(-1.15), 1.15, -2.05],
      pillowLook: [X(-1.15), 0.55, -3.4],
      broom: spot(1.35, 0.9, 4.75),
      light: spot(1.35, 1.25, 3.95),
      book: spot(-2.85, 1.05, 1.32),
      salt: spot(-2.85, 0.7, 1.4),
      radio: spot(2.15, 0.85, 5.7),
      wait: spot(0.4, 0.8, 2.5),
      road: spot(0, 1.0, 14.4),
      back: spot(0, 1.0, -5.3)
    }
  };
}

export function paintClock(tex, text){
  const c = tex.image; const g = c.getContext('2d');
  g.fillStyle = '#1a140e'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#e7d7a4'; g.font = 'bold 72px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, c.width / 2, c.height / 2);
  tex.needsUpdate = true;
}

export function buildRoad(world){
  const g = new THREE.Group(); g.name = 'ridge-road'; g.userData.act2Keep = true;
  const cols = [];
  const dirt = world.flat(0x3a342c, 1);
  const asphalt = world.flat(0x2a2c30, 0.96);
  const grass = world.flat(0x1c2818, 1);
  const bark = world.flat(0x1a1612, 1);
  const OZ = 40;
  mesh(world, g, 18, 0.06, 92, grass, OX, -0.02, OZ + 42);
  mesh(world, g, 4.2, 0.05, 86, asphalt, OX, 0.02, OZ + 42);
  // ditch on the west side (toward the station, which fog and trees hide)
  mesh(world, g, 2.2, 0.04, 86, world.flat(0x141c12, 1), OX - 4.3, -0.06, OZ + 42);
  // fog walls: trees and a bank, not a walkable forest
  for (let i = 0; i < 14; i++){
    const z = OZ + 6 + i * 6;
    solid(world, g, cols, 1.1, 4.5 + (i % 3), 1.1, bark, OX - 7.2, 2, z);
    solid(world, g, cols, 1.0, 3.8 + (i % 2), 1.0, bark, OX + 6.4, 1.8, z + 2);
    solid(world, g, cols, 0.5, 2.2, 0.5, bark, OX - 5.6, 1.1, z + 3);
  }
  // banks so you stay on the strip
  solid(world, g, cols, 0.4, 1.2, 86, dirt, OX - 6.3, 0.5, OZ + 42);
  // east bank, with a gap at the turn-off down into town (z OZ+9..OZ+13.4)
  solid(world, g, cols, 0.4, 1.2, 10, dirt, OX + 5.2, 0.5, OZ + 4);
  solid(world, g, cols, 0.4, 1.2, 85 - 13.4, dirt, OX + 5.2, 0.5, OZ + 13.4 + (85 - 13.4) / 2);
  solid(world, g, cols, 0.3, 1.0, 4.4, dirt, OX + 7.4, 0.5, OZ + 11.2);
  mesh(world, g, 2.6, 0.04, 4.0, dirt, OX + 6.2, 0.0, OZ + 11.2);
  // signpost at the turn-off
  mesh(world, g, 0.1, 2.0, 0.1, bark, OX + 4.75, 1.0, OZ + 13.0);
  const townSign = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.3), new THREE.MeshStandardMaterial({ map: world.sign('MAIN ST  →', 384, 104, '#efe3c8', '#2b1e12', 'bold 52px Georgia'), roughness: 0.8 }));
  townSign.position.set(OX + 4.7, 1.75, OZ + 13.0); townSign.rotation.y = -Math.PI / 2; g.add(townSign);
  solid(world, g, cols, 14, 1.2, 0.4, dirt, OX, 0.5, OZ + 86);
  // a gate back toward the house, open in the middle
  solid(world, g, cols, 4, 1.1, 0.2, bark, OX - 3.2, 0.55, OZ + 2);
  solid(world, g, cols, 4, 1.1, 0.2, bark, OX + 3.2, 0.55, OZ + 2);

  world.scene.add(g); g.visible = false;
  return {
    group: g, colliders: cols, ditchX: OX - 3.35,
    spots: {
      spawn: new THREE.Vector3(OX, 0, OZ + 8),
      home: new THREE.Vector3(OX, 1, OZ + 4),
      lot: new THREE.Vector3(OX, 1, OZ + 78),
      town: new THREE.Vector3(OX + 4.8, 1.1, OZ + 11.2),
      fromTown: new THREE.Vector3(OX + 4.0, 0, OZ + 11.2)
    },
    townX: OX + 5.6, townZ0: OZ + 9, townZ1: OZ + 13.4,
    homeZ: OZ + 3.2,
    lotZ: OZ + 76
  };
}
