export const PARTICLE_VS = /* glsl */ `
uniform float uMix, uStagger, uOrder, uTime, uNoise, uFreq, uSpeed, uTurb, uBurst, uSize, uScale, uProj, uHi, uHiDay, uAlpha, uDip, uFlow;
uniform vec3 uHiCol;
attribute vec3 aFrom; attribute vec3 aTo; attribute vec3 cFrom; attribute vec3 cTo; attribute vec2 aSz; attribute vec2 aMeta;
varying vec3 vCol; varying float vA;
vec3 field(vec3 p, float t){
  return vec3(sin(p.y*1.3+t)+0.5*sin(p.z*2.1-t*0.7), sin(p.z*1.1+t*0.8)+0.5*sin(p.x*1.9+t*0.5), sin(p.x*1.7-t*0.6)+0.5*sin(p.y*2.3+t*0.9));
}
void main(){
  float delay = mix(aMeta.x, aMeta.y, uOrder) * uStagger;
  float m = clamp((uMix - delay) / max(0.001, 1.0 - uStagger), 0.0, 1.0);
  m = m*m*(3.0-2.0*m);
  vec3 p = mix(aFrom, aTo, m);
  float mid = sin(3.14159*m);
  float t = uTime*uSpeed;
  vec3 f = field(p*uFreq + aMeta.x*6.0, t) + uTurb*field(p*uFreq*3.1 + 7.0, t*1.7);
  p += f*(uNoise + uBurst*mid*1.6);
  p += vec3(sin(t*1.3 + aMeta.x*40.0), cos(t*1.1 + aMeta.x*31.0), sin(t*0.7 + aMeta.x*17.0))*uFlow*0.06;
  float day = floor(aMeta.y*364.0 + 0.5);
  float isHi = uHiDay >= 0.0 ? 1.0 - step(0.5, abs(day - uHiDay)) : 0.0;
  p.y += isHi*uHi*0.6;
  p *= uScale;
  float sz = mix(aSz.x, aSz.y, m) * mix(1.0, 1.0 + isHi*1.2, uHi);
  vec3 c = mix(mix(cFrom, cTo, m), uHiCol, isHi*uHi);
  float dim = uHiDay >= 0.0 ? mix(1.0, 0.3 + isHi*0.7, uHi) : 1.0;
  vec4 mv = modelViewMatrix*vec4(p, 1.0);
  gl_Position = projectionMatrix*mv;
  gl_PointSize = sz > 0.0001 ? max(1.0, sz*uSize*uProj/ -mv.z) : 0.0;
  vCol = c*dim; vA = uAlpha*(1.0 - uDip*mid);
}`;

export const PARTICLE_FS = /* glsl */ `
uniform float uShape, uAdd;
varying vec3 vCol; varying float vA;
void main(){
  vec2 q = gl_PointCoord*2.0 - 1.0; float d = length(q); float a;
  if (uShape < 0.5) { if (d > 1.0) discard; a = exp(-d*d*3.5); }
  else if (uShape < 1.5) { vec2 b = abs(q); a = 1.0 - smoothstep(0.7, 0.92, max(b.x, b.y)); }
  else { a = smoothstep(0.45, 0.62, d)*(1.0 - smoothstep(0.82, 1.0, d)); }
  if (a < 0.02) discard;
  gl_FragColor = uAdd > 0.5 ? vec4(vCol*a*vA, 1.0) : vec4(vCol, a*vA);
}`;

export const BG_VS = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export const BG_FS = /* glsl */ `
precision highp float;
uniform float uTime, uPreset, uNoise, uDist, uFlow, uSpeed, uTurb, uGlow, uFreq, uAmp, uSeed, uLight;
uniform vec2 uRes; uniform vec3 uA, uB, uC, uInk;
varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed)*43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a*n(p); p = p*2.03 + 1.7; a *= 0.5; } return v; }
void main(){
  vec2 uv = vUv; float asp = uRes.x/uRes.y; vec2 p = vec2((uv.x - 0.5)*asp, uv.y - 0.5);
  float t = uTime*uSpeed;
  vec3 col = uA;
  // DS Expressive: ambient violet light spot (~60% of container), never a full-bleed gradient
  vec2 sp = vec2(-0.28*asp, 0.22) + vec2(sin(t*0.21), cos(t*0.17))*0.06;
  float spot = exp(-dot(p - sp, p - sp)*3.2);
  if (uPreset < 0.5) {
    col = mix(col, uB, spot*uGlow*0.55);
    col += (fbm(p*uFreq*6.0 + t*0.1) - 0.5)*uNoise*0.12;
  } else if (uPreset < 1.5) {
    vec2 q = p*(uFreq*5.0 + 0.5);
    vec2 w = vec2(fbm(q + t*0.15), fbm(q + 5.2 - t*0.12));
    float v = fbm(q + w*(uDist*3.0) + vec2(t*uFlow*0.3, 0.0));
    v += uTurb*0.3*fbm(q*3.0 - t*0.4);
    float lines = smoothstep(0.92, 1.0, abs(sin(v*24.0)));
    col = mix(col, uB, spot*uGlow*0.42);
    col += uB*lines*uAmp*0.3*(0.25 + spot) + uC*lines*uAmp*0.02*step(0.6, v);
  } else if (uPreset < 2.5) {
    vec2 fc = gl_FragCoord.xy;
    float g = max(step(mod(fc.x, 21.0), 1.0), step(mod(fc.y, 37.0), 1.0));
    col = mix(col, uInk, g*0.05);
    col = mix(col, uB, spot*uGlow*0.25);
  } else if (uPreset < 3.5) {
    float x = p.x*(uFreq*2.0 + 0.6);
    float cur = fbm(vec2(x*2.0 + t*0.2, t*0.15 + uv.y*0.5*uDist));
    float band = smoothstep(0.35, 0.85, cur)*smoothstep(-0.6, 0.4, p.y)*(1.0 - smoothstep(0.1, 0.55, p.y));
    col = mix(col, uB, band*uAmp*0.8 + spot*uGlow*0.25);
    col += uC*band*band*0.03*uAmp;
  }
  float vig = smoothstep(1.25, 0.25, length(p));
  col *= mix(1.0, mix(0.7, 1.0, vig), 1.0 - uLight);
  gl_FragColor = vec4(col, 1.0);
}`;
