// Two textures woven together: uMap is the colour plate, uMask is a linear
// (non-sRGB) pattern drifting slowly across it. Pair with paper-waves.vert.
uniform float uTime;
uniform sampler2D uMap;
uniform sampler2D uMask;
uniform float uMapCount;
uniform vec3 uColor;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;

void main() {
  vec3 base = texture2D(uMap, vUv).rgb;
  vec2 drift = vUv * 2.0 + vec2(uTime * 0.03, uTime * 0.012);
  float pattern = texture2D(uMask, drift).r;
  float bands = smoothstep(0.32, 0.78, pattern);

  vec3 weave = mix(base * 0.55, base * 1.2, bands);
  weave += vec3(0.06, 0.02, 0.01) * (1.0 - bands);

  float light = 0.45 + 0.65 * max(dot(normalize(vNormal), normalize(vec3(0.55, 0.75, 0.4))), 0.0);
  float rim = pow(1.0 - max(dot(normalize(vNormal), normalize(vView)), 0.0), 2.2);

  vec3 color = weave * light;
  color = mix(color, vec3(0.88, 0.42, 0.32), rim * 0.5);
  gl_FragColor = vec4(color, 1.0);
}
