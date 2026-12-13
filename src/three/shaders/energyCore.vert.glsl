// Energy Core Vertex Shader
// Morphing particle field that responds to scroll, time, and interaction

uniform float uTime;
uniform float uScrollProgress;
uniform float uEnergyLevel;
uniform vec2 uMouse;
uniform vec2 uResolution;
uniform float uZoneIndex; // 0-3 for athlete/creator/explorer/gamer
uniform bool uReducedMotion;

attribute vec3 aVelocity;
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;

varying vec3 vColor;
varying float vSize;
varying float vIntensity;
varying vec3 vWorldPosition;

#define PI 3.14159265359
#define TAU 6.28318530718

// Simplex noise for organic movement
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 0.0))
    + i.x + vec4(0.0, i1.x, i2.x, 0.0));
  
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

// Morph between zone shapes
float zoneShape(vec3 pos, float zoneIndex, float time) {
  float shape = 0.0;
  float r = length(pos);
  float theta = atan(pos.y, pos.x);
  float phi = acos(clamp(pos.z / max(r, 0.001), -1.0, 1.0));
  
  // Athlete: Toroidal particle field
  if (zoneIndex < 0.5) {
    float torusR = 1.5 + 0.5 * sin(time * 0.3);
    float torusRMinor = 0.4 + 0.2 * sin(time * 0.5);
    vec2 q = vec2(length(pos.xz) - torusR, pos.y);
    shape = length(q) - torusRMinor;
  }
  // Creator: Waveform landscape
  else if (zoneIndex < 1.5) {
    shape = pos.y - 0.3 * sin(pos.x * 3.0 + time * 2.0) * cos(pos.z * 2.0 + time * 1.5);
  }
  // Explorer: Spherical terrain
  else if (zoneIndex < 2.5) {
    float noise = snoise(pos * 2.0 + time * 0.2) * 0.3;
    shape = r - (1.0 + noise);
  }
  // Gamer: Geometric grid city
  else {
    float grid = max(
      abs(mod(pos.x + 0.5, 1.0) - 0.5) - 0.1,
      abs(mod(pos.z + 0.5, 1.0) - 0.5) - 0.1
    );
    shape = max(grid, abs(pos.y) - 0.5) - 0.05;
  }
  
  return shape;
}

void main() {
  // Use the built-in `position` attribute (auto-declared by three.js and
  // provided by the BufferGeometry) — not a custom aPosition.
  vec3 pos = position;

  if (!uReducedMotion) {
    // Time-based organic movement
    float noise = snoise(pos * 0.5 + uTime * 0.1 + aPhase);
    pos += normalize(aVelocity) * noise * 0.1 * uEnergyLevel;

    // Scroll-responsive morphing
    float morphFactor = smoothstep(0.0, 1.0, uScrollProgress);
    float targetShape = zoneShape(pos, uZoneIndex, uTime);
    pos = mix(pos, normalize(pos) * (1.0 + targetShape * 0.3), morphFactor * 0.5);

    // Mouse interaction
    vec2 mouseNorm = (uMouse / uResolution) * 2.0 - 1.0;
    float mouseDist = length(pos.xy - mouseNorm);
    if (mouseDist < 0.5) {
      pos.xy += (pos.xy - mouseNorm) * (0.5 - mouseDist) * 0.1;
    }
  }

  // Size pulsing with energy
  float pulse = 1.0 + 0.3 * sin(uTime * 2.0 + aPhase * 10.0) * uEnergyLevel;
  vSize = aSize * pulse;

  // Color based on zone and intensity
  float intensity = smoothstep(0.0, 1.0, uEnergyLevel);
  vIntensity = intensity;
  vColor = mix(aColor, vec3(1.0), intensity * 0.5);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  vWorldPosition = (modelMatrix * vec4(pos, 1.0)).xyz;
  gl_Position = projectionMatrix * mvPosition;
  // Perspective-correct point size scaled to viewport height, clamped so
  // 50k additive points read as particles instead of saturating to white
  float pointSize = vSize * (uResolution.y * 0.035) / -mvPosition.z;
  gl_PointSize = clamp(pointSize, 1.0, 24.0);
}