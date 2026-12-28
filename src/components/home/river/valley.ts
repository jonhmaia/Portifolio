import {
  BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, MirroredRepeatWrapping, PlaneGeometry,
  Scene, ShaderMaterial, Vector4, type IUniform, type Texture,
} from 'three'
import { buildBridge } from './bridge'

export function smooth(a: number, b: number, s: number) {
  const t = Math.max(0, Math.min(1, (s - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// All distances in metres downstream. Both banks and the camera use this
// centre line, with a straight reach between the bridge abutments.
export function channel(s: number) {
  return 3.35 * Math.sin(.147 * (s - 3)) * (1 - smooth(31, 58, s))
    - 4 * smooth(68, 87, s) + 6.1 * smooth(86, 112, s) - 8 * smooth(111, 134, s)
}

function edge(s: number, side: number) {
  const bay = side > 0 ? 9 * smooth(96, 115, s) * (1 - smooth(122, 135, s)) : 0
  return channel(s) + side * (6.7 + .66 * Math.sin(s * .46 + side) + 1.4 * Math.sin(s * .19) + bay)
}

const vertexShader = /* glsl */ `
  varying vec2 coords;
  varying vec3 world;
  void main() {
    coords = uv;
    world = (modelMatrix * vec4(position, 1.)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
  }
`

const wash = /* glsl */ `
  uniform bool daylight;
  varying vec2 coords;
  varying vec3 world;
  vec3 haze(vec3 color) {
    if(world.y < -.01) discard;
    float d = distance(cameraPosition, world);
    if (daylight) {
      // Keep the strokes of the original print, from cool ink in the
      // foreground through sunlit leaves to pale, distant riverbanks.
      float tone = dot(color, vec3(.34, .55, .11));
      vec3 shade = mix(vec3(.105, .19, .215), vec3(.51, .61, .59), smoothstep(.015, .24, tone));
      vec3 lit = mix(shade, vec3(1., .935, .78), smoothstep(.2, .86, tone));
      lit += (color - tone) * .56;
      float distanceFog = smoothstep(6., 58., d);
      vec3 air = mix(vec3(1., .93, .795), vec3(.74, .82, .85), smoothstep(.0, 14., world.y));
      return mix(lit, air, .08 + .83 * distanceFog);
    }
    float fog = smoothstep(9., 83., d);
    vec3 mist = vec3(.60,.54,.47) * (1.-.72*smoothstep(0., 16.,world.y));
    return mix(color,mist,fog*.8);
  }
`

// A curved backdrop keeps the horizon fixed as the view turns with the river.
function horizon(map: Texture, daylight: IUniform<boolean>) {
  map.wrapS = MirroredRepeatWrapping
  const dome = new PlaneGeometry(1, 1, 96)
  const position = dome.getAttribute('position')
  for (let i = 0; i < position.count; i++) {
    const angle = position.getX(i) * 3.9
    position.setXYZ(i, 203 * Math.sin(angle), 260 * (position.getY(i) + .5) - 2, -203 * Math.cos(angle))
  }
  return new Mesh(dome, new ShaderMaterial({
    side: DoubleSide, uniforms: { art: { value: map }, daylight },
    // Place the painted moon at a fixed point in the sky. Project its disc
    // separately so the curvature of the backdrop never stretches it.
    vertexShader: `
      varying vec2 coords;
      varying vec3 lunar;
      void main() {
        coords = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        vec4 moon = projectionMatrix * modelViewMatrix * vec4(43., 81., -198., 1.);
        vec2 scale = vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
        lunar = vec3((gl_Position.xy - gl_Position.w * moon.xy / moon.w) / (scale*.095), gl_Position.w);
      }
    `,
    fragmentShader: `
      varying vec2 coords;
      varying vec3 lunar;
      uniform sampler2D art;
      uniform bool daylight;
      void main(){
        vec2 uv = vec2(coords.x * 1.36 - .18, coords.y);
        vec2 center = vec2(.5747,.4055);
        float spot = length((uv-center)*vec2(2.,1.));
        vec3 sky = mix(texture2D(art,uv+vec2(.05,.013)).rgb, texture2D(art,uv).rgb, smoothstep(.022,.057,spot));
        vec2 local = lunar.xy/lunar.z;
        float d = length(local);
        vec3 disc = texture2D(art, center + local * vec2(.0079,.0158)).rgb;
        if (daylight) {
          // Light the existing ridgelines through the painted mist. The
          // solar disc shares the moon's projection in the mirror pass.
          vec3 high = mix(vec3(.98, .818, .68), vec3(.47, .642, .74), smoothstep(.26, .53, uv.y));
          vec3 air = mix(vec3(.48, .605, .66), high, smoothstep(.18, .39, uv.y));
          float mist = smoothstep(.055, .8, sky.r);
          sky = mix(air, vec3(1., .962, .845), mist);
          sky = mix(sky, vec3(1., .853, .642), .68 * exp(-.38 * d * d));
          disc = vec3(.95, .82, .66) + disc * vec3(.1, .17, .27);
          gl_FragColor = vec4(mix(disc, sky, smoothstep(.98, 1.01, d)), 1.);
          return;
        }
        sky += vec3(.28,.23,.17) * exp(-4.*abs(d-1.));
        gl_FragColor = vec4(mix(disc*1.18, sky, smoothstep(.98,1.01,d)), 1.);
      }
    `,
  }))
}

function terrain(side: number, noiseMap: Texture, daylight: IUniform<boolean>) {
  const points: number[] = []
  const faces: number[] = []
  const steps = 24
  for (let i = 0; i < 333; i++) {
    const s = i * .5 - 5
    const nearBridge = 1 - smooth(3.8, 8, Math.abs(s - 65))
    for (let j = 0; j < steps; j++) {
      const t = j * .8
      const humps = .54 + .21 * Math.sin(s * .23 + side * t * .36) + .12 * Math.cos(s * .67 + side)
      const mass = Math.pow(t, .86) * humps + .16 * Math.sin(t * 6.3 + s * 2)
      const height = mass + nearBridge * smooth(0, 2, t) * 1.75
      points.push(edge(s, side) + side * t, j ? Math.max(.06, height) : 0, -s)
      const a = i * steps + j
      if (i && j) faces.push(a - 1, a, a - steps, a - 1, a - steps, a - steps - 1)
    }
  }
  const bank = new BufferGeometry()
  bank.setAttribute('position', new Float32BufferAttribute(points, 3))
  bank.setIndex(faces)
  return new Mesh(bank, new ShaderMaterial({
    vertexShader, side: DoubleSide,
    uniforms: { ink: { value: noiseMap }, daylight },
    fragmentShader: wash + `
      uniform sampler2D ink;
      void main(){
        vec3 normal = normalize(cross(dFdx(world),dFdy(world)));
        float light = max(0.,dot(normal,normalize(vec3(.17,.55,-.82))));
        vec2 q = vec2(world.x + world.z * .82, world.y*1.5 - world.z*.21);
        float rough = texture2D(ink, q * .028).r;
        float grain = texture2D(ink, q * .12 + rough*.018).r;
        float ridge = smoothstep(.52,.88,rough*.6 + grain*.4);
        float stone = .048 + .027*grain + ridge*(.065 + .27*light) + .064*light*light;
        gl_FragColor = vec4(haze(stone * vec3(1.,.93,.84)),1.);
      }
    `,
  }))
}

// Subrectangles of the painted atlas, measured to the rock's waterline.
const sprites = [
  [18, 20, 764, 530], [786, 20, 1528, 530], [20, 636, 745, 952], [784, 590, 1520, 952],
  [0, 0, 1536, 1005],
]

export function buildValley(scene: Scene, [sky, forest, house]: Texture[], noiseMap: Texture, daylight: IUniform<boolean>) {
  const hills = horizon(sky, daylight)
  scene.add(hills, terrain(-1, noiseMap, daylight), terrain(1, noiseMap, daylight))
  buildBridge(scene, daylight)

  const art = sprites.map(([left, top, right, bottom], i) => {
    const geometry = new PlaneGeometry(1, (bottom - top) / (right - left))
    geometry.translate(0, .5 * (bottom - top) / (right - left), 0)
    const material = new ShaderMaterial({
      side: DoubleSide, vertexShader,
      uniforms: {
        daylight,
        page: { value: i === 4 ? house : forest },
        area: { value: new Vector4(left / 1536, 1 - bottom / 1024, (right-left) / 1536, (bottom-top) / 1024) },
      },
      fragmentShader: wash + `
        uniform vec4 area;
        uniform sampler2D page;
        void main() {
          vec4 color = texture2D(page,area.xy + coords * area.zw);
          if(color.a < .38) discard;
          gl_FragColor = vec4(haze(color.rgb),1.);
        }
      `,
    })
    return { geometry, material }
  })

  function place(i: number, x: number, s: number, width: number, turn = 0, flip = false, y = -.035) {
    const piece = new Mesh(art[i].geometry, art[i].material)
    piece.scale.set(flip ? -width : width, width, 1)
    piece.position.set(x, y, -s)
    piece.rotation.y = turn
    scene.add(piece)
  }

  let seed = 33
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (const side of [-1, 1]) {
    for (let s = 5; s < 154; s += 3 + rand() * 3.5) {
      const x = edge(s, side)
      if (Math.abs(s - 65) < 4 || (side > 0 && s > 115 && s < 130)) continue
      // Scatter the small shore plants independently of the treeline.
      place(2, x + side * .43, s, 2 + rand() * 3.5, -side * (.45 + rand() * .58), rand() < .5)
      if (s < 107 || side < 0 || s > 128) {
        const width = 5 + rand() * 6
        place(rand() > .52 ? 1 : 3, x + side * width * .28, s + 1.6, width, -.38 * side, side < 0, -.12)
      }
    }
    for (let s = 7; s < 150; s += 6 + rand() * 8) {
      const w = 14 + rand() * 11
      place(1, edge(s, side) + side * 9.1, s, w, -.44 * side, side < 0, .9)
    }
  }
  place(0, -2.56, 11, 11.6, .09)
  place(0, edge(39, 1), 39, 8.7, -.36, true)
  place(0, -7.5, 59, 10.8, .24)
  place(0, edge(78, 1) - .1, 78, 10, -.47, true)
  place(0, edge(100, -1) + .5, 100, 11.2, .3)
  place(0, -6, 128, 12, .35)
  place(4, 8, 125, 13, -.28)
  place(2, 12.6, 121, 4, -.7)
  place(2, 14.6, 116, 5, -.91, true)
  place(3, 17.9, 123, 10, -.7)
  place(3, 1.5, 126, 5.9, .2)
  return hills
}
