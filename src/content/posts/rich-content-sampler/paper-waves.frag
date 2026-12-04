// Paper-waves fragment shader: keeps the model readable, then adds a slow
// coral rim so you can tell the shader is alive.
uniform float uTime;
uniform sampler2D uMap;
uniform float uHasMap;
uniform vec3 uColor;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;

void main() {
  vec3 base = uHasMap > 0.5 ? texture2D(uMap, vUv).rgb : uColor;

  // Soft key light baked in, so a shader-only model still reads as a solid.
  vec3 lightDir = normalize(vec3(0.55, 0.75, 0.4));
  float diffuse = max(dot(normalize(vNormal), lightDir), 0.0);
  vec3 shaded = base * (0.42 + 0.72 * diffuse);

  // Rim term tinted coral, breathing with uTime.
  float rim = pow(1.0 - max(dot(normalize(vNormal), normalize(vView)), 0.0), 2.4);
  float pulse = 0.72 + 0.28 * sin(uTime * 1.3);

  vec3 color = mix(shaded, vec3(0.86, 0.38, 0.29), rim * 0.55 * pulse);
  gl_FragColor = vec4(color, 1.0);
}
