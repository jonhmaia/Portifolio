import { LinearFilter, LinearMipmapLinearFilter, Texture, TextureLoader, Vector3, VideoTexture } from 'three'

export interface Piece {
  art: string
  loop: string | null
  ratio: number
}

// Vivid pixels weigh more than the paper or the empty space of a cover.
function tintOf(image: CanvasImageSource) {
  const canvas = document.createElement('canvas')
  canvas.width = 12
  canvas.height = 16
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return null
  context.drawImage(image, 0, 0, 12, 16)
  const { data } = context.getImageData(0, 0, 12, 16)
  const sum = new Vector3()
  let total = 0
  for (let i = 0; i < data.length; i += 4) {
    const high = Math.max(data[i], data[i + 1], data[i + 2])
    const weight = ((high - Math.min(data[i], data[i + 1], data[i + 2])) / 255) ** 1.5 * high + 1
    sum.x += data[i] * weight
    sum.y += data[i + 1] * weight
    sum.z += data[i + 2] * weight
    total += weight
  }
  sum.divideScalar(total * 255)
  return sum.multiplyScalar(Math.max(1, .82 / Math.max(sum.x, sum.y, sum.z, .01)))
}

// The image, the moving picture and its reflection share one texture.
export function createMedia(pieces: Piece[], anisotropy: number, wake: () => void, onTint: (i: number, color: string) => void) {
  const loader = new TextureLoader().setCrossOrigin('anonymous')
  const blank = new Texture()
  let gone = false
  const covers = pieces.map(({ art, loop }, index) => {
    let map: Texture | null = null
    let video: HTMLVideoElement | null = null
    let film: VideoTexture | null = null
    let playing = false
    const picture = { value: blank }
    const tint = new Vector3(.7, .64, .54)
    loader.load(art, texture => {
      if (gone) { texture.dispose(); return }
      texture.anisotropy = anisotropy
      map = texture
      if (!film) picture.value = texture
      try {
        const color = tintOf(texture.image as HTMLImageElement)
        if (color) {
          tint.copy(color)
          onTint(index, `rgb(${color.toArray().map(v => Math.round(v * 255)).join(' ')})`)
        }
      } catch { /* An external cover can keep the neutral tint. */ }
      wake()
    })
    return {
      picture, tint,
      get ready() { return picture.value !== blank },
      play(near: boolean) {
        if (!loop || near === playing) return
        playing = near
        if (!near) { video?.pause(); return }
        if (!video) {
          video = document.createElement('video')
          video.crossOrigin = 'anonymous'
          video.muted = video.loop = video.playsInline = true
          video.src = loop
          video.addEventListener('playing', () => {
            if (gone || !video || film) return
            film = new VideoTexture(video)
            film.minFilter = LinearMipmapLinearFilter
            film.magFilter = LinearFilter
            film.generateMipmaps = true
            film.anisotropy = anisotropy
            // Upload the current frame before replacing the still. The next
            // video frame callback may arrive after the river is uncovered.
            film.needsUpdate = true
            picture.value = film
            wake()
          })
        }
        video.play().catch(() => { /* Keep the poster if autoplay is refused. */ })
      },
      dispose() {
        if (video) {
          video.pause()
          video.removeAttribute('src')
          video.load()
        }
        film?.dispose()
        map?.dispose()
      },
    }
  })
  return {
    covers,
    dispose() {
      gone = true
      covers.forEach(cover => cover.dispose())
      blank.dispose()
    },
  }
}
