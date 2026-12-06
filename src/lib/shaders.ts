export const terrainVert = /* glsl */ `
uniform float uExag;
uniform float uLift;
uniform float uSel;
uniform sampler2D uId;
uniform sampler2D uHeight;
uniform sampler2D uSea;
varying vec2 vUv;
varying vec3 vPos;
void main(){
  vUv = uv;
  float h = texture2D(uHeight, uv).r * 1000.0;
  float seaV = texture2D(uSea, uv).r * 255.0;
  float hs = (seaV > 0.5 && h < 0.0) ? h * 0.05 : h;
  float idv = floor(texture2D(uId, uv).r * 255.0 + 0.5);
  float lift = (uSel > 0.5 && abs(idv - uSel) < 0.5) ? uLift : 0.0;
  vec3 p = vec3(position.x, hs * 1e-5 * uExag + lift, position.z);
  vPos = p;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

export const terrainFrag = /* glsl */ `
precision highp float;
uniform sampler2D uHeight;
uniform sampler2D uId;
uniform sampler2D uSea;
uniform sampler2D uLake;
uniform sampler2D uNight;
uniform sampler2D uPal;
uniform vec2 uTexel;
uniform float uExag;
uniform float uTime;
uniform float uSel;
uniform float uSelMix;
uniform float uHover;
uniform float uMode;
uniform float uLakes;
uniform float uGrat;
uniform vec3 uCam;
uniform vec3 uSun;
uniform float uSunI;
varying vec2 vUv;
varying vec3 vPos;

const float LON0 = 72.0;
const float LAT0 = 2.0;
const float LONS = 64.0;
const float LATS = 52.0;
const float AL_N = 0.57698598;
const float AL_L0 = 1.83259571;

float H(vec2 uv){ return texture2D(uHeight, uv).r * 1000.0; }

vec3 hypso(float h){
  if (h < 0.0) {
    // real below-sea-level land (Turpan / Aydingkol etc.)
    return mix(vec3(0.30, 0.36, 0.26), vec3(0.23, 0.25, 0.21), smoothstep(0.0, -180.0, h));
  }
  vec3 c = vec3(0.17, 0.40, 0.31);
  c = mix(c, vec3(0.33, 0.55, 0.33), smoothstep(0.0, 300.0, h));
  c = mix(c, vec3(0.62, 0.67, 0.38), smoothstep(300.0, 900.0, h));
  c = mix(c, vec3(0.80, 0.71, 0.46), smoothstep(900.0, 1700.0, h));
  c = mix(c, vec3(0.74, 0.54, 0.35), smoothstep(1700.0, 2900.0, h));
  c = mix(c, vec3(0.58, 0.40, 0.31), smoothstep(2900.0, 4100.0, h));
  c = mix(c, vec3(0.67, 0.58, 0.55), smoothstep(4100.0, 5300.0, h));
  c = mix(c, vec3(0.97, 0.98, 1.00), smoothstep(5300.0, 6700.0, h));
  return c;
}

/* obsidian: dark cartographic gold/teal/glacier relief */
vec3 obsidian(float h){
  h = max(h, 0.0);
  vec3 c;
  if (h < 250.0) c = vec3(0.06, 0.16, 0.25);
  else if (h < 900.0) { float t = (h - 250.0) / 650.0; c = vec3(0.06 + t * 0.06, 0.16 + t * 0.10, 0.25 + t * 0.06); }
  else if (h < 2200.0) { float t = (h - 900.0) / 1300.0; c = vec3(0.12 + t * 0.22, 0.26 + t * 0.08, 0.31 - t * 0.05); }
  else if (h < 4200.0) { float t = (h - 2200.0) / 2000.0; c = vec3(0.34 + t * 0.24, 0.34 + t * 0.14, 0.26 + t * 0.22); }
  else { float t = min(1.0, (h - 4200.0) / 2600.0); c = vec3(0.58 + t * 0.38, 0.48 + t * 0.46, 0.48 + t * 0.50); }
  return c;
}

/* satellite: true-color biome with NW aridity */
vec3 satellite(float h, float ar){
  h = max(h, 0.0);
  vec3 c;
  if (h < 400.0) c = vec3(0.11 + ar * 0.35, 0.36 - ar * 0.06, 0.18 - ar * 0.06);
  else if (h < 1600.0) {
    float t = (h - 400.0) / 1200.0;
    float r = (0.15 + t * 0.32) * (1.0 - ar * 0.4) + ar * 0.62;
    float g = (0.40 - t * 0.04) * (1.0 - ar * 0.3) + ar * 0.48;
    float b = 0.18 * (1.0 - ar * 0.3) + ar * 0.24;
    c = vec3(r, g, b);
  }
  else if (h < 3800.0) { float t = (h - 1600.0) / 2200.0; c = vec3(0.46 + t * 0.12, 0.38 - t * 0.04, 0.24 + t * 0.08); }
  else if (h < 5000.0) { float t = (h - 3800.0) / 1200.0; c = vec3(0.54 + t * 0.26, 0.42 + t * 0.34, 0.36 + t * 0.42); }
  else { float t = min(1.0, (h - 5000.0) / 2000.0); c = vec3(0.82 + t * 0.16, 0.84 + t * 0.14, 0.88 + t * 0.12); }
  return c;
}

/* qianli: Song-dynasty mineral blue-green & gold */
vec3 qianli(float h){
  h = max(h, 0.0);
  vec3 c;
  if (h < 350.0) c = vec3(0.09, 0.28, 0.26);
  else if (h < 1400.0) { float t = (h - 350.0) / 1050.0; c = vec3(0.11 + t * 0.08, 0.32 + t * 0.24, 0.28 + t * 0.12); }
  else if (h < 3400.0) { float t = (h - 1400.0) / 2000.0; c = vec3(0.16 - t * 0.02, 0.48 - t * 0.08, 0.45 + t * 0.28); }
  else { float t = min(1.0, (h - 3400.0) / 2800.0); c = vec3(0.62 + t * 0.32, 0.52 + t * 0.32, 0.24 + t * 0.22); }
  return c;
}

/* cyber: holographic digital twin */
vec3 cyber(float h){
  h = max(h, 0.0);
  vec3 c;
  if (h < 500.0) c = vec3(0.03, 0.14, 0.28);
  else if (h < 2200.0) { float t = (h - 500.0) / 1700.0; c = vec3(0.04 + t * 0.06, 0.18 + t * 0.32, 0.34 + t * 0.38); }
  else { float t = min(1.0, (h - 2200.0) / 4000.0); c = vec3(0.12 + t * 0.65, 0.52 + t * 0.42, 0.72 + t * 0.28); }
  return c;
}

float lineAA(float d, float w){ return 1.0 - smoothstep(0.0, w, d); }

void main(){
  vec2 uv = vUv;
  float h = H(uv);
  float lon = LON0 + uv.x * LONS;
  float lat = LAT0 + uv.y * LATS;
  float t = uTime;

  // --- surface normal from DEM
  float mx = 111320.0 * cos(radians(lat)) * LONS * uTexel.x;
  float my = 111320.0 * LATS * uTexel.y;
  float hl = H(uv - vec2(uTexel.x, 0.0));
  float hr = H(uv + vec2(uTexel.x, 0.0));
  float hd = H(uv - vec2(0.0, uTexel.y));
  float hu = H(uv + vec2(0.0, uTexel.y));
  float gE = (hr - hl) / (2.0 * mx);
  float gN = (hu - hd) / (2.0 * my);
  float th = AL_N * (radians(lon) - AL_L0);
  float ct = cos(th), st = sin(th);
  vec3 east = vec3(ct, 0.0, -st);
  vec3 north = vec3(-st, 0.0, -ct);
  vec3 N = normalize(vec3(0.0, 1.0, 0.0) - (east * gE + north * gN) * uExag * 1.15);
  vec3 L = normalize(uSun);
  vec3 V = normalize(uCam - vPos);
  float diff = clamp(dot(N, L), 0.0, 1.0);
  float shade = (0.30 + 0.14 * uSunI) + (0.50 + 0.34 * uSunI) * diff;
  vec3 sunTint = mix(vec3(1.0, 0.84, 0.66), vec3(1.0), smoothstep(0.12, 0.55, uSunI));

  // ridge / valley accent (two octaves: ~1 km and ~0.5 km windows)
  float avg = (H(uv + vec2(2.0 * uTexel.x, 0.0)) + H(uv - vec2(2.0 * uTexel.x, 0.0)) + H(uv + vec2(0.0, 2.0 * uTexel.y)) + H(uv - vec2(0.0, 2.0 * uTexel.y))) * 0.25;
  float curv = h - avg;
  float ridge = smoothstep(14.0, 170.0, curv) * smoothstep(500.0, 2600.0, h);
  float valley = smoothstep(-14.0, -160.0, curv);
  float curvF = h - (hl + hr + hd + hu) * 0.25;
  ridge = max(ridge, smoothstep(5.0, 80.0, curvF) * smoothstep(300.0, 1800.0, h) * 0.9);
  valley = max(valley, smoothstep(-5.0, -70.0, curvF) * 0.85);

  float idv = floor(texture2D(uId, uv).r * 255.0 + 0.5);
  bool inCn = idv > 0.5;
  vec3 pal = texture2D(uPal, vec2((idv + 0.5) / 64.0, 0.5)).rgb;
  float lake = texture2D(uLake, uv).r * uLakes;
  bool sea = texture2D(uSea, uv).r * 255.0 > 0.5;
  float mode = uMode;
  float aridity = clamp((lat - 34.0) * 0.06 + (106.0 - lon) * 0.035, 0.0, 1.0);

  vec3 col;
  if (mode > 6.5) {
    vec3 nt = texture2D(uNight, uv).rgb;
    vec3 g4 = (texture2D(uNight, uv + vec2(uTexel.x*3.0, 0.0)).rgb
             + texture2D(uNight, uv - vec2(uTexel.x*3.0, 0.0)).rgb
             + texture2D(uNight, uv + vec2(0.0, uTexel.y*3.0)).rgb
             + texture2D(uNight, uv - vec2(0.0, uTexel.y*3.0)).rgb) * 0.25;
    float lum = dot(nt, vec3(0.30, 0.55, 0.15));
    float glw = dot(g4, vec3(0.30, 0.55, 0.15));
    vec3 base = nt * vec3(0.50, 0.55, 0.90);
    vec3 gold = vec3(1.0, 0.80, 0.42);
    col = base + gold * (smoothstep(0.10, 0.65, lum) * 1.5 + smoothstep(0.04, 0.35, glw) * 0.40);
    col *= 0.88 + 0.24 * diff;
  } else if (sea) {
    float depth = max(-h, 0.0);
    vec3 c = mix(vec3(0.11, 0.48, 0.62), vec3(0.05, 0.25, 0.42), smoothstep(0.0, 250.0, depth));
    c = mix(c, vec3(0.015, 0.075, 0.185), smoothstep(250.0, 3800.0, depth));
    vec2 w = vPos.xz;
    vec2 wn = vec2(sin(w.x * 2.7 + t * 0.7) + sin(w.y * 2.1 - t * 0.55) + sin((w.x + w.y) * 4.3 + t * 1.1),
                   cos(w.x * 2.3 - t * 0.65) + cos(w.y * 3.1 + t * 0.8) + cos((w.x - w.y) * 3.7 - t * 0.9)) * 0.022;
    vec3 Nw = normalize(vec3(wn.x, 1.0, wn.y));
    float spec = pow(max(dot(Nw, normalize(L + V)), 0.0), 120.0) * 0.55 * uSunI;
    float fres = pow(1.0 - max(dot(Nw, V), 0.0), 3.0);
    c = c * (0.85 + 0.25 * dot(Nw, L)) + spec * vec3(0.8, 0.95, 1.0) + fres * vec3(0.10, 0.22, 0.34) * 0.6;
    float shore = exp(-depth / 40.0);
    float ripple = 0.5 + 0.5 * sin(depth * 0.09 - t * 1.4);
    c += vec3(0.18, 0.70, 0.85) * shore * (0.38 + 0.22 * ripple);
    col = c;
    if (mode > 1.5 && mode < 2.5) col = mix(vec3(0.012, 0.035, 0.075), vec3(0.02, 0.10, 0.17), shore) + vec3(0.0, 0.25, 0.35) * shore * 0.5;
    if (mode > 5.5) col = mix(vec3(0.01, 0.05, 0.12), vec3(0.02, 0.16, 0.28), shore);
  } else {
    vec3 base;
    if (mode > 2.5 && mode < 3.5) base = obsidian(h);
    else if (mode > 3.5 && mode < 4.5) base = satellite(h, aridity);
    else if (mode > 4.5 && mode < 5.5) base = qianli(h);
    else if (mode > 5.5) base = cyber(h);
    else base = hypso(h);

    if (mode < 0.5 || mode > 2.5) {
      col = base * shade * sunTint;
      col += ridge * (mode > 5.5 ? 0.05 : 0.11);
      col *= 1.0 - 0.13 * valley;
      if (mode > 5.5) {
        // cyber scanlines
        float scan = 0.5 + 0.5 * sin(lat * 60.0 + t * 1.5);
        col += base * scan * 0.06;
      }
    } else if (mode < 1.5) {
      vec3 b = base * shade * (1.0 + ridge * 0.2) * (1.0 - 0.1 * valley);
      vec3 pc = pal * (0.35 + 0.8 * diff + ridge * 0.15);
      col = mix(b, pc, inCn ? 0.64 : 0.0);
    } else {
      vec3 hc = mix(vec3(0.04, 0.30, 0.48), vec3(0.15, 0.80, 0.88), smoothstep(0.0, 2600.0, h));
      hc = mix(hc, vec3(1.0, 0.72, 0.30), smoothstep(2600.0, 5200.0, h));
      hc = mix(hc, vec3(1.0, 0.55, 0.85), smoothstep(5200.0, 7800.0, h));
      col = vec3(0.015, 0.04, 0.085) + hc * (0.10 + 0.30 * shade) + hc * ridge * 0.25;
      float fw = max(fwidth(h), 0.5);
      float v1 = abs(fract(h / 250.0 - 0.5) - 0.5) * 250.0;
      float v2 = abs(fract(h / 1000.0 - 0.5) - 0.5) * 1000.0;
      float l1 = lineAA(v1, fw * 1.1);
      float l2 = lineAA(v2, fw * 1.6);
      col = mix(col, hc * 1.25, l1 * 0.40);
      col = mix(col, hc * 1.9 + 0.1, l2 * 0.65);
    }
    if (!inCn) {
      float g = dot(col, vec3(0.3, 0.59, 0.11));
      col = mix(col, vec3(g), 0.5) * 0.60;
    }
    // coastline glow
    float coast = exp(-max(h, 0.0) / 28.0);
    col += vec3(0.25, 0.75, 0.9) * coast * ((mode > 1.5 && mode < 2.5) || mode > 5.5 ? 0.55 : 0.12);
  }

  // lakes
  if (lake > 0.02 && !sea && mode < 6.5) {
    float m = smoothstep(0.30, 0.62, lake);
    vec2 w = vPos.xz;
    vec2 wn = vec2(sin(w.x * 9.0 + t * 0.9) + sin(w.y * 7.0 - t * 0.7), cos(w.x * 8.0 - t * 0.8) + cos(w.y * 10.0 + t * 1.0)) * 0.03;
    vec3 Nw = normalize(vec3(wn.x, 1.0, wn.y));
    float spec = pow(max(dot(Nw, normalize(L + V)), 0.0), 90.0) * 0.6 * uSunI;
    vec3 lc = mix(vec3(0.10, 0.55, 0.80), vec3(0.05, 0.28, 0.55), 0.5 + 0.5 * sin(w.x * 3.0 + w.y * 2.0));
    if ((mode > 1.5 && mode < 2.5) || mode > 5.5) lc = vec3(0.10, 0.85, 1.0) * 0.8;
    if (mode > 4.5 && mode < 5.5) lc = vec3(0.16, 0.55, 0.62);
    lc += spec * vec3(0.9, 1.0, 1.0);
    float rim = 1.0 - smoothstep(0.0, 0.22, abs(lake - 0.46));
    col = mix(col, lc, m);
    col += vec3(0.5, 0.9, 1.0) * rim * 0.22 * m;
    if (!inCn && mode < 1.5) col = mix(col, col * 0.7, 0.4);
  }

  // graticule
  float gx = abs(fract(lon / 10.0 + 0.5) - 0.5) * 10.0;
  float gy = abs(fract(lat / 10.0 + 0.5) - 0.5) * 10.0;
  float fl = fwidth(lon);
  float fa = fwidth(lat);
  float gr = max(lineAA(gx, fl * 1.1), lineAA(gy, fa * 1.1));
  col = mix(col, vec3(0.65, 0.88, 1.0), gr * uGrat * (sea ? 0.20 : 0.10));

  // selection / hover
  if (uSel > 0.5) {
    float isSel = step(abs(idv - uSel), 0.5);
    float dimF = mix(1.0, mix(sea ? 0.55 : 0.34, 1.0, isSel), uSelMix);
    float g = dot(col, vec3(0.3, 0.59, 0.11));
    col = mix(col, vec3(g), (1.0 - isSel) * uSelMix * 0.6) * dimF;
    float sweep = 0.5 + 0.5 * sin(lat * 14.0 - t * 2.2 + lon * 5.0);
    col *= 1.0 + isSel * uSelMix * (0.12 + 0.05 * sweep);
  }
  if (uHover > 0.5 && abs(uHover - uSel) > 0.5) {
    float isH = step(abs(idv - uHover), 0.5);
    col = mix(col, vec3(1.0, 0.93, 0.65), 0.20 * isH) + vec3(0.05) * isH;
  }

  float e = min(min(uv.x, 1.0 - uv.x) / 0.06, min(uv.y, 1.0 - uv.y) / 0.07);
  float alpha = smoothstep(0.0, 1.0, e);
  gl_FragColor = vec4(col, alpha);
}
`;

export const pointVert = /* glsl */ `
attribute float aY;
attribute float aSize;
attribute float aPhase;
uniform float uExag;
uniform float uPR;
uniform float uSizeMul;
uniform float uTime;
uniform float uSel;
uniform float uLift;
attribute float aSelId;
varying float vPhase;
varying float vSelected;
void main(){
  vSelected = step(abs(aSelId - uSel), 0.5) * step(0.5, uSel);
  vec3 p = vec3(position.x, aY * 1e-5 * uExag + 0.02 + vSelected * uLift, position.z);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float dist = max(-mv.z, 0.5);
  float s = aSize * uSizeMul * (1.0 + vSelected * 0.7);
  gl_PointSize = clamp(s * uPR * 55.0 / dist, 7.0 * uPR, 26.0 * uPR);
  vPhase = aPhase;
  gl_Position = projectionMatrix * mv;
}
`;

export const capFrag = /* glsl */ `
precision highp float;
uniform float uTime;
varying float vPhase;
varying float vSelected;
void main(){
  vec2 p = gl_PointCoord - 0.5;
  float d = length(p);
  if (d > 0.5) discard;
  float dot_ = 1.0 - smoothstep(0.17, 0.2, d);
  float ring = smoothstep(0.30, 0.33, d) * (1.0 - smoothstep(0.42, 0.45, d));
  float pulse = 0.5 + 0.5 * sin(uTime * 3.0 + vPhase);
  vec3 c = mix(vec3(1.0, 0.78, 0.30), vec3(1.0, 0.95, 0.7), vSelected);
  float a = dot_ + ring * (0.55 + 0.45 * pulse * (0.3 + vSelected));
  gl_FragColor = vec4(c, a);
}
`;

export const peakFrag = /* glsl */ `
precision highp float;
varying float vSelected;
void main(){
  vec2 pc = gl_PointCoord;
  float y = pc.y;
  float hw = (y - 0.12) * 0.62;
  float inside = step(abs(pc.x - 0.5), hw) * step(0.12, y) * step(y, 0.88);
  if (inside < 0.5) discard;
  float edge = smoothstep(0.0, 0.07, hw - abs(pc.x - 0.5));
  vec3 c = mix(vec3(0.80, 0.46, 0.33), vec3(1.0, 0.97, 0.92), 1.0 - smoothstep(0.30, 0.78, y));
  c = mix(vec3(0.35, 0.18, 0.12), c, edge);
  gl_FragColor = vec4(c, 1.0);
}
`;