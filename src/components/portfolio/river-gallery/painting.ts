import { DoubleSide, ShaderMaterial, Vector4, type Texture, type Vector3 } from 'three'

export function painting(picture: { value: Texture }, tint: Vector3, ink: Texture, mirror: { value: boolean }, sky: boolean) {
  const uniforms = {
    picture, mirror, ink: { value: ink }, tint: { value: tint }, sky: { value: sky },
    target: { value: new Vector4() }, lift: { value: 0 }, hover: { value: 0 },
    opacity: { value: 0 }, focus: { value: 0 }, loaded: { value: 0 },
  }
  const material = new ShaderMaterial({
    uniforms, transparent: true, depthTest: false, depthWrite: false, side: DoubleSide, forceSinglePass: true,
    vertexShader: /* glsl */`
      uniform vec4 target;
      uniform float lift;
      uniform bool sky, mirror;
      varying vec2 coords;
      varying float freeEdge;
      void main() {
        coords = uv;
        vec4 world = modelMatrix * vec4(position, 1.);
        if (mirror) world.y = -world.y;
        vec3 place = (viewMatrix * world).xyz;
        // Lift a print from the water by the top edge. A suspended print
        // unfurls in the opposite direction, ending flat in the reading view.
        float late = sky ? uv.y : 1. - uv.y;
        float t = mirror ? 0. : clamp(lift * 1.42 - late * .42, 0., 1.);
        freeEdge = t*t*t*(t*(t*6. - 15.) + 10.);
        vec3 hand = vec3(target.xy + position.xy * target.zw, -2.);
        // Interpolate in projected space so that the distant edge travels
        // with the near one even when opening a piece far down the river.
        vec3 p = mix(place * (2. / max(.1, -place.z)), hand, freeEdge);
        p.z += sin(freeEdge * 3.14159) * .16;
        gl_Position = projectionMatrix * vec4(p, 1.);
      }
    `,
    fragmentShader: /* glsl */`
      uniform sampler2D picture, ink;
      uniform vec3 tint;
      uniform float opacity, focus, loaded, hover, lift;
      uniform bool mirror;
      varying vec2 coords;
      varying float freeEdge;
      void main() {
        vec3 rgb = mix(tint * .24, texture2D(picture, coords).rgb, loaded);
        // The distant works pick up the valley's ink and mist. The open
        // project always uses the original colours and the complete frame.
        float luma = dot(rgb, vec3(.299,.587,.114));
        vec3 wash = vec3(1., .92, .81) * (.13 + luma * .68);
        float strength = max(focus, hover);
        rgb = mix(wash, rgb, .38 + .62 * strength);
        vec2 edge = min(coords, 1. - coords) / max(fwidth(coords), vec2(.00001));
        float rim = min(edge.x, edge.y);
        float grain = texture2D(ink, coords * vec2(1.8, 1.)).r;
        float fiber = 1. - smoothstep(.3, 1.4 + 1.7 * grain + hover, rim);
        vec3 paper = mix(vec3(1.,.93,.81), tint, .23 + .3 * hover);
        rgb = mix(rgb, paper, fiber * (.48 + .4 * grain) * (1. - freeEdge));
        gl_FragColor = vec4(rgb, mirror ? opacity * (1. - lift) : opacity);
      }
    `,
  })
  return { material, uniforms }
}
