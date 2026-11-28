const NOISE = /* glsl */ `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
  return s;
}
`;

const OUT = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

export const skyVert = /* glsl */ `
varying vec3 vDir;
void main(){
  vDir = position;
  vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;

export const skyFrag = /* glsl */ `
precision highp float;
varying vec3 vDir;
uniform vec3 uZenith, uMid, uHorizon, uSunCol, uCloudLit, uCloudShade, uSun;
uniform float uTime, uNight;
${NOISE}
void main(){
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.15, h));
  col = mix(col, uZenith, smoothstep(0.14, 0.72, h));
  float sd = max(dot(d, uSun), 0.0);
  col += uSunCol * (pow(sd, 5.0) * 0.22 + pow(sd, 48.0) * 0.4);
  col = mix(col, uSunCol * 1.25, smoothstep(0.9990, 0.9994, sd));
  // stars
  vec2 sp = d.xz / (abs(h) + 0.35) * 46.0;
  vec2 cell = floor(sp);
  float st = hash(cell);
  float tw = 0.6 + 0.4 * sin(uTime * 2.0 + st * 40.0);
  float star = smoothstep(0.982, 1.0, st) * smoothstep(0.22, 0.0, length(fract(sp) - 0.5)) * tw;
  col += vec3(1.0, 0.96, 0.86) * star * uNight * smoothstep(0.02, 0.3, h);
  // painted clouds
  if (h > -0.03) {
    vec2 uv = d.xz / (h + 0.24) * 1.25 + uTime * vec2(0.005, 0.0016);
    float w = fbm(uv * 0.7);
    float n = fbm(uv * 1.15 + w * 0.9);
    float cov = smoothstep(0.5, 0.74, n);
    cov = cov * 0.6 + 0.4 * smoothstep(0.58, 0.6, n);
    float n2 = fbm((uv + uSun.xz * 0.09) * 1.15 + w * 0.9);
    float lit = clamp((n - n2) * 5.0 + 0.55, 0.0, 1.0);
    lit = floor(lit * 3.0 + 0.5) / 3.0;
    vec3 cc = mix(uCloudShade, uCloudLit, lit);
    col = mix(col, cc, cov * smoothstep(-0.03, 0.1, h) * 0.92);
  }
  col = mix(col, uHorizon, smoothstep(0.0, -0.06, h));
  gl_FragColor = vec4(col, 1.0);
  ${OUT}
}`;

export const waterVert = /* glsl */ `
varying vec3 vW;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const waterFrag = /* glsl */ `
precision highp float;
varying vec3 vW;
uniform vec3 uDeep, uShallow, uHorizon, uSunCol, uSun;
uniform float uTime, uNight;
uniform vec4 uIsles[9];
${NOISE}
void main(){
  vec2 p = vW.xz;
  vec3 toCam = cameraPosition - vW;
  float dist = length(toCam);
  vec3 V = toCam / dist;
  float fres = pow(1.0 - max(V.y, 0.0), 2.6);
  float swell = noise(p * 0.028 + uTime * 0.03);
  vec3 col = mix(uDeep, uShallow, clamp(fres * 0.7 + swell * 0.3, 0.0, 1.0));
  // drifting cloud shadows
  col *= 0.9 + 0.14 * smoothstep(0.35, 0.7, fbm(p * 0.008 + uTime * 0.004));
  float detail = smoothstep(340.0, 50.0, dist);
  float foam = 0.0;
  vec2 off = -uSun.xz / max(uSun.y, 0.2);
  for (int i = 0; i < 9; i++) {
    vec4 s = uIsles[i];
    float dd = length(p - s.xy);
    float sh = smoothstep(s.z * 1.3, s.z * 0.45, length(p - s.xy - off * s.w * 0.55));
    col *= 1.0 - 0.3 * sh;
    float ring = smoothstep(0.9, 1.0, sin(dd * 0.85 - uTime * 1.1 + s.z)) * smoothstep(s.z * 2.6, s.z * 0.5, dd) * smoothstep(0.0, s.z * 0.5, dd);
    foam += ring * 0.1;
  }
  // brushed streaks of light
  float a = noise(vec2(p.x * 0.16 + uTime * 0.22, p.y * 0.95));
  float b = noise(vec2(p.x * 0.27 - uTime * 0.17, p.y * 1.5 + 12.0));
  foam += smoothstep(0.6, 0.66, a * b * 1.7) * 0.34 * detail;
  // glitter under the sun
  vec2 e = vec2(noise(p * 0.7 + uTime * 0.4), noise(p * 0.7 - uTime * 0.35 + 5.0)) - 0.5;
  vec3 nrm = normalize(vec3(e.x * 0.5, 1.0, e.y * 0.5));
  vec3 R = reflect(-V, nrm);
  float g = pow(max(dot(R, uSun), 0.0), 34.0);
  col += uSunCol * g * 0.75 * detail;
  col += mix(vec3(1.0, 0.98, 0.92), uSunCol * 0.5, uNight) * foam * (1.0 - uNight * 0.55);
  float fog = 1.0 - exp(-max(dist - 90.0, 0.0) * 0.0034);
  col = mix(col, uHorizon, clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
  ${OUT}
}`;

const FOG_V = /* glsl */ `
uniform float uFogNear, uFogFar;
varying float vFog;
`;
const FOG_V_MAIN = /* glsl */ `
  vFog = smoothstep(uFogNear, uFogFar, -mv.z);
`;

export const glowVert = /* glsl */ `
attribute vec4 aCol;
varying vec4 vC;
${FOG_V}
void main(){
  vC = aCol;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  ${FOG_V_MAIN}
  gl_Position = projectionMatrix * mv;
}`;

export const glowFrag = /* glsl */ `
precision highp float;
varying vec4 vC;
varying float vFog;
uniform float uNight;
uniform vec3 uFogColor, uGlass;
void main(){
  vec3 day = mix(uGlass, vC.rgb * 0.92, vC.a);
  vec3 night = vC.rgb * 1.3;
  vec3 col = mix(day, night, uNight);
  col = mix(col, uFogColor, vFog);
  gl_FragColor = vec4(col, 1.0);
  ${OUT}
}`;

export const vecVert = /* glsl */ `
attribute vec4 aCol;
varying vec3 vC;
varying float vHit;
uniform vec3 uCenter;
uniform float uBeam;
${FOG_V}
void main(){
  vC = aCol.rgb;
  float th = atan(position.z - uCenter.z, position.x - uCenter.x);
  float d = mod(uBeam - th, 6.2831853);
  vHit = exp(-d * 1.9) + smoothstep(0.3, 0.0, min(d, 6.2831853 - d));
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  ${FOG_V_MAIN}
  gl_Position = projectionMatrix * mv;
}`;

export const vecFrag = /* glsl */ `
precision highp float;
varying vec3 vC;
varying float vHit;
varying float vFog;
uniform float uNight;
uniform vec3 uFogColor;
void main(){
  vec3 base = vC * mix(0.62, 0.34, uNight);
  vec3 col = base + vC * vHit * mix(0.6, 1.25, uNight) + vec3(1.0, 0.95, 0.8) * vHit * vHit * 0.25;
  col = mix(col, uFogColor, vFog);
  gl_FragColor = vec4(col, 1.0);
  ${OUT}
}`;

export const spriteVert = /* glsl */ `
attribute vec3 aCol;
attribute vec3 aMisc;
varying vec3 vC;
varying float vA;
uniform float uPx, uTime, uNight, uMax;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float flick = 0.86 + 0.14 * sin(uTime * 2.6 + aMisc.y);
  vA = mix(aMisc.z, 1.0, uNight) * flick;
  vC = aCol;
  gl_PointSize = min(aMisc.x * uPx / max(-mv.z, 0.1), uMax);
  gl_Position = projectionMatrix * mv;
}`;

export const spriteFrag = /* glsl */ `
precision highp float;
varying vec3 vC;
varying float vA;
void main(){
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = pow(max(1.0 - d, 0.0), 2.2);
  gl_FragColor = vec4(vC * a * vA * 0.55, 1.0);
  ${OUT}
}`;

export const beamVert = /* glsl */ `
varying float vL;
varying vec3 vN;
varying vec3 vV;
void main(){
  vL = uv.y;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

export const beamFrag = /* glsl */ `
precision highp float;
varying float vL;
varying vec3 vN;
varying vec3 vV;
uniform float uNight;
uniform vec3 uColor;
void main(){
  float rim = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
  float a = pow(vL, 1.5) * rim * mix(0.16, 0.5, uNight);
  gl_FragColor = vec4(uColor * a, 1.0);
  ${OUT}
}`;

export const fallVert = /* glsl */ `
varying vec2 vUv;
varying float vFog;
uniform float uFogNear, uFogFar;
void main(){
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vFog = smoothstep(uFogNear, uFogFar, -mv.z);
  gl_Position = projectionMatrix * mv;
}`;

export const fallFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
varying float vFog;
uniform float uTime, uNight, uH;
uniform vec3 uFogColor, uA, uB;
${NOISE}
void main(){
  float y = (1.0 - vUv.y) * uH;
  float n = noise(vec2(vUv.x * 9.0, y * 0.55 - uTime * 3.2));
  float n2 = noise(vec2(vUv.x * 22.0 + 4.0, y * 1.1 - uTime * 5.0));
  float streak = smoothstep(0.35, 0.8, n * 0.6 + n2 * 0.5);
  vec3 col = mix(uA, uB, streak);
  float side = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x);
  float a = side * (0.55 + 0.45 * streak) * smoothstep(0.0, 0.2, vUv.y) * mix(1.0, 0.7, uNight);
  col = mix(col, uFogColor, vFog);
  gl_FragColor = vec4(col, a);
  ${OUT}
}`;

export const cloudVert = /* glsl */ `
varying vec3 vN;
varying float vFog;
uniform float uFogNear, uFogFar;
void main(){
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vFog = smoothstep(uFogNear * 0.6, uFogFar * 1.5, -mv.z);
  gl_Position = projectionMatrix * mv;
}`;

export const cloudFrag = /* glsl */ `
precision highp float;
varying vec3 vN;
varying float vFog;
uniform vec3 uCloudLit, uCloudShade, uFogColor, uSun;
void main(){
  vec3 n = normalize(vN);
  float l = clamp(n.y * 0.55 + 0.45 + dot(n, uSun) * 0.35, 0.0, 1.0);
  l = smoothstep(0.25, 0.8, l);
  vec3 col = mix(uCloudShade, uCloudLit, l);
  col = mix(col, uFogColor, vFog * 0.75);
  gl_FragColor = vec4(col, 1.0);
  ${OUT}
}`;

export const birdVert = /* glsl */ `
attribute vec3 aSeed;
uniform float uTime;
varying float vFogB;
void main(){
  float ang = uTime * (0.1 + aSeed.x * 0.05) + aSeed.y * 6.2831853;
  float rad = 24.0 + aSeed.z * 30.0;
  vec3 c = vec3(cos(ang) * rad + 4.0, 12.0 + aSeed.x * 14.0 + sin(uTime * 0.4 + aSeed.y * 9.0) * 1.5, sin(ang) * rad + 6.0);
  vec3 p = position;
  p.y += abs(p.x) * sin(uTime * 7.0 + aSeed.y * 20.0) * 0.55;
  float h = -ang;
  vec3 q = vec3(p.x * cos(h) + p.z * sin(h), p.y, -p.x * sin(h) + p.z * cos(h));
  gl_Position = projectionMatrix * viewMatrix * vec4(c + q, 1.0);
}`;

export const birdFrag = /* glsl */ `
precision highp float;
uniform vec3 uColor;
void main(){
  gl_FragColor = vec4(uColor, 1.0);
  ${OUT}
}`;

export const petalVert = /* glsl */ `
attribute vec3 aSeed;
uniform float uTime, uPx;
varying float vA;
void main(){
  float t = fract(aSeed.x + uTime * (0.035 + aSeed.y * 0.03));
  vec3 p = position;
  p.y -= t * 3.4;
  p.x += sin(uTime * 0.8 + aSeed.z * 20.0 + t * 5.0) * 0.5 + t * 1.6;
  p.z += cos(uTime * 0.6 + aSeed.z * 13.0) * 0.4;
  vA = smoothstep(0.0, 0.1, t) * smoothstep(1.0, 0.8, t);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = min((0.1 + aSeed.y * 0.08) * uPx / max(-mv.z, 0.1), 24.0);
  gl_Position = projectionMatrix * mv;
}`;

export const petalFrag = /* glsl */ `
precision highp float;
varying float vA;
uniform vec3 uColor;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  if (length(c * vec2(1.0, 1.7)) > 0.5) discard;
  gl_FragColor = vec4(uColor, vA);
  ${OUT}
}`;
