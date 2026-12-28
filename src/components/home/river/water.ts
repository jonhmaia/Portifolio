import {
  DataTexture, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, RedFormat,
  RepeatWrapping, Scene, ShaderMaterial, Vector3,
  type IUniform, type PerspectiveCamera, type Texture, type WebGLRenderer,
} from 'three'
import { crossing } from './crossing'

// Keep the crests in phase when the valley hands the shot to the gallery.
const samples = Uint8Array.from({ length: 256 * 256 }, () => Math.random() * 256)

// The home valley and open water share the same ripple field and paper grain.
export const surfaceGLSL = /* glsl */ `
  uniform sampler2D noiseMap;
  uniform vec3 eye, forward, right, up;
  uniform float time, immersion, crossingTime;
  varying vec2 coords;

  float noise(vec2 p) {
    return texture2D(noiseMap, p / 256.).r - .5;
  }
  vec2 wavesAt(vec2 pos, float down, float clock, out float ripple) {
    vec2 p = pos * vec2(1.45, 8.5);
    p.y += clock * 1.24;
    float slow = noise(.28 * p + vec2(clock * .08, 0.));
    float fine = noise(2.5 * p + vec2(-clock * .4, slow));
    ripple = slow + noise(p + slow * 1.5) + fine * .38;
    float offset = .007 + .025 * smoothstep(0., .5, down);
    return vec2(fine * .24 + slow * .15, ripple) * offset;
  }
  vec2 waves(vec2 pos, float down, out float ripple) {
    return wavesAt(pos, down, time, ripple);
  }
  vec3 glints(vec3 reflected, float ripple, float down) {
    float shimmer = smoothstep(.26, .97, ripple) * (.15 + .85 * reflected.r);
    float crest = smoothstep(.5, .91, ripple) * smoothstep(.12, .65, reflected.r);
    float light = .79 - .36 * abs(down);
    return reflected * light + vec3(1.,.91,.78) * (.035 + .035*ripple + .57*shimmer + .32*crest);
  }
  vec3 inkOnPaper(vec3 rgb) {
    vec2 paper = gl_FragCoord.xy;
    float grain = noise(paper) + .5 * noise(paper*.5) + .38 * noise(paper*.2);
    float vignette = 1. - .51 * pow(length(coords-.5)*1.42, 2.5);
    return max(vec3(.037), rgb * vignette + grain * (.024 + rgb.r * .075));
  }

  // The moon from the valley breaks into long strokes on the water. Work
  // in the boat's bearing so turning along a bend doesn't move the reflection
  // sideways when the gallery takes over.
  vec3 crossingLight(vec3 rgb, vec3 ray, float day, float azimuth) {
    if (immersion <= .28) return rgb;
    vec2 bearing = normalize(forward.xz);
    vec2 local = vec2(dot(ray.xz, vec2(-bearing.y, bearing.x)), dot(ray.xz, bearing));
    float down = max(.01, -ray.y);
    vec2 pos = local * .82 / down;
    pos *= vec2(2.1, 3.6);
    pos.y -= crossingTime * 2.34;
    float ripple;
    vec2 offset = wavesAt(pos, down, crossingTime, ripple);
    vec2 sky = vec2(atan(local.x, local.y), asin(down));
    float closeUp = smoothstep(.6, 1., immersion);
    float fleck = noise(pos * vec2(9., 27.) + ripple);
    vec2 disc = sky - vec2(azimuth, .386 + .14 * closeUp);
    disc += offset * vec2(2., 4.) + vec2(.015, .044) * fleck;
    float moon = 1. - smoothstep(.085, .108, length(disc));
    float trail = exp(-abs(disc.x) * 8. - abs(disc.y) * 2.3);
    float glow = exp(-length(disc) * 6.);
    float haze = exp(-down * 6.);
    vec3 ivory = vec3(1., .915, .797);
    vec3 night = glints(vec3(.063, .056, .052) + ivory * (.64 * haze + .34 * glow), ripple, down);
    vec3 dawn = mix(vec3(.29, .44, .51), vec3(.99, .9, .76), .21 + .72 * haze + .18 * ripple);
    vec3 river = mix(night, dawn, day);
    float sparkle = smoothstep(.22, .93, ripple + .36 * fleck);
    river += ivory * (moon * (.49 - .19 * day + .16 * fleck) + trail * (.08 + 1.17 * sparkle));
    river = mix(inkOnPaper(river), river + .052 * noise(gl_FragCoord.xy), day);
    float wet = smoothstep(.0, .12, down + .12 * smoothstep(.72, 1., immersion));
    // Beyond the painted sky's upper edge only the deep water is visible.
    float near = smoothstep(.64, .77, down);
    return mix(rgb, river, smoothstep(.28, 1. - .46 * near, immersion) * wet);
  }
`

const fragmentShader = /* glsl */ `
  ${surfaceGLSL}
  uniform sampler2D viewMap, reflection;
  uniform bool daylight;

  vec3 river(vec3 ray) {
    // Anchoring waves to the ray's intersection with the water keeps them
    // moving past the viewer.
    float depth = min(260., eye.y / max(.001, -ray.y));
    vec2 pos = eye.xz + ray.xz * depth;
    float ripple;
    vec2 uv = vec2(coords.x, 1. - coords.y) + waves(pos, -ray.y, ripple);
    vec3 reflected = texture2D(reflection, uv).rgb;
    float beam = 1. - smoothstep(1., 5., abs(pos.y + 65.));
    if (daylight) {
      float down = max(.0, -ray.y);
      float fresnel = .86 - .46 * smoothstep(.03, .57, down);
      vec3 water = mix(vec3(.33, .505, .57), reflected, fresnel);
      float crest = smoothstep(.36, .98, ripple);
      float glow = exp(-7. * abs(ray.x - .21) - 3. * down);
      water += vec3(1., .66, .36) * glow * (.12 + .18 * smoothstep(.82, 1., reflected.r));
      water += vec3(1., .945, .815) * (.055 * ripple + crest * (.12 + .48 * glow));
      return water * (1. - .36 * beam);
    }
    return glints(reflected, ripple, -ray.y) * (1. - .35 * beam);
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
      vec3 mist = daylight ? vec3(1., .945, .83) : vec3(.88, .81, .72);
      rgb = mix(rgb, mist, fog * veil * crossing * (daylight ? .42 : .235));
    }
    if (daylight) {
      vec2 pixel = gl_FragCoord.xy;
      float grain = noise(pixel) + .48 * noise(pixel * .5) + .23 * noise(pixel * .2);
      gl_FragColor = vec4(rgb + grain * .058, 1.);
    } else {
      gl_FragColor = vec4(inkOnPaper(rgb), 1.);
    }
    if (immersion > .28) {
      float azimuth = atan(43., 198.) - atan(forward.x, -forward.z);
      gl_FragColor.rgb = crossingLight(gl_FragColor.rgb, ray, daylight ? 1. : 0., azimuth);
    }
  }
`

export function createWater(viewMap: Texture, reflection: Texture) {
  const daylight = { value: false }
  const water = createWaterPass(fragmentShader, { viewMap: { value: viewMap }, reflection: { value: reflection }, daylight })
  return { ...water, daylight }
}

export function createWaterPass(fragmentShader: string, maps: Record<string, IUniform>) {
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const noiseMap = new DataTexture(samples, 256, 256, RedFormat)
  noiseMap.wrapS = noiseMap.wrapT = RepeatWrapping
  noiseMap.minFilter = noiseMap.magFilter = LinearFilter
  noiseMap.needsUpdate = true
  const uniforms = {
    ...maps, noiseMap: { value: noiseMap },
    eye: { value: new Vector3() }, forward: { value: new Vector3() },
    right: { value: new Vector3() }, up: { value: new Vector3() }, time: { value: 0 },
    immersion: { value: 0 }, crossingTime: { value: 0 },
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
      uniforms.immersion.value = crossing.depth
      uniforms.crossingTime.value = crossing.time
      renderer.render(scene, camera)
    },
    dispose() {
      noiseMap.dispose()
      quad.material.dispose()
      quad.geometry.dispose()
    },
  }
}
