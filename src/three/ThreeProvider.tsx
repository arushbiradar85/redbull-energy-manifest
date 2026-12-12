'use client'

import { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useThreeStore } from '@/store/threeStore'
import { sceneManager } from '@/three/scenes/SceneManager'
import { prefersReducedMotion, supportsWebGL2 } from '@/lib/utils'

// Extend Three.js for R3F
// extend(THREE) // R3F auto-extends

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
  fallback?: ReactNode
}

export function ThreeProvider({ children, fallback }: ThreeProviderProps) {
  const [isReady, setIsReady] = useState(false)
  const [reducedMotion] = useState(() => prefersReducedMotion())
  const [webgl2Support] = useState(() => supportsWebGL2())
  
  const lenisRef = useRef<Lenis | null>(null)
  const scrollTriggersRef = useRef<Set<ScrollTrigger>>(new Set())
  const scrollProgressRef = useRef(0)
  const animationFrameRef = useRef<number | undefined>(undefined)
  const canvasContainerRef = useRef<HTMLDivElement>(null)
  
  const { setCanvas, setContainer, setInitialized, setPlaying, tick, setReducedMotion: setStoreReducedMotion } = useThreeStore()
  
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
  
  // Main render loop (sync Three.js with Lenis/GSAP)
  useEffect(() => {
    if (!isReady || reducedMotion) return
    
    const animate = () => {
      const store = useThreeStore.getState()
      if (!store.isPlaying) return
      
      store.tick()
      
      const { clock, scene, camera, renderer } = store
      if (clock && scene && camera && renderer) {
        const delta = clock.getDelta()
        const elapsed = clock.getElapsedTime()
        
        // Update scene manager
        sceneManager.update(delta, elapsed, {
          zoneIndex: 0,
          zoneId: 'athlete',
          scrollProgress: scrollProgressRef.current,
          energyLevel: 0,
          zoneColor: 'var(--energy-core)',
          mousePosition: new THREE.Vector2(),
          viewportSize: new THREE.Vector2(window.innerWidth, window.innerHeight),
          reducedMotion,
          time: elapsed,
        })
        
        renderer.render(scene, camera)
      }
      
      animationFrameRef.current = requestAnimationFrame(animate)
    }
    
    animationFrameRef.current = requestAnimationFrame(animate)
    
    return () => cancelAnimationFrame(animationFrameRef.current!)
  }, [isReady, reducedMotion])
  
  // Scroll progress tracking
  useEffect(() => {
    const updateScrollProgress = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = docHeight > 0 ? scrollTop / docHeight : 0
      scrollProgressRef.current = progress
    }
    
    window.addEventListener('scroll', updateScrollProgress, { passive: true })
    updateScrollProgress()
    
    return () => window.removeEventListener('scroll', updateScrollProgress)
  }, [])
  
  // Context value
  const contextValue: ThreeContextValue = {
    lenis: lenisRef.current,
    scrollProgress: scrollProgressRef.current,
    setScrollProgress: (progress) => { scrollProgressRef.current = progress },
    registerScrollTrigger: (trigger) => scrollTriggersRef.current.add(trigger),
    unregisterScrollTrigger: (trigger) => scrollTriggersRef.current.delete(trigger),
  }
  
  if (!webgl2Support || !isReady) {
    return <div ref={canvasContainerRef} className="three-canvas" role="img" aria-label="Red Bull Energy Manifest visualization" />
  }
  
  return (
    <ThreeContext.Provider value={contextValue}>
      <div
        ref={canvasContainerRef}
        id="three-canvas-container"
        className="three-canvas"
        role="img"
        aria-label="Red Bull Energy Manifest interactive visualization"
      >
        <Canvas
          camera={{ position: [0, 0, 5], fov: 50 }}
          gl={{
            antialias: true,
            alpha: true,
            preserveDrawingBuffer: false,
            powerPreference: 'high-performance',
            stencil: false,
            depth: true,
          }}
          style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}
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
          {/* Scenes rendered by children */}
          {children}
        </Canvas>
      </div>
    </ThreeContext.Provider>
  )
}