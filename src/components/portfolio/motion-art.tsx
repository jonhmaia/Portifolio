'use client'

import { useEffect, useRef } from 'react'

/**
 * Silent loops play only in view. With reduced motion or data saving, a
 * visitor can still explicitly start a preview using its play button.
 */
export function MotionArt({ loop, still, manual = false }: { loop: string; still?: string; manual?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const video = ref.current
    if (!video) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    // The salon stays hidden behind the corridor until the wall is revealed.
    const salon = video.closest<HTMLElement>('[data-salon]')
    const behind = () => salon?.style.visibility === 'hidden' && !salon.hasAttribute('data-pulling')
    let near = false
    const update = () => {
      if (near && (manual || (!calm.matches && !connection?.saveData)) && !behind()) {
        if (!video.paused) return
        // Join the copy that is already playing, so the last painting does
        // not jump when the corridor hands it over to the wall.
        const twin = [...document.querySelectorAll('video')].find(v => v !== video && v.src === video.src && !v.paused)
        if (twin) video.currentTime = twin.currentTime
        video.play().catch(() => { /* The still stays if autoplay is refused. */ })
      } else video.pause()
    }
    const sight = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; update() })
    const door = new MutationObserver(update)
    sight.observe(video)
    if (salon) door.observe(salon, { attributeFilter: ['style', 'data-pulling'] })
    calm.addEventListener('change', update)
    return () => {
      sight.disconnect()
      door.disconnect()
      calm.removeEventListener('change', update)
      video.pause()
    }
  }, [manual])
  return <video ref={ref} src={loop} poster={still} muted loop playsInline preload="none"
    onPlaying={event => { event.currentTarget.dataset.playing = '' }}
    disablePictureInPicture disableRemotePlayback tabIndex={-1} aria-hidden />
}
