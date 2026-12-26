import {
  DataTexture, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, RedFormat,
  RepeatWrapping, Scene, ShaderMaterial, Vector3,
  type PerspectiveCamera, type Texture, type WebGLRenderer,
} from 'three'

const fragmentShader = /* glsl */ `
  uniform sampler2D viewMap, reflection, noiseMap;
  uniform vec3 eye, forward, right, up;
  uniform float time;
  varying vec2 coords;

  float noise(vec2 p) {
    return texture2D(noiseMap, p / 256.).r - .5;
  }
  vec3 river(vec3 ray) {
    // Intersect the actual camera ray with the horizontal water surface.
    // Anchoring waves to this point keeps them moving past the viewer.
    float depth = min(260., eye.y / max(.001, -ray.y));
    vec2 pos = eye.xz + ray.xz * depth;
    vec2 p = pos * vec2(1.45, 8.5);
    p.y += time * 1.24;
    float slow = noise(.28 * p + vec2(time * .08, 0.));
    float fine = noise(2.5 * p + vec2(-time * .4, slow));
    float ripple = slow + noise(p + slow * 1.5) + fine * .38;
    float offset = .007 + .025 * smoothstep(0., .5, -ray.y);
    vec2 uv = vec2(coords.x, 1. - coords.y);
    uv += vec2(fine * .24 + slow * .15, ripple) * offset;
    vec3 reflected = texture2D(reflection, uv).rgb;
    float shimmer = smoothstep(.26, .97, ripple) * (.15 + .85 * reflected.r);
    // The brightest crests catch the moon for just a moment.
    float crest = smoothstep(.5, .91, ripple) * smoothstep(.12, .65, reflected.r);
    float light = .79 - .36 * abs(ray.y);
    float beam = 1. - smoothstep(1., 5., abs(pos.y + 65.));
    vec3 color = reflected * light + vec3(1.,.91,.78) * (.035 + .035*ripple + .57*shimmer + .32*crest);
    return color * (1. - .35 * beam);
  }
  void main() {
    vec4 land = texture2D(viewMap, coords);
    vec3 ray = normalize(forward + (coords.x*2.-1.)*right + (coords.y*2.-1.)*up);
    vec3 rgb = land.a < .5 ? river(ray) : land.rgb;
    // Drift two differently scaled washes through the valley. Use the view
    // direction so the fog stays on the horizon as we tilt under the bridge.
    float fog = smoothstep(-.18, -.04, ray.y) * (1. - smoothstep(.0, .16, ray.y));
    if (fog > .0) {
      vec2 wind = vec2(ray.x * 4.5 - time * .16, ray.y * 22. + eye.z * .047);
      float bank = noise(wind);
      float wisps = noise(wind * vec2(2.1, 1.8) + vec2(-time * .14, bank));
      float veil = smoothstep(-.31, .55, bank + .48 * wisps);
      float crossing = smoothstep(2., 13., abs(eye.z + 65.));
      rgb = mix(rgb, vec3(.88, .81, .72), fog * veil * crossing * .235);
    }
    vec2 paper = gl_FragCoord.xy;
    float grain = noise(paper) + .5 * noise(paper*.5) + .38 * noise(paper*.2);
    float vignette = 1. - .51 * pow(length(coords-.5)*1.42, 2.5);
    rgb = max(vec3(.037), rgb * vignette + grain * (.024 + rgb.r * .075));
    gl_FragColor = vec4(rgb, 1.);
  }
`

export function createWater(viewMap: Texture, reflection: Texture) {
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const samples = Uint8Array.from({ length: 256 * 256 }, () => Math.random() * 256)
  const noiseMap = new DataTexture(samples, 256, 256, RedFormat)
  noiseMap.wrapS = noiseMap.wrapT = RepeatWrapping
  noiseMap.minFilter = noiseMap.magFilter = LinearFilter
  noiseMap.needsUpdate = true
  const uniforms = {
    noiseMap: { value: noiseMap }, viewMap: { value: viewMap }, reflection: { value: reflection },
    eye: { value: new Vector3() }, forward: { value: new Vector3() },
    right: { value: new Vector3() }, up: { value: new Vector3() }, time: { value: 0 },
  }
  const quad = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms, fragmentShader, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 coords; void main() { coords=uv; gl_Position=vec4(position.xy,0.,1.); }',
  }))
  scene.add(quad)
  return {
    noiseMap,
    setView(eye: PerspectiveCamera) {
      const scale = Math.tan(eye.fov * Math.PI / 360)
      uniforms.eye.value.copy(eye.position)
      eye.getWorldDirection(uniforms.forward.value)
      uniforms.right.value.setFromMatrixColumn(eye.matrixWorld, 0).multiplyScalar(scale * eye.aspect)
      uniforms.up.value.setFromMatrixColumn(eye.matrixWorld, 1).multiplyScalar(scale)
    },
    draw(renderer: WebGLRenderer, time: number) {
      uniforms.time.value = time
      renderer.render(scene, camera)
    },
    dispose() {
      noiseMap.dispose()
      quad.material.dispose()
      quad.geometry.dispose()
    },
  }
}
