// CHARACTER REALISM POLISH (Dec 20, 2026): high-craft procedural fabric shading for the chars2k clothing meshes.
// The chars2k top / bottom / shoes primitives ship with NO UVs, so every fabric is evaluated in the mesh's bind-pose
// object space (triplanar weights from the object normal). Patterns therefore stick to the cloth through skinning.
// One shared shader program per fabric family (customProgramCacheKey); per-character look = a few uniforms.
// No textures are allocated: zero texture memory, phone friendly.
import * as THREE from 'three';

// fabric families
export const FAB = { DENIM: 0, FLANNEL: 1, KNIT: 2, COTTON: 3, LEATHER: 4, CORD: 5, DRESS: 6, CANVAS: 7, FLEECE: 8, SHIRT: 9, SUIT: 10, JERSEY: 11, SUEDE: 12, LINEN: 13 };
export const FAB_NAME = Object.keys(FAB);

const VERT_HEAD = `varying vec3 vFabPos; varying vec3 vFabObjN;\n`;
const VERT_BODY = `#include <begin_vertex>\n vFabPos = position; vFabObjN = objectNormal;\n`;

const FRAG_HEAD = `
varying vec3 vFabPos; varying vec3 vFabObjN;
uniform float uFabKind; uniform float uFabSeed; uniform vec3 uFabB; uniform vec3 uFabC; uniform float uFabPat; uniform float uFabWear;
float fbH;
uniform float uFabRough; uniform float uFabBump; uniform float uFabSheen; uniform float uFabScale;
float fbHash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32 + uFabSeed); return fract(p.x * p.y); }
float fbNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(fbHash(i), fbHash(i + vec2(1.0, 0.0)), f.x), mix(fbHash(i + vec2(0.0, 1.0)), fbHash(i + vec2(1.0, 1.0)), f.x), f.y); }
// returns: rgb = albedo multiplier, a = height (0..1). q in metres.
vec4 fabric(vec2 q, float k){
  float aa = max(fwidth(q.x), fwidth(q.y));           // pixel footprint in metres
  float fine = 1.0 - smoothstep(0.0005, 0.0018, aa);   // thread detail fades before it can alias into waves
  float mid = 1.0 - smoothstep(0.0025, 0.009, aa);
  vec3 col = vec3(1.0); float h = 0.5;
  float n1 = fbNoise(q * 140.0), n2 = fbNoise(q * 37.0 + 7.1);
  if(k < 0.5){ // DENIM: 3/1 twill, indigo warp + white weft, slight fading
    vec2 t = q * 520.0; float d = fract((t.x + t.y) * 0.5); float tw = smoothstep(0.0, 0.25, d) * (1.0 - smoothstep(0.55, 0.85, d));
    float warp = 0.5 + 0.5 * sin(t.x * 6.2831), weft = 0.5 + 0.5 * sin(t.y * 6.2831);
    h = 0.46 + 0.14 * mix(warp, weft, tw) * fine + 0.04 * n1 * fine;
    float fade = 0.86 + 0.14 * fbNoise(q * 9.0) + 0.08 * uFabWear * fbNoise(q * 22.0 + 3.0);
    col = mix(vec3(0.96, 0.97, 1.0), vec3(1.03, 1.03, 1.02), tw * 0.35 * fine + 0.2) * (0.93 + 0.07 * fade);
  } else if(k < 1.5){ // FLANNEL plaid: brushed, soft bands
    float px = q.x * uFabScale, py = q.y * uFabScale;
    float bx = smoothstep(0.08, 0.16, fract(px)) * (1.0 - smoothstep(0.42, 0.5, fract(px)));
    float by = smoothstep(0.08, 0.16, fract(py)) * (1.0 - smoothstep(0.42, 0.5, fract(py)));
    float lx = 1.0 - smoothstep(0.0, 0.035, abs(fract(px + 0.27) - 0.5) - 0.0) ; lx = step(abs(fract(px + 0.3) - 0.5), 0.018) ;
    float ly = step(abs(fract(py + 0.3) - 0.5), 0.018);
    vec3 c = vec3(1.0); c = mix(c, uFabB, 0.62 * max(bx, by)); c = mix(c, uFabB * 0.7, 0.35 * bx * by);
    c = mix(c, uFabC, 0.75 * max(lx, ly) * mid);
    float brush = fbNoise(q * vec2(60.0, 260.0));
    col = c * (0.94 + 0.1 * brush * fine);
    h = 0.45 + 0.25 * (0.5 + 0.5 * sin(q.x * 2600.0)) * fine * 0.6 + 0.2 * brush * fine;
  } else if(k < 2.5){ // KNIT: cable / ribbed sweater
    float rib = 0.5 + 0.5 * sin(q.x * 330.0);
    float cableCell = fract(q.x * 22.0); float cross_ = sin(q.y * 90.0 + floor(q.x * 22.0) * 1.57);
    float cable = smoothstep(0.25, 0.5, cableCell) * (1.0 - smoothstep(0.5, 0.75, cableCell));
    float twist = 0.5 + 0.5 * sin((q.y * 110.0) + cableCell * 12.0 + cross_ * 1.5);
    float st = 0.5 + 0.5 * sin(q.y * 520.0 + sin(q.x * 330.0) * 1.2);
    h = 0.4 + 0.18 * rib * fine + 0.16 * cable * twist * mid + 0.05 * st * fine;
    col = vec3(0.92 + 0.11 * h);
  } else if(k < 3.5 || (k > 12.5 && k < 13.5)){ // COTTON / LINEN: fine plain weave with slubs
    float wx = 0.5 + 0.5 * sin(q.x * 1900.0), wy = 0.5 + 0.5 * sin(q.y * 1900.0);
    float weave = mod(floor(q.x * 300.0) + floor(q.y * 300.0), 2.0);
    float slub = fbNoise(q * vec2(30.0, 180.0)) * (k > 12.5 ? 1.6 : 0.7);
    h = 0.45 + (0.2 * mix(wx, wy, weave) + 0.15 * slub) * fine;
    col = vec3(0.95 + 0.08 * h + 0.03 * n2);
    if(uFabPat > 0.5 && uFabPat < 1.5){ float s = step(0.5, mod(floor(q.x * uFabScale) + floor(q.y * uFabScale), 2.0)); col *= mix(vec3(1.0), uFabB, 0.55 * s); } // gingham
  } else if(k < 4.5 || (k > 11.5 && k < 12.5)){ // LEATHER / SUEDE
    float g1 = fbNoise(q * 160.0), g2 = fbNoise(q * 55.0 + 2.3), g3 = fbNoise(q * 18.0);
    float crack = smoothstep(0.46, 0.5, abs(g2 - 0.5) + 0.45) ;
    h = 0.4 + 0.35 * g1 * fine + 0.2 * g2 * mid;
    if(k > 11.5){ float nap = fbNoise(q * 420.0); col = vec3(0.9 + 0.18 * nap * fine + 0.06 * g3); h = 0.5 + 0.3 * nap * fine; }
    else col = vec3(0.88 + 0.16 * g2 * mid + 0.08 * g3) * (0.96 + 0.06 * g1 * fine);
  } else if(k < 5.5){ // CORDUROY: wales
    float w = 0.5 + 0.5 * sin(q.x * 560.0); float pile = fbNoise(q * vec2(300.0, 90.0));
    h = 0.4 + 0.22 * smoothstep(0.1, 0.9, w) * fine + 0.06 * pile * fine;
    col = vec3(0.93 + 0.09 * w * fine + 0.03 * pile * fine);
  } else if(k < 6.5){ // SUNDAY DRESS: fine fabric, small floral / dot print, soft sheen
    vec2 g = q * uFabScale; vec2 cell = floor(g); vec2 f = fract(g) - 0.5; f.x += 0.25 * mod(cell.y, 2.0);
    float r = length(f); float petal = 0.0;
    for(int i = 0; i < 5; i++){ float an = float(i) * 1.2566; vec2 pc = vec2(cos(an), sin(an)) * 0.17; petal = max(petal, 1.0 - smoothstep(0.07, 0.11, length(f - pc))); }
    float centre = 1.0 - smoothstep(0.04, 0.06, r);
    vec3 c = vec3(1.0); c = mix(c, uFabB, petal * 0.85 * mid); c = mix(c, uFabC, centre * mid);
    if(uFabPat > 1.5){ float dot_ = 1.0 - smoothstep(0.08, 0.12, r); c = mix(vec3(1.0), uFabB, dot_ * 0.8 * mid); }
    float weave = 0.5 + 0.5 * sin(q.x * 2200.0) * sin(q.y * 2200.0);
    col = c * (0.96 + 0.06 * weave * fine);
    h = 0.5 + 0.15 * weave * fine;
  } else if(k < 7.5){ // CANVAS workwear: heavy duck weave
    float wx = 0.5 + 0.5 * sin(q.x * 900.0), wy = 0.5 + 0.5 * sin(q.y * 900.0);
    float weave = mod(floor(q.x * 150.0) + floor(q.y * 150.0), 2.0);
    h = 0.45 + 0.2 * mix(wx, wy, weave) * fine + 0.05 * n2;
    col = vec3(0.94 + 0.08 * h + 0.03 * fbNoise(q * 12.0));
  } else if(k < 8.5){ // FLEECE / hoodie: looped pile
    float loop_ = fbNoise(q * 230.0), loop2 = fbNoise(q * 95.0 + 4.0);
    h = 0.35 + 0.45 * loop_ * fine + 0.15 * loop2 * mid;
    col = vec3(0.88 + 0.18 * loop_ * fine + 0.05 * loop2);
  } else if(k < 9.5){ // SHIRT: poplin with fine stripes or checks optional
    float wx = 0.5 + 0.5 * sin(q.x * 2400.0), wy = 0.5 + 0.5 * sin(q.y * 1700.0);
    h = 0.45 + 0.2 * (wx + wy) * 0.5 * fine;
    col = vec3(0.96 + 0.06 * h);
    if(uFabPat > 0.5 && uFabPat < 1.5){ float s = smoothstep(0.35, 0.45, fract(q.x * uFabScale)) * (1.0 - smoothstep(0.55, 0.65, fract(q.x * uFabScale))); col = mix(col, uFabB, 0.7 * s * mid); }
    else if(uFabPat > 1.5){ float sx = step(0.92, fract(q.x * uFabScale)), sy = step(0.92, fract(q.y * uFabScale)); col = mix(col, uFabB, 0.6 * max(sx, sy) * mid); }
  } else if(k < 10.5){ // SUIT wool: twill suiting, faint pinstripe
    vec2 t = q * 700.0; float d = fract((t.x + t.y) * 0.5);
    h = 0.4 + 0.3 * d * fine + 0.15 * n1 * fine;
    col = vec3(0.92 + 0.12 * d * fine + 0.04 * n2);
    if(uFabPat > 0.5){ float s = step(0.94, fract(q.x * uFabScale)); col = mix(col, uFabB, 0.45 * s * mid); }
  } else { // JERSEY / tracksuit: fine knit
    float v = 0.5 + 0.5 * sin(q.x * 700.0 + 0.6 * sin(q.y * 350.0));
    float row = 0.5 + 0.5 * sin(q.y * 380.0);
    h = 0.45 + 0.16 * v * fine + 0.05 * row * fine;
    col = vec3(0.975 + 0.035 * v * fine);
    if(uFabPat > 0.5){ float s = step(abs(q.x) , 0.018) ; col = mix(col, uFabC, 0.0); }
  }
  return vec4(col, h);
}
`;

const FRAG_COLOR = `#include <color_fragment>
{
  // triplanar weights from the object-space normal
  vec3 bw = abs(normalize(vFabObjN)); bw = pow(bw, vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
  float k = uFabKind;
  vec4 fx = fabric(vFabPos.zy, k), fy = fabric(vFabPos.xz, k), fz = fabric(vFabPos.xy, k);
  vec4 fb = fx * bw.x + fy * bw.y + fz * bw.z;
  diffuseColor.rgb *= fb.rgb;
  // large-scale wear / dye variation
  diffuseColor.rgb *= 0.96 + 0.08 * fbNoise(vFabPos.xy * 5.0 + vFabPos.z * 3.0);
  fbH = fb.a;
}
`;

const FRAG_ROUGH = `#include <roughnessmap_fragment>
{
  float hgt = fbH; float k = uFabKind;
  roughnessFactor = clamp(uFabRough + (0.5 - hgt) * 0.10, 0.25, 1.0);
}
`;

const FRAG_NORMAL = `#include <normal_fragment_maps>
{
  float hgt = fbH;
  vec3 sp = -vViewPosition;
  vec3 sx = dFdx(sp), sy = dFdy(sp);
  float hx = dFdx(hgt), hy = dFdy(hgt);
  vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
  float det = dot(sx, r1);
  vec3 grad = sign(det) * (hx * r1 + hy * r2);
  normal = normalize(abs(det) * normal - grad * uFabBump);
}
`;

// Soft cloth sheen at grazing angles (kept cheap: one pow)
const FRAG_SHEEN = `#include <opaque_fragment>
`;

export function applyFabric(mat, look){
  if(!mat || !mat.isMeshStandardMaterial) return mat;
  const u = {
    uFabKind: { value: look.kind }, uFabSeed: { value: look.seed || 0 },
    uFabB: { value: new THREE.Color(look.b == null ? 0x222222 : look.b) }, uFabC: { value: new THREE.Color(look.c == null ? 0xdddddd : look.c) },
    uFabPat: { value: look.pat || 0 }, uFabWear: { value: look.wear || 0 },
    uFabRough: { value: look.rough == null ? 0.85 : look.rough }, uFabBump: { value: look.bump == null ? 0.012 : look.bump },
    uFabSheen: { value: look.sheen || 0 }, uFabScale: { value: look.scale || 12 }
  };
  mat.userData.fab = u;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if(prev && prev !== mat.onBeforeCompile) prev.call(mat, sh, r);
    Object.assign(sh.uniforms, u);
    sh.vertexShader = VERT_HEAD + sh.vertexShader.replace('#include <begin_vertex>', VERT_BODY);
    sh.fragmentShader = FRAG_HEAD + sh.fragmentShader
      .replace('#include <color_fragment>', FRAG_COLOR)
      .replace('#include <roughnessmap_fragment>', FRAG_ROUGH)
      .replace('#include <normal_fragment_maps>', FRAG_NORMAL);
  };
  mat.customProgramCacheKey = () => 'fab' + look.kind;
  mat.needsUpdate = true;
  return mat;
}

// roughness / bump defaults per family
export const FAB_PROPS = {
  [FAB.DENIM]: { rough: 0.9, bump: 0.012 }, [FAB.FLANNEL]: { rough: 0.97, bump: 0.014 }, [FAB.KNIT]: { rough: 0.98, bump: 0.018 },
  [FAB.COTTON]: { rough: 0.9, bump: 0.01 }, [FAB.LEATHER]: { rough: 0.48, bump: 0.018 }, [FAB.CORD]: { rough: 0.95, bump: 0.014 },
  [FAB.DRESS]: { rough: 0.72, bump: 0.008 }, [FAB.CANVAS]: { rough: 0.93, bump: 0.024 }, [FAB.FLEECE]: { rough: 1.0, bump: 0.03 },
  [FAB.SHIRT]: { rough: 0.82, bump: 0.008 }, [FAB.SUIT]: { rough: 0.78, bump: 0.012 }, [FAB.JERSEY]: { rough: 0.86, bump: 0.014 },
  [FAB.SUEDE]: { rough: 0.98, bump: 0.02 }, [FAB.LINEN]: { rough: 0.92, bump: 0.014 }
};
