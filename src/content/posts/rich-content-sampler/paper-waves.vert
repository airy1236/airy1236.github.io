// Default vertex shader for the custom-shader fence.
// Declared uniforms and varyings are provided by the renderer.
uniform float uTime;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;

void main() {
  vUv = uv;
  vec3 displaced = position + normal * sin(position.y * 2.2 + uTime * 1.15) * 0.05;

  vec4 viewPosition = modelViewMatrix * vec4(displaced, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = -viewPosition.xyz;

  gl_Position = projectionMatrix * viewPosition;
}
