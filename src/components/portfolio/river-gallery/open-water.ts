import type { Texture } from 'three'
import { createWaterPass, surfaceGLSL } from '@/components/home/river/water'

const fragment = /* glsl */ `
  ${surfaceGLSL}
  uniform sampler2D pictures;
  uniform float daylight, veil, speed;

  // Scatter stars in angular coordinates, so a turn of the head moves the
  // sky while a stroke downriver only moves the nearer layers of mist.
  vec3 hash(vec2 cell) {
    vec3 p = fract(cell.xyx * vec3(.1031, .1030, .0973));
    p += dot(p, p.yzx + 33.33);
    return fract((p.xxy + p.yzz) * p.zyx);
  }
  float stars(vec2 uv, float density, float scale) {
    vec2 cell = uv * density;
    vec3 seed = hash(floor(cell));
    vec2 p = (fract(cell) - .1 - seed.xy * .8) / density;
    float twinkle = .87 + .13 * sin(time * (.6 + seed.x) + seed.y * 63.);
    float r = dot(p, p) / (scale * scale * (.32 + seed.z * seed.z));
    float core = exp(-r) + .075 * exp(-r * .055);
    return core * smoothstep(.76, 1., seed.z) * twinkle;
  }

  // Low, broken ribbons of illuminated ink. They drift at different rates
  // above the horizon and soften into their own reflections below it.
  float mist(vec2 p) {
    vec2 wind = vec2(p.x * 3.2 - time * .055, p.y * 14. + eye.z * .009);
    float bank = noise(wind);
    float wisps = noise(wind * vec2(2.1, 2.7) + vec2(-time * .08, bank));
    float fine = noise(wind * vec2(5., 6.5) + 1.8 * wisps);
    float falloff = exp(-max(0., p.y - .026 * bank) * 12.);
    float layers = .54 + .52 * bank + .29 * wisps + .12 * fine;
    return falloff * layers + .12 * exp(-p.y * 5.);
  }

  // At dawn the fog scatters warm light, but the nearer water still sees
  // the blue high sky. The colour of a print survives in both reflections.
  vec3 dawn(vec2 sky, float haze, float starlight, float water, vec4 art, float ripple, float wake) {
    float altitude = sky.y;
    float glow = exp(-3.8 * (sky.x + .24) * (sky.x + .24));
    float horizon = exp(-altitude * 9.);
    vec3 cream = vec3(1., .957, .848);
    vec3 blue = vec3(.48, .636, .726);
    vec3 high = mix(blue, vec3(.84, .867, .865), 1. - smoothstep(.08, .55, altitude));
    vec3 warm = mix(vec3(.93, .79, .721), vec3(1., .842, .665), glow);
    vec3 air = mix(high, warm, exp(-abs(altitude - .063) * 10.) * .82);
    air = mix(air, cream, clamp(haze * (.77 + .56 * glow), 0., 1.));
    air += vec3(1.,.996,.94) * starlight * .86;

    float crest = smoothstep(.32, .93, ripple);
    float glimmer = glow * exp(-4.5 * altitude);
    vec3 deep = vec3(.31, .464, .518);
    vec3 surface = mix(deep, high, .35 + .39 * exp(-4.8 * altitude));
    surface = mix(surface, air, min(1., horizon * .89 + .24 * haze));
    surface += cream * (glimmer * .074 + ripple * .08);
    float fresnel = mix(.68, .24, smoothstep(.11, .64, altitude));
    float reflectance = fresnel * (1. - .46 * abs(ripple)) * smoothstep(.0, .04, altitude);
    surface = surface * (1. - art.a * reflectance) + art.rgb * reflectance;
    surface += cream * (crest * (.105 + .53 * glimmer) + .14 * starlight);
    surface += cream * wake * (.055 + .18 * speed) * (.74 + ripple);
    vec2 pixel = gl_FragCoord.xy;
    float grain = noise(pixel) + .48 * noise(pixel * .5) + .23 * noise(pixel * .2);
    return mix(air, surface, water) + grain * .058;
  }

  void main() {
    vec3 ray = normalize(forward + (coords.x*2.-1.)*right + (coords.y*2.-1.)*up);
    float down = max(.001, -ray.y);
    vec2 pos = eye.xz + ray.xz * min(240., eye.y / down);
    float ripple;
    vec2 offset = waves(pos, down, ripple);
    float water = 1. - smoothstep(-.003, .001, ray.y);
    vec2 sky = vec2(atan(ray.x, -ray.z), abs(ray.y));
    sky += water * offset * vec2(1., 1.65);
    sky.y = abs(sky.y);
    float haze = mist(sky);
    float pin = stars(sky, 54., .00083) * .66 + stars(sky + 2., 23., .00136);
    float sparkle = pin * smoothstep(.01, .17, sky.y);
    vec3 warm = vec3(1., .915, .797);
    vec3 air = vec3(.049,.046,.044) + warm * (.62 * haze + sparkle);

    // The reflected geometry is already mirrored around y=0, including the
    // films. Displace it with the same crests as the reflected starlight.
    vec4 printColor = texture2D(pictures, coords + vec2(offset.x, -offset.y));
    float sheen = (.8 - .26 * abs(ripple)) * smoothstep(.0, .045, down);
    vec3 reflected = air * (1. - printColor.a * sheen) + printColor.rgb * sheen;
    vec3 flow = glints(reflected, ripple, down);
    flow += warm * (.09 * haze + .012 * ripple);

    // A pair of low ripples opens around the bow as the boat moves.
    vec2 bearing = normalize(forward.xz);
    vec2 local = pos - eye.xz;
    float along = dot(local, bearing);
    float across = abs(dot(local, vec2(-bearing.y, bearing.x)));
    float d = across - (2.32 - along) * .52;
    float wake = exp(-abs(d + ripple * .043) * 14.) * smoothstep(.0, .38, across);
    flow += warm * wake * (.022 + .13 * speed) * (.74 + ripple);

    vec3 rgb = inkOnPaper(mix(air, flow, water));
    vec3 paper = vec3(.98, .95, .9);
    if (daylight > 0.) {
      rgb = mix(rgb, dawn(sky, haze, sparkle, water, printColor, ripple, wake), daylight);
    }
    rgb = mix(rgb, mix(vec3(.035), paper, daylight), veil * .94);
    gl_FragColor = vec4(crossingLight(rgb, ray, daylight, 0.), 1.);
  }
`

export function createOpenWater(pictures: Texture) {
  const daylight = { value: 0 }
  const veil = { value: 0 }
  const speed = { value: 0 }
  const water = createWaterPass(fragment, { pictures: { value: pictures }, daylight, veil, speed })
  return { ...water, daylight, veil, speed }
}
