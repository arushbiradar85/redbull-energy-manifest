'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

interface ScrollSyncOptions {
  onProgress?: (progress: number) => void
  onUpdate?: (self: ScrollTrigger) => void
  scroller?: Element | string
}

export function useScrollSync(
  trigger: Element | string,
  options: ScrollSyncOptions = {}
) {
  const { onProgress, onUpdate, scroller = window } = options
  const triggerRef = useRef<ScrollTrigger | null>(null)
  
  useEffect(() => {
    const triggerEl = typeof trigger === 'string' ? document.querySelector(trigger) : trigger
    if (!triggerEl) return
    
    const st = ScrollTrigger.create({
      trigger: triggerEl,
      scroller,
      start: 'top bottom',
      end: 'bottom top',
      scrub: 0.5,
      onUpdate: (self) => {
        onProgress?.(self.progress)
        onUpdate?.(self)
      },
    })
    
    triggerRef.current = st
    
    return () => st.kill()
  }, [trigger, onProgress, onUpdate, scroller])
  
  return triggerRef.current
}