import { DoubleSide, ShaderMaterial } from 'three';

// Show the original triangles, including coplanar diagonals. A barycentric
// threshold in screen pixels shades visible edges without a second line pass.
export function wireMaterial() {
  return new ShaderMaterial({
    side: DoubleSide,
    vertexShader: `
      varying vec3 vEdge;
      varying vec3 vNormalView;
      void main() {
        int i = gl_VertexID % 3;
        vEdge = i == 0 ? vec3(1.,0.,0.) : i == 1 ? vec3(0.,1.,0.) : vec3(0.,0.,1.);
        vNormalView = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec3 vEdge;
      varying vec3 vNormalView;
      void main() {
        vec3 width = max(fwidth(vEdge), vec3(.00001));
        vec3 bary = smoothstep(.08 * width, .95 * width, vEdge);
        float edge = 1. - min(min(bary.x, bary.y), bary.z);
        vec3 n = normalize(vNormalView) * (gl_FrontFacing ? 1. : -1.);
        float key = .38 + .62 * max(0., dot(n, normalize(vec3(-.4,.7,.5))));
        vec3 face = vec3(.017,.041,.066) * key;
        vec3 ink = vec3(.47,.86,.96) * key;
        gl_FragColor = vec4(mix(face, ink, edge), 1.);
        #include <colorspace_fragment>
      }
    `
  });
}
