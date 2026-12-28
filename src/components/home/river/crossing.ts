import type { PerspectiveCamera } from 'three'

export interface RiverShot {
  canvas: HTMLCanvasElement
  draw: () => void
  hold?: AbortSignal
}

// Both renderers look down at the same patch of river at the route change.
export const crossing = {
  home: null as RiverShot | null,
  depth: 0,
  time: 0,
}

export function dipCamera(camera: PerspectiveCamera) {
  const t = crossing.depth
  if (!t) return
  // Keep the moon in view even in a narrow portrait crop.
  const closeUp = 58 + 16 * Math.max(0, 1 - camera.aspect)
  camera.fov += (closeUp - camera.fov) * t
  camera.position.y += (.82 - camera.position.y) * t
  camera.rotation.reorder('YXZ')
  camera.rotation.x += (-.68 - camera.rotation.x) * t
}
