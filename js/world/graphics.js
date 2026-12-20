// WORLD GRAPHICS OVERHAUL (Dec 20): cinematic survival-horror pass over the built station.
// Runs once after World.build() and the static merge. Adds, without touching gameplay objects:
//  - moonlit Georgia night sky dome (stars, drifting clouds, moon + halo, horizon glow) that follows the camera
//  - procedural PMREM room environment if the night HDRI has not arrived (glass / chrome / wet asphalt speculars)
//  - procedural surface detail injected into the existing PBR materials (world-space, no new textures, no extra draws):
//      scuffed linoleum with grout + worn traffic paths, grimy painted walls, acoustic ceiling tiles with grid + stains,
//      cracked damp asphalt / concrete with puddle roughness contrast, pine-straw / dirt ground
//  - baseboard trim and wall conduit runs; warm practical glow at the counter / coffee side and cool glow at the coolers;
//    soft additive halos on canopy, pole sign, street lamp and storefront sign
//  - soft PCF shadows on med/high; cheap low-tier puddles so phones get the wet-lot reflections too
import * as THREE from 'three';

const NOISE = `
float hcH(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float hcN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hcH(i), hcH(i + vec2(1.0, 0.0)), f.x), mix(hcH(i + vec2(0.0, 1.0)), hcH(i + vec2(1.0, 1.0)), f.x), f.y); }
float hcF(vec2 p){ return 0.55 * hcN(p) + 0.3 * hcN(p * 2.13 + 7.1) + 0.15 * hcN(p * 4.7 + 3.3); }
`;

// kind: 1 floor linoleum, 2 painted wall / paneling, 3 ceiling tile, 4 asphalt / concrete lot, 5 ground / dirt
function detailMaterial(m, kind, strength = 1){
  if(!m || m.userData.hcDetail) return m;
  m.userData.hcDetail = kind;
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if(prev) prev.call(m, sh, r);
    sh.uniforms.uHcKind = { value: kind }; sh.uniforms.uHcK = { value: strength };
    sh.vertexShader = 'varying vec3 vHcW; varying vec3 vHcN;\n' + sh.vertexShader.replace('#include <worldpos_vertex>',
      '#include <worldpos_vertex>\n vec4 hcWP = vec4(transformed, 1.0);\n #ifdef USE_INSTANCING\n hcWP = instanceMatrix * hcWP;\n #endif\n vHcW = (modelMatrix * hcWP).xyz; vHcN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = 'varying vec3 vHcW; varying vec3 vHcN; uniform float uHcKind; uniform float uHcK;\n' + NOISE + sh.fragmentShader;
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      float hcRough = 0.0; float hcBump = 0.0;
      {
        vec3 an = abs(vHcN); vec2 wp = an.y > 0.5 ? vHcW.xz : (an.x > 0.5 ? vHcW.zy : vHcW.xy);
        float k = uHcKind;
        if(k < 1.5){          // linoleum: 0.305 m tiles, alternating cream / grey-green checker, dark grout, worn traffic path
          vec2 t = wp / 0.305; vec2 f = fract(t); vec2 id = floor(t);
          float chk = mod(id.x + id.y, 2.0);
          float grout = smoothstep(0.0, 0.035, f.x) * smoothstep(0.0, 0.035, f.y) * smoothstep(0.0, 0.035, 1.0 - f.x) * smoothstep(0.0, 0.035, 1.0 - f.y);
          float speck = hcN(wp * 38.0);
          vec3 tile = mix(vec3(1.06, 1.04, 0.98), vec3(0.70, 0.76, 0.72), chk) * (0.93 + 0.12 * speck);
          float wear = hcF(wp * 0.45);
          float scuff = smoothstep(0.62, 0.8, hcF(wp * 3.1 + 11.0));
          tile *= mix(1.0, 0.82, smoothstep(0.45, 0.75, wear));
          tile *= 1.0 - 0.16 * scuff;
          tile = mix(vec3(0.32, 0.31, 0.28), tile, grout);
          diffuseColor.rgb *= mix(vec3(1.0), tile, 0.55 * uHcK);
          hcRough = (1.0 - grout) * 0.25 + 0.12 * scuff - 0.18 * (1.0 - smoothstep(0.45, 0.75, wear));
          hcBump = grout * 0.6 + speck * 0.08;
        } else if(k < 2.5){   // painted wall: mottled paint, grime rising from the floor, drip stains, scuffs
          float m1 = hcF(wp * 1.3), m2 = hcN(wp * 9.0);
          float low = 1.0 - smoothstep(0.0, 1.1, vHcW.y);
          float drip = smoothstep(0.7, 0.95, hcN(vec2(wp.x * 6.0, wp.y * 0.35))) * (1.0 - smoothstep(1.4, 3.0, vHcW.y));
          float scuff = smoothstep(0.66, 0.85, hcF(wp * 4.0 + 5.0)) * (1.0 - smoothstep(0.2, 1.0, vHcW.y));
          float shade = 1.0 + (m1 - 0.5) * 0.14 + (m2 - 0.5) * 0.06;
          shade *= 1.0 - 0.22 * low * (0.5 + 0.5 * m1) - 0.14 * drip - 0.12 * scuff;
          diffuseColor.rgb *= mix(1.0, shade, uHcK);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.92, 0.9, 0.84), 0.5 * low * uHcK);
          hcRough = 0.05 * low + 0.04 * drip;
          hcBump = m2 * 0.25 + hcN(wp * 22.0) * 0.08;
        } else if(k < 3.5){   // acoustic ceiling: 0.61 m tiles, recessed grid, pinholes, water stains
          vec2 t = wp / 0.61; vec2 f = fract(t);
          float grid = smoothstep(0.0, 0.03, f.x) * smoothstep(0.0, 0.03, f.y) * smoothstep(0.0, 0.03, 1.0 - f.x) * smoothstep(0.0, 0.03, 1.0 - f.y);
          float pin = step(0.78, hcN(wp * 30.0));
          float stain = smoothstep(0.62, 0.8, hcF(wp * 0.7 + 2.0));
          float shade = mix(0.84, 1.0, grid) * (1.0 - 0.04 * pin);
          diffuseColor.rgb *= mix(1.0, shade, uHcK);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.05, 0.9, 0.62), stain * 0.55 * uHcK);
          hcBump = grid * 0.5 - pin * 0.2;
        } else if(k < 4.5){   // asphalt / concrete: aggregate grain, cracks, oil stains, damp patches
          float grain = hcN(wp * 9.0), broad = hcF(wp * 0.35);
          float crack = 1.0 - smoothstep(0.012, 0.03, abs(hcF(wp * 0.9 + 4.0) - 0.5));
          float oil = smoothstep(0.66, 0.82, hcF(wp * 0.8 + 9.0));
          float damp = smoothstep(0.5, 0.7, hcF(wp * 0.22 + 1.0));
          float shade = 0.93 + 0.10 * grain + (broad - 0.5) * 0.22;
          shade *= 1.0 - 0.28 * crack - 0.18 * oil;
          shade *= mix(1.0, 0.72, damp);
          diffuseColor.rgb *= mix(1.0, shade, uHcK);
          hcRough = 0.25 * crack + 0.1 * grain - 0.42 * damp - 0.15 * oil;
          hcBump = grain * 0.12 - crack * 0.4;
        } else {              // ground / dirt / pine straw
          float g1 = hcF(wp * 1.1), g2 = hcN(wp * 14.0);
          diffuseColor.rgb *= mix(1.0, 0.75 + 0.5 * g1 + 0.15 * g2, uHcK);
          diffuseColor.rgb *= vec3(0.95, 1.0, 0.9);
          hcBump = g2 * 0.3;
        }
      }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + hcRough * uHcK, 0.04, 1.0);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        float hgt = hcBump * 0.006 * uHcK;
        vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
        vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
        float det = dot(sx, r1);
        normal = normalize(abs(det) * normal - sign(det) * (dFdx(hgt) * r1 + dFdy(hgt) * r2));
      }`);
  };
  const pk = m.customProgramCacheKey;
  m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|hcDetail' + kind;
  m.needsUpdate = true;
  return m;
}

function classify(world){
  const M = world.mats || {};
  const set = (m, k, s) => { if(m && m.isMeshStandardMaterial) detailMaterial(m, k, s); };
  set(M.floorM, 1, 1); set(M.panel, 2, 1); set(M.plaster, 2, 1); set(M.plasterGrey, 2, 0.9); set(M.ceilM, 3, 1);
  set(M.exterior, 2, 0.8);
  (world.wetMats || []).forEach(m => set(m, 4, 1));
  world.scene.traverse(n => {
    if(!n.isMesh || Array.isArray(n.material)) return; const m = n.material;
    if(!m || !m.isMeshStandardMaterial || m.userData.hcDetail) return;
    if(!m.map && m.color && n.geometry && n.geometry.type === 'PlaneGeometry' && Math.abs(n.rotation.x + Math.PI / 2) < 0.01){
      const c = m.color; if(c.r < 0.02 && c.g < 0.02 && c.b < 0.02) set(m, 5, 1);
    }
  });
}

function skyDome(world){
  const geo = new THREE.SphereGeometry(420, 32, 18);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 wp = modelMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: `varying vec3 vD; uniform float uTime; ${NOISE}
      void main(){
        vec3 d = normalize(vD); float h = d.y;
        vec3 zen = vec3(0.003, 0.005, 0.012), hor = vec3(0.022, 0.028, 0.044), low = vec3(0.034, 0.03, 0.026);
        vec3 col = mix(hor, zen, smoothstep(0.0, 0.55, h));
        col = mix(low, col, smoothstep(-0.08, 0.12, h));
        vec2 sp = vec2(atan(d.z, d.x) * 1.6, h * 3.2) * 38.0; vec2 cell = floor(sp); float r = hcH(cell);
        vec2 fp = fract(sp) - 0.5 - (vec2(hcH(cell + 3.1), hcH(cell + 7.7)) - 0.5) * 0.6;
        float star = step(0.982, r) * smoothstep(0.22, 0.0, length(fp)) * (0.6 + 0.4 * sin(uTime * 1.7 + r * 60.0));
        col += star * smoothstep(0.02, 0.3, h) * vec3(0.85, 0.9, 1.0) * 0.9;
        vec3 md = normalize(vec3(-0.45, 0.42, -0.78)); float mc = dot(d, md);
        float disc = smoothstep(0.9986, 0.9992, mc); float halo = pow(max(mc, 0.0), 180.0) * 0.35 + pow(max(mc, 0.0), 24.0) * 0.06;
        float mottle = 0.85 + 0.15 * hcN(d.xy * 90.0 + d.z * 40.0);
        col += disc * vec3(0.95, 0.96, 0.92) * mottle * 1.6 + halo * vec3(0.55, 0.62, 0.78);
        vec2 cp = d.xz / max(h + 0.25, 0.08);
        float cl = hcF(cp * 0.9 + vec2(uTime * 0.004, uTime * 0.002));
        float cloud = smoothstep(0.48, 0.72, cl) * smoothstep(-0.02, 0.18, h);
        vec3 cloudCol = mix(vec3(0.016, 0.02, 0.03), vec3(0.07, 0.08, 0.11), pow(max(mc, 0.0), 6.0));
        col = mix(col, cloudCol, cloud * 0.8);
        col += vec3(0.16, 0.10, 0.05) * pow(1.0 - clamp(abs(h) * 5.0, 0.0, 1.0), 2.0) * 0.35;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const dome = new THREE.Mesh(geo, mat); dome.name = 'hc-sky-dome'; dome.frustumCulled = false; dome.renderOrder = -10;
  dome.onBeforeRender = (r, s, cam) => { dome.position.copy(cam.position); mat.uniforms.uTime.value = world.time || 0; };
  world.scene.add(dome); world.skyDome = dome;
}

function proceduralEnv(world, renderer){
  if(!renderer || world.scene.environment) return;
  try{
    const sc = new THREE.Scene();
    sc.add(new THREE.Mesh(new THREE.BoxGeometry(20, 6, 20), new THREE.MeshBasicMaterial({ color: 0x2a2f33, side: THREE.BackSide })));
    const panel = (c, w, h, p, rot) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c })); m.position.set(...p); m.rotation.set(...rot); sc.add(m); };
    for(let x = -8; x <= 8; x += 4) panel(new THREE.Color(3.2, 3.3, 3.0), 1.3, 0.35, [x, 2.95, 0], [Math.PI / 2, 0, 0]);
    panel(new THREE.Color(2.4, 1.6, 0.8), 6, 1.2, [0, 1.5, -9.9], [0, 0, 0]);
    panel(new THREE.Color(0.25, 0.35, 0.6), 20, 3, [0, 1.5, 9.9], [0, Math.PI, 0]);
    const pm = new THREE.PMREMGenerator(renderer); const rt = pm.fromScene(sc, 0.04);
    world.scene.environment = rt.texture; world.scene.environmentIntensity = 0.6; world._procEnv = rt; pm.dispose();
  }catch(e){ console.warn('procEnv', e && e.message); }
}

function glowTexture(){
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
function halo(S, tex, col, size, x, y, z, op = 0.35){
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  s.position.set(x, y, z); s.scale.setScalar(size); s.name = 'hc-halo'; S.add(s); return s;
}
function trim(world){
  const S = world.scene, H = world.H || 3.1;
  const baseM = new THREE.MeshStandardMaterial({ color: 0x1d1a17, roughness: 0.55, metalness: 0.05 });
  const condM = new THREE.MeshStandardMaterial({ color: 0x6e6a62, roughness: 0.45, metalness: 0.6 });
  const geos = [], mats = [];
  const add = (w, h, d, x, y, z, m) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); geos.push(g); mats.push(m); };
  const runs = [
    { ax: 'x', a: -9.4, b: 10.4, at: 2.86, n: -1 },
    { ax: 'z', a: -6.4, b: 2.9, at: -9.36, n: 1 },
    { ax: 'z', a: -6.4, b: 2.9, at: 10.36, n: -1 },
    { ax: 'x', a: -9.4, b: 10.4, at: -6.36, n: 1 }
  ];
  const gaps = { 0: [[3.95, 5.25]], 3: [[-4.65, -3.55], [-0.85, 0.25], [4.95, 5.95], [8.15, 9.15]] };
  runs.forEach((r, i) => {
    const segs = []; let a = r.a; (gaps[i] || []).forEach(([g0, g1]) => { if(g0 > a) segs.push([a, g0]); a = g1; }); if(r.b > a) segs.push([a, r.b]);
    segs.forEach(([s0, s1]) => { const L = s1 - s0, c = (s0 + s1) / 2, off = r.at + r.n * 0.012;
      if(r.ax === 'x'){ add(L, 0.11, 0.025, c, 0.055, off, baseM); add(L, 0.035, 0.03, c, 1.205, off, baseM); }
      else { add(0.025, 0.11, L, off, 0.055, c, baseM); add(0.03, 0.035, L, off, 1.205, c, baseM); } });
    const off2 = r.at + r.n * 0.02, L = r.b - r.a, c = (r.a + r.b) / 2;
    if(r.ax === 'x') add(L, 0.028, 0.028, c, H - 0.28, off2, condM); else add(0.028, 0.028, L, off2, H - 0.28, c, condM);
  });
  [baseM, condM].forEach(m => {
    const gs = geos.filter((_, i) => mats[i] === m); if(!gs.length) return;
    const pos = [], nor = [], uv = [];
    gs.forEach(g => { const ng = g.toNonIndexed(); pos.push(...ng.attributes.position.array); nor.push(...ng.attributes.normal.array); uv.push(...ng.attributes.uv.array); });
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const mesh = new THREE.Mesh(bg, m); mesh.name = 'hc-trim'; mesh.receiveShadow = true; S.add(mesh);
  });
}

function practicals(world){
  const S = world.scene, Q = world.Q || {}, low = !!Q.minLights;
  const tex = glowTexture();
  const warm = new THREE.PointLight(0xffb469, low ? 2.2 : 3.0, 4.2, 1.8); warm.position.set(-3.3, 1.55, -0.9); warm.name = 'hc-warm'; S.add(warm);
  const coolA = new THREE.PointLight(0xbfe6ff, low ? 2.0 : 2.8, 4.5, 1.7); coolA.position.set(8.9, 1.4, -2.2); S.add(coolA);
  if(!low){ const coolB = new THREE.PointLight(0xcfeeff, 2.0, 3.6, 1.7); coolB.position.set(-4.6, 1.3, -5.2); S.add(coolB);
    const coolC = new THREE.PointLight(0xcfeeff, 1.6, 3.2, 1.7); coolC.position.set(-7.8, 1.3, -5.2); S.add(coolC); }
  [[0, 4.25, 12], [-7, 4.25, 12], [7, 4.25, 12]].forEach(([x, y, z]) => halo(S, tex, 0xf4f6e8, 2.4, x, y, z, 0.28));
  if(world.neonLight){ const p = world.neonLight.position; halo(S, tex, 0xe8a33d, 7, p.x, p.y + 0.4, p.z, 0.22); }
  halo(S, tex, 0xffd9a0, 4.5, -9, 4.6, 21.6, 0.32);
  halo(S, tex, 0xff6a4a, 5.0, 0.5, 3.4, 3.7, 0.12);
  if(!Q.puddles){
    const pm = new THREE.MeshStandardMaterial({ color: 0x0b0e11, roughness: 0.03, metalness: 0.25, transparent: true, opacity: 0.8, envMapIntensity: 1.4 });
    [[-3, 6.5, 3], [4, 18, 4], [-9, 15, 3.5], [1, 9, 2]].forEach(([x, z, s]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(s * 0.5, 18).rotateX(-Math.PI / 2), pm); m.scale.z = 0.7; m.position.set(x, 0.006, z); m.name = 'hc-puddle'; S.add(m); });
  }
}

export function upgradeWorldGraphics(world, renderer){
  if(!world || !world.scene || world._gfxUpgraded) return; world._gfxUpgraded = true;
  const Q = world.Q || {};
  try{ classify(world); }catch(e){ console.warn('gfx surfaces', e && e.message); }
  try{ skyDome(world); }catch(e){ console.warn('gfx sky', e && e.message); }
  try{ proceduralEnv(world, renderer); }catch(e){ console.warn('gfx env', e && e.message); }
  try{ trim(world); }catch(e){ console.warn('gfx trim', e && e.message); }
  try{ practicals(world); }catch(e){ console.warn('gfx practicals', e && e.message); }
  try{
    if(renderer && !Q.minLights){ renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.needsUpdate = true; }
    world.scene.traverse(n => { if(n.isMesh && n.material && !Array.isArray(n.material) && n.material.isMeshStandardMaterial && n.material.roughness < 0.35) n.material.envMapIntensity = Math.max(n.material.envMapIntensity || 1, 1.25); });
  }catch(e){ console.warn('gfx shadows', e && e.message); }
}
