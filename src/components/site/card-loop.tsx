'use client'

import { useLayoutEffect, useRef, useSyncExternalStore } from 'react'

import { withBasePath } from '@/lib/base-path'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function prefersReducedMotion() {
  return window.matchMedia(reducedMotionQuery).matches
}

export function CardLoop({ src, poster, alt }: { src: string; poster: string; alt: string }) {
  const reduceMotion = useSyncExternalStore(subscribe, prefersReducedMotion, () => true)
  const frame = 'absolute inset-0 size-full object-contain object-center'
  const mediaSrc = withBasePath(src)
  const mediaPoster = withBasePath(poster)

  const videoRef = useRef<HTMLVideoElement>(null)
  useLayoutEffect(() => {
    const video = videoRef.current
    if (!video) return
    // React sets the muted property and omits the attribute. iOS needs the attribute.
    video.defaultMuted = true
    video.muted = true
    video.setAttribute('muted', '')
  }, [reduceMotion])

  if (reduceMotion) {
    return <img src={mediaPoster} alt={alt} className={frame} />
  }

  return (
    <video
      ref={videoRef}
      autoPlay
      muted
      loop
      playsInline
      preload="none"
      poster={mediaPoster}
      aria-label={alt}
      className={frame}
    >
      <source src={mediaSrc} type="video/mp4" />
    </video>
  )
}
