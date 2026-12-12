import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { Scene, WebGLRenderer, Camera, Clock } from 'three'

interface ThreeState {
  // Core Three.js instances
  renderer: WebGLRenderer | null
  scene: Scene | null
  camera: Camera | null
  clock: Clock | null
  
  // Canvas reference
  canvas: HTMLCanvasElement | null
  container: HTMLDivElement | null
  
  // State
  isInitialized: boolean
  isPlaying: boolean
  currentScene: string | null
  previousScene: string | null
  
  // Performance
  fps: number
  frameCount: number
  lastFrameTime: number
  
  // Reduced motion
  reducedMotion: boolean
  
  // Actions
  setRenderer: (renderer: WebGLRenderer) => void
  setScene: (scene: Scene) => void
  setCamera: (camera: Camera) => void
  setClock: (clock: Clock) => void
  setCanvas: (canvas: HTMLCanvasElement) => void
  setContainer: (container: HTMLDivElement) => void
  setInitialized: (value: boolean) => void
  setPlaying: (value: boolean) => void
  setCurrentScene: (sceneId: string) => void
  updateFPS: (fps: number) => void
  tick: () => void
  setReducedMotion: (value: boolean) => void
  
  // Cleanup
  dispose: () => void
}

export const useThreeStore = create<ThreeState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    renderer: null,
    scene: null,
    camera: null,
    clock: null,
    canvas: null,
    container: null,
    isInitialized: false,
    isPlaying: false,
    currentScene: null,
    previousScene: null,
    fps: 60,
    frameCount: 0,
    lastFrameTime: performance.now(),
    reducedMotion: false,
    
    // Actions
    setRenderer: (renderer) => set({ renderer }),
    setScene: (scene) => set({ scene }),
    setCamera: (camera) => set({ camera }),
    setClock: (clock) => set({ clock }),
    setCanvas: (canvas) => set({ canvas }),
    setContainer: (container) => set({ container }),
    setInitialized: (isInitialized) => set({ isInitialized }),
    setPlaying: (isPlaying) => set({ isPlaying }),
    setCurrentScene: (currentScene) => set((state) => ({
      previousScene: state.currentScene,
      currentScene,
    })),
    updateFPS: (fps) => set({ fps }),
    setReducedMotion: (reducedMotion) => set({ reducedMotion }),
    
    tick: () => {
      const { clock, lastFrameTime, frameCount } = get()
      if (!clock) return
      
      const now = performance.now()
      const delta = (now - lastFrameTime) / 1000
      const fps = 1 / delta
      
      set({
        lastFrameTime: now,
        frameCount: frameCount + 1,
        fps: Math.round(fps),
      })
    },
    
    dispose: () => {
      const { renderer, scene, canvas } = get()
      
      if (renderer) {
        renderer.dispose()
        renderer.forceContextLoss()
      }
      
      if (scene) {
        scene.traverse((object) => {
          const obj = object as { geometry?: { dispose: () => void }; material?: { dispose: () => void } | { dispose: () => void }[]; texture?: { dispose: () => void } }
          if (obj.geometry) obj.geometry.dispose()
          if (obj.material) {
            if (Array.isArray(obj.material)) {
              obj.material.forEach((m) => m.dispose())
            } else {
              obj.material.dispose()
            }
          }
          if (obj.texture) obj.texture.dispose()
        })
        scene.clear()
      }
      
      if (canvas) {
        canvas.remove()
      }
      
      set({
        renderer: null,
        scene: null,
        camera: null,
        clock: null,
        canvas: null,
        container: null,
        isInitialized: false,
        isPlaying: false,
        currentScene: null,
        previousScene: null,
      })
    },
  }))
)

// Selectors for performance
export const useRenderer = () => useThreeStore((state) => state.renderer)
export const useScene = () => useThreeStore((state) => state.scene)
export const useCamera = () => useThreeStore((state) => state.camera)
export const useClock = () => useThreeStore((state) => state.clock)
export const useCanvas = () => useThreeStore((state) => state.canvas)
export const useIsInitialized = () => useThreeStore((state) => state.isInitialized)
export const useIsPlaying = () => useThreeStore((state) => state.isPlaying)
export const useCurrentScene = () => useThreeStore((state) => state.currentScene)
export const useFPS = () => useThreeStore((state) => state.fps)
export const useReducedMotion = () => useThreeStore((state) => state.reducedMotion)