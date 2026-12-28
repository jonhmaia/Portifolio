import {
  AdditiveBlending, BoxGeometry, DoubleSide, Float32BufferAttribute, Mesh,
  PlaneGeometry, Scene, ShaderMaterial, type IUniform,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Local x spans the banks. z runs along the seven metres of shaded water.
export function buildBridge(scene: Scene, daylight: IUniform<boolean>) {
  const pieces: BoxGeometry[] = []
  function beam(x: number, y: number, z: number, width: number, height: number, depth: number, roll = 0, value = 1) {
    const block = new BoxGeometry(width, height, depth)
    block.rotateZ(roll)
    block.translate(x, y, z - 65)
    block.setAttribute('tone', new Float32BufferAttribute(new Array(block.attributes.position.count).fill(value), 1))
    pieces.push(block)
  }

  const deck = (x: number) => 3.3 - .024 * x * x
  // The floorboards face across the arch, with curved girders on either side.
  for (let i = -19; i <= 19; i++) {
    const x = i * .5
    const roll = Math.atan(-.048 * x)
    beam(x, deck(x), 0, .51 / Math.cos(roll), .18, 7.6, roll)
    for (const z of [-3.55, -1.76, 0, 1.76, 3.55]) {
      beam(x, deck(x) - .31, z, .54 / Math.cos(roll), .49, .27, roll)
    }
  }
  for (let i = -9; i <= 9; i++) {
    beam(i, deck(i) - .18, 0, .18, .2, 7.65)
  }

  for (const sign of [-1, 1]) {
    const z = sign * 3.5
    for (let i = -6; i <= 6; i++) {
      const x = i * 1.5
      beam(x, deck(x) + .5, z, .16, 1.55, .16)
      beam(x, deck(x) + 1.3, z, .21, .065, .21, 0, 2)
      if (i === 6) continue
      const roll = Math.atan(-.048 * (x + .75))
      for (const y of [.45, 1.04]) {
        beam(x + .75, deck(x + .75) + y, z, 1.54 / Math.cos(roll), .117, .113, roll)
      }
    }
    // Long footings, paired piers and diagonal braces leave a clear span.
    for (const x of [3.48 * sign, 7.28 * sign]) {
      beam(x, .13, 0, 1.06, .32, 8.1, 0, .84)
      beam(x, .36, 0, .85, .19, 7.9)
      for (const z of [-3.52, 0, 3.52]) {
        const h = deck(x) - .45
        beam(x, h / 2, z, .46, h, .51)
        beam(x, .53, z, .57, .18, .61)
        beam(x, h - .3, z, .6, .18, .7)
        beam(x - .61 * sign, h - .55, z, 1.82, .19, .24, -.78 * sign)
      }
      beam(x, deck(x) - .64, 0, .5, .25, 7.9)
    }

    for (const z of [-4.04, 4.04]) {
      const x = sign * 3.47
      beam(x, 2.02, z, .34, .54, .34, 0, -1)
      beam(x, 2.34, z, .54, .11, .54)
      beam(x, 1.72, z, .41, .08, .41)
      beam(x, 2.49, z, .05, .3, .06)
      for (const dx of [-.163, .163]) beam(x + dx, 2, z, .04, .6, .37)
      beam(x, 2.01, z, .37, .026, .37)
      const glow = new Mesh(new PlaneGeometry(3.6, 3.6), new ShaderMaterial({
        uniforms: { daylight },
        transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
        vertexShader: `
          varying vec2 v;
          void main(){
            v=uv;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }
        `,
        fragmentShader: `
          varying vec2 v;
          uniform bool daylight;
          void main(){
            if (daylight) discard;
            float d = length(v-.5);
            gl_FragColor = vec4(1.,.65,.27,.48*pow(max(0.,1.-d*2.),5.));
          }
        `,
      }))
      glow.position.set(x, 2, z - 65 + .22)
      scene.add(glow)
    }
  }

  // Batch the joinery into a single static mesh. Broken highlights run
  // along each piece of timber, leaving the shaded underside nearly black.
  const bridge = new Mesh(mergeGeometries(pieces), new ShaderMaterial({
    uniforms: { daylight },
    vertexShader: `
      attribute float tone;
      varying float ink;
      varying vec3 n, p;
      varying vec2 v;
      void main(){
        p=position; v=uv; ink=tone; n=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      uniform bool daylight;
      varying float ink;
      varying vec3 n, p;
      varying vec2 v;
      float grit(vec2 u) {return fract(sin(dot(u,vec2(36.45,124.43)))*4873.19);}
      void main(){
        if(p.y < 0.) discard;
        float fiber=grit(floor(vec2(p.x*3.+p.z*4.,p.y*118.+p.x*11.)));
        float light=clamp(.2 + dot(n,normalize(vec3(-.3,1.,.22))),0.,1.);
        float edge=min(min(v.x,1.-v.x),min(v.y,1.-v.y));
        float dry=(1.-smoothstep(.0,.042,edge))*fiber;
        float wood=.044 + (.1+fiber*.18)*light*light + dry*(.12+.56*light);
        vec3 c = ink < 0. ? vec3(1.,.88,.63) : vec3(1.,.89,.74)*wood*ink;
        float mist=smoothstep(9.,83.,distance(cameraPosition,p));
        if (daylight) {
          vec3 timber = mix(vec3(.285,.233,.189), vec3(.89,.72,.51), .23*fiber + .56*light + .25*dry);
          c = ink < 0. ? vec3(.98,.87,.68) : timber * clamp(ink,.84,1.14);
          gl_FragColor=vec4(mix(c,vec3(.98,.92,.8),smoothstep(6.,58.,distance(cameraPosition,p))*.89),1.);
          return;
        }
        gl_FragColor=vec4(mix(c,vec3(.58,.51,.44),.8*mist),1.);
      }
    `,
  }))
  scene.add(bridge)
  for (const piece of pieces) piece.dispose()
}
