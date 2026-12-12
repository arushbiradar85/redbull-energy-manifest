// Energy Core Fragment Shader
// Volumetric particle rendering with glow, bloom-prep, and energy visualization

varying vec3 vColor;
varying float vSize;
varying float vIntensity;
varying vec3 vWorldPosition;

uniform float uTime;
uniform float uEnergyLevel;
uniform vec3 uZoneColor;
uniform bool uReducedMotion;

#define PI 3.14159265359

// Volumetric sphere SDF
float sphereSDF(vec3 p, float r) {
  return length(p) - r;
}

// Soft particle with falloff
float particleFalloff(vec2 coord, float size) {
  float dist = length(coord) / size;
  float falloff = 1.0 - smoothstep(0.0, 1.0, dist);
  return falloff * falloff; // Quadratic falloff for softer edges
}

// Chromatic aberration for energy feel
vec3 chromaticAberration(vec2 uv, float intensity) {
  float r = texture2D(gl_FrontFacing ? gl_FragCoord : gl_FragCoord, uv + vec2(intensity, 0.0)).r;
  float g = texture2D(gl_FrontFacing ? gl_FragCoord : gl_FragCoord, uv).g;
  float b = texture2D(gl_FrontFacing ? gl_FragCoord : gl_FragCoord, uv - vec2(intensity, 0.0)).b;
  return vec3(r, g, b);
}

void main() {
  // Circular particle mask
  vec2 coord = gl_PointCoord - 0.5;
  float mask = particleFalloff(coord, 0.5);
  
  if (mask < 0.01) discard;
  
  // Base color with zone influence
  vec3 color = mix(vColor, uZoneColor, 0.3);
  
  // Energy glow
  float glow = pow(mask, 0.5) * vIntensity * uEnergyLevel;
  color += uZoneColor * glow * 0.5;
  
  // Core highlight
  float core = smoothstep(0.8, 1.0, mask) * vIntensity;
  color += vec3(1.0) * core * 0.3;
  
  // Pulsing emission
  if (!uReducedMotion) {
    float pulse = 0.5 + 0.5 * sin(uTime * 3.0 + vWorldPosition.x * 10.0);
    color += uZoneColor * pulse * 0.1 * vIntensity;
  }
  
  // Additive blending preparation (handled by Three.js blendMode)
  float alpha = mask * (0.6 + 0.4 * vIntensity);
  
  // Output with premultiplied alpha for additive blending
  gl_FragColor = vec4(color * alpha, alpha);
}