'use client'

import { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useThreeStore } from '@/store/threeStore'
import { EnergyCoreScene } from '@/three/scenes/EnergyCoreScene'
import { prefersReducedMotion, supportsWebGL2 } from '@/lib/utils'

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger)

interface ThreeContextValue {
  lenis: Lenis | null
  scrollProgress: number
  setScrollProgress: (progress: number) => void
  registerScrollTrigger: (trigger: ScrollTrigger) => void
  unregisterScrollTrigger: (trigger: ScrollTrigger) => void
}

const ThreeContext = createContext<ThreeContextValue | null>(null)

export function useThreeContext() {
  const context = useContext(ThreeContext)
  if (!context) {
    throw new Error('useThreeContext must be used within ThreeProvider')
  }
  return context
}

interface ThreeProviderProps {
  children: ReactNode
}

// Baseline energy so the core is visible at the top of the page
const BASE_ENERGY = 0.35
// Red Bull yellow (tokens.css --color-red-bull-yellow); THREE.Color cannot parse CSS vars
const ENERGY_CORE_COLOR = '#FFC906'

export function ThreeProvider({ children }: ThreeProviderProps) {
  // Canvas is mounted client-side only (three.js needs DOM/WebGL)
  const [mounted, setMounted] = useState(false)
  const [reducedMotion] = useState(() => prefersReducedMotion())
  const [webgl2Support] = useState(() => supportsWebGL2())
  const [scrollProgress, setScrollProgressState] = useState(0)

  const lenisRef = useRef<Lenis | null>(null)
  const scrollTriggersRef = useRef<Set<ScrollTrigger>>(new Set())
  const scrollProgressRef = useRef(0)
  const animationFrameRef = useRef<number | undefined>(undefined)
  const canvasContainerRef = useRef<HTMLDivElement>(null)

  const {
    setRenderer,
    setScene,
    setCamera,
    setClock,
    setContainer,
    setInitialized,
    setPlaying,
    setReducedMotion: setStoreReducedMotion,
  } = useThreeStore()

  useEffect(() => {
    setMounted(true)
  }, [])

  // Initialize Lenis smooth scroll
  useEffect(() => {
    if (reducedMotion) return

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
    })

    lenisRef.current = lenis

    // Sync Lenis with GSAP ticker
    function raf(time: number) {
      lenis.raf(time)
      animationFrameRef.current = requestAnimationFrame(raf)
    }

    animationFrameRef.current = requestAnimationFrame(raf)

    // Connect Lenis to GSAP ScrollTrigger
    ScrollTrigger.scrollerProxy(document.documentElement, {
      scrollTop(value) {
        if (arguments.length) {
          lenis.scrollTo(Number(value), { immediate: true })
        }
        return window.scrollY
      },
      getBoundingClientRect() {
        return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight }
      },
      pinType: document.documentElement.style.transform ? 'transform' : 'fixed',
    })

    // Refresh ScrollTrigger on Lenis scroll
    lenis.on('scroll', () => {
      ScrollTrigger.update()
    })

    return () => {
      lenis.destroy()
      cancelAnimationFrame(animationFrameRef.current!)
      ScrollTrigger.getAll().forEach((st) => st.kill())
    }
  }, [reducedMotion])

  // Scroll progress tracking (state so consumers re-render; rAF-throttled)
  useEffect(() => {
    let raf = 0
    const update = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0
      scrollProgressRef.current = progress
      setScrollProgressState(progress)
    }
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  const energyLevel = BASE_ENERGY + scrollProgress * (1 - BASE_ENERGY)

  // Context value
  const contextValue: ThreeContextValue = {
    lenis: lenisRef.current,
    scrollProgress,
    setScrollProgress: (progress) => {
      scrollProgressRef.current = progress
      setScrollProgressState(progress)
    },
    registerScrollTrigger: (trigger) => scrollTriggersRef.current.add(trigger),
    unregisterScrollTrigger: (trigger) => scrollTriggersRef.current.delete(trigger),
  }

  return (
    <ThreeContext.Provider value={contextValue}>
      {/* Fixed full-screen WebGL background. Only the 3D scene lives inside
          the R3F <Canvas>; page DOM is a sibling, never a Canvas child. */}
      {mounted && webgl2Support ? (
        <div
          ref={canvasContainerRef}
          id="three-canvas-container"
          className="three-canvas"
          aria-hidden="true"
        >
          <Canvas
            camera={{ position: [0, 0, 5], fov: 50 }}
            dpr={[1, 2]}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
              stencil: false,
            }}
            style={{ width: '100%', height: '100%' }}
            onCreated={({ gl, scene, camera }) => {
              const store = useThreeStore.getState()
              store.setRenderer(gl)
              store.setScene(scene)
              store.setCamera(camera)
              store.setClock(new THREE.Clock())
              store.setContainer(canvasContainerRef.current!)
              store.setInitialized(true)
              store.setPlaying(true)
              setStoreReducedMotion(reducedMotion)
            }}
          >
            <color attach="background" args={['#000000']} />
            <EnergyCoreScene
              zoneIndex={0}
              scrollProgress={scrollProgress}
              energyLevel={energyLevel}
              zoneColor={ENERGY_CORE_COLOR}
            />
          </Canvas>
        </div>
      ) : (
        <div className="three-canvas" aria-hidden="true" />
      )}

      {/* Page content renders as normal DOM, outside the Canvas */}
      {children}
    </ThreeContext.Provider>
  )
}
