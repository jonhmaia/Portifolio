const clamp = (n: number) => Math.min(1, Math.max(0, n))
const smooth = (n: number) => n * n * (3 - 2 * n)

// Measure in layout coordinates, ignoring the transform left by the last frame.
function centre(frame: HTMLElement, plane: HTMLElement) {
  let x = frame.offsetWidth / 2
  let y = frame.offsetHeight / 2
  for (let node: HTMLElement | null = frame; node && node !== plane; node = node.offsetParent as HTMLElement | null) {
    x += node.offsetLeft
    y += node.offsetTop
  }
  return { x, y }
}

/**
 * The document grid is a second projection of the last wall. Match its
 * final highlighted frame to the camera until the grid can scroll normally.
 */
export function galleryWall(path: HTMLElement, hall: HTMLElement, stage: HTMLElement) {
  const catalog = path.nextElementSibling
  const salon = catalog?.querySelector<HTMLElement>('[data-salon]')
  const plane = salon?.querySelector<HTMLElement>('[data-hanging]')
  const anchor = plane?.querySelector<HTMLElement>('[data-slot="last"] [data-mount]')
  if (!salon || !plane || !anchor) return null

  let width = 0
  let height = 0
  let wallHeight = 0
  let end = { x: 0, y: 0 }
  let scaleAtStart = 1
  let position = -1

  const reset = () => {
    delete path.dataset.projection
    hall.inert = false
    salon.inert = false
    hall.style.removeProperty('--rail-opacity')
    for (const property of ['translate', 'visibility', '--reveal', '--plaster', '--panel', '--labels']) {
      salon.style.removeProperty(property)
    }
    plane.style.removeProperty('transform')
    position = -1
  }

  const measure = (size: number) => {
    width = stage.clientWidth
    height = stage.clientHeight
    wallHeight = salon.offsetHeight * 1.43
    end = centre(anchor, plane)
    scaleAtStart = size * .46 * 802 / 800 / Math.max(1, anchor.offsetWidth)
    // Works closer to the departing frame become visible first.
    plane.querySelectorAll<HTMLElement>('[data-mount]').forEach(mount => {
      const pos = centre(mount, plane)
      const distance = Math.hypot((pos.x - end.x) / width, (pos.y - end.y) / height)
      mount.closest('li')?.style.setProperty('--arrival', String(.25 + .28 * Math.min(distance, 1)))
    })
    position = -1
  }

  const project = (pull: number, scroll: number, side: number, size: number, eye: number) => {
    // Only the inside of the catalogue is pinned. Its section and hash link
    // stay at the real document position, including on a history restoration.
    const p = smooth(clamp(pull))
    const zoom = 1 + (scaleAtStart - 1) * (1 - p)
    const x = (end.x - width / 2) * p
    const y = (end.y - height / 2) * p - (eye + .05) * size * (1 - p)
    const ratio = zoom / scaleAtStart
    if (p !== position) {
      position = p
      hall.inert = p > .08
      salon.inert = p < .87
      hall.style.setProperty('--rail-opacity', String(1 - smooth(clamp(p * 10))))
      salon.style.visibility = p ? 'visible' : 'hidden'
      salon.style.setProperty('--reveal', String(p))
      // Start with the same physical panel as the last stop. The pilasters
      // move out to the edges as the surrounding wall comes into view.
      const panel = size * ratio * 802 / 800
      const inset = 1 - smooth(clamp((p - .095) / .32))
      const left = (width / 2 + x - panel / 2) * inset
      const top = (height / 2 + y - panel * .45) * inset - .114 * wallHeight * (1 - inset)
      const sx = 1 + (panel / width - 1) * inset
      const sy = 1 + (panel / wallHeight - 1) * inset
      salon.style.setProperty('--panel', `translate3d(${left}px,${top}px,0) scale(${sx},${sy})`)
      salon.style.setProperty('--plaster', String(smooth(clamp((p - .06) / .035))))
      salon.style.setProperty('--labels', String(smooth(clamp((p - .54) / .44))))
      if (!p || p === 1) plane.style.removeProperty('transform')
    }
    salon.style.translate = p && scroll < 1 ? '0 ' + ((scroll - 1) * height) + 'px' : ''
    if (!p) return null

    if (p < 1) {
      plane.style.transform = `translate3d(${width / 2 + x - end.x * zoom}px,${height / 2 + y - end.y * zoom}px,0) scale(${zoom})`
    }

    return { ratio, pan: side * x / (size * ratio), eye: -.05 - y / (size * ratio) }
  }

  return { plane, measure, project, reset }
}
