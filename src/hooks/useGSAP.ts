'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useGSAP(callback: (ctx: gsap.Context) => void, dependencies: unknown[] = []) {
  useEffect(() => {
    const ctx = gsap.context(() => {
      callback(ctx)
    })
    
    return () => ctx.revert()
  }, dependencies)
}