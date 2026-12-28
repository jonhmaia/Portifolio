import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, ShaderMaterial, type Texture } from 'three'

// Loft a hollow wooden bow from the paddler's seat towards the stem. The
// gunwales narrow and rise together, catching a fine line of light on top.
export function createBow(ink: Texture) {
  const vertices: number[] = []
  const finish: number[] = []
  const indices: number[] = []
  const steps = 64
  for (const side of [-1, 1]) {
    let previousRow = 0
    for (let i = 0; i <= steps; i++) {
      const row = vertices.length / 3
      const t = i / steps
      const beam = .016 + .416 * (1 - t ** 2.1)
      const rim = .24 + .156 * t ** 4 + .045 * t ** 14
      const base = -.13 + .38 * t ** 7
      // Distance from the keel, height, and the amount of exposed wood.
      const profile = [
        [0, base, .08], [.47 * beam, base + .023, .1],
        [.72 * beam, base + .077, .15], [.86 * beam, base + .138, .18],
        [beam - .014, rim - .026, .23], [beam - .014, rim - .005, .12],
        [beam - .01, rim, .73], [beam + .015, rim, .49],
        [beam + .021, rim - .004, .88], [beam + .021, rim - .026, .17],
        [beam - .026, -.09, .075],
      ]
      for (const [j, [width, height, tone]] of profile.entries()) {
        const index = vertices.length / 3
        vertices.push(side * width, height, -2.32 * t)
        finish.push(t, j, tone)
        if (i && j) {
          const previous = previousRow + j
          indices.push(previous - 1, previous, index, previous - 1, index, index - 1)
        }
      }
      // The very short foredeck closes the joint where the two rails meet.
      if (i >= 54) {
        const index = vertices.length / 3
        vertices.push(0, rim - .005, -2.32 * t, side * (beam - .009), rim - .008, -2.32 * t)
        finish.push(t, 12, .44, t, 12 + beam * 27, .28)
        if (i > 54) {
          const previous = previousRow + profile.length
          indices.push(previous, previous + 1, index, previous + 1, index + 1, index)
        }
      }
      previousRow = row
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('finish', new Float32BufferAttribute(finish, 3))
  geometry.setIndex(indices)
  const material = new ShaderMaterial({
    side: DoubleSide,
    uniforms: { ink: { value: ink }, daylight: { value: 0 }, veil: { value: 0 } },
    vertexShader: /* glsl */`
      attribute vec3 finish;
      varying vec3 wood;
      void main() {
        wood = finish;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: /* glsl */`
      varying vec3 wood;
      uniform sampler2D ink;
      uniform float daylight, veil;
      void main() {
        float grain = texture2D(ink, wood.xy * vec2(.087, .073)).r;
        float fiber = texture2D(ink, wood.xy * vec2(.58, .29) + grain * .007).r;
        float tone = wood.z * (.28 + grain * .52 + fiber * .5);
        if (wood.y < 4.5) {
          float rib = abs(fract(wood.x * 10. + .85) - .5);
          tone *= .39 + .5 * smoothstep(.01, .12, fract(wood.y));
          tone += .21 * (1. - smoothstep(.016, .057, rib)) * (.3 + fiber);
        }
        if (wood.y > 11.) tone *= .5 + .5 * smoothstep(.0, .07, fract(wood.y - 12.));
        vec3 color = vec3(1.,.855,.69) * (.026 + tone * .4);
        // Pale timber retains the plank seams and the worn top edge in
        // daylight. The cockpit catches cooler light bounced off the water.
        vec3 timber = mix(vec3(.44,.414,.378), vec3(.57,.42,.295), smoothstep(3., 6., wood.y));
        timber += vec3(.56,.58,.54) * (tone + .17 * grain + .11 * fiber - .12);
        timber *= .87 + .13 * smoothstep(.0, .11, fract(wood.y));
        color = mix(color, timber, daylight);
        vec3 page = mix(vec3(.035), vec3(.98,.95,.90), daylight);
        gl_FragColor = vec4(mix(color, page, veil), 1.);
      }
    `,
  })
  return new Mesh(geometry, material)
}
