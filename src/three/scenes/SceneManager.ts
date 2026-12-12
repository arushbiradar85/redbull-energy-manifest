import { Scene, WebGLRenderer, Camera, Clock, PerspectiveCamera, Vector2 } from 'three'
import { useThreeStore } from '@/store/threeStore'
import type { ZoneSceneConfig } from '@/types/three'

interface SceneModule {
  id: string
  init: (config: ZoneSceneConfig) => Promise<Scene>
  animate: (delta: number, time: number, config: ZoneSceneConfig) => void
  resize: (width: number, height: number, config: ZoneSceneConfig) => void
  dispose: () => void
  onMouseMove?: (x: number, y: number, config: ZoneSceneConfig) => void
  onScroll?: (progress: number, config: ZoneSceneConfig) => void
}

class SceneManager {
  private scenes: Map<string, SceneModule> = new Map()
  private currentScene: SceneModule | null = null
  private transitionProgress: number = 0
  private isTransitioning: boolean = false
  
  register(id: string, module: SceneModule): void {
    this.scenes.set(id, module)
  }
  
  async switchScene(
    sceneId: string,
    config: ZoneSceneConfig,
    onProgress?: (progress: number) => void
  ): Promise<void> {
    const nextScene = this.scenes.get(sceneId)
    if (!nextScene) {
      console.warn(`Scene "${sceneId}" not registered`)
      return
    }
    
    const store = useThreeStore.getState()
    const previousScene = this.currentScene
    
    // Start transition
    this.isTransitioning = true
    this.transitionProgress = 0
    store.setCurrentScene(sceneId)
    
    // Initialize next scene
    const nextSceneInstance = await nextScene.init(config)
    
    // Animate transition
    await this.animateTransition(previousScene, nextScene, config, onProgress)
    
    // Cleanup previous scene
    if (previousScene) {
      previousScene.dispose()
    }
    
    // Commit new scene
    this.currentScene = nextScene
    store.setScene(nextSceneInstance)
    this.isTransitioning = false
    this.transitionProgress = 1
  }
  
  private async animateTransition(
    from: SceneModule | null,
    to: SceneModule,
    config: ZoneSceneConfig,
    onProgress?: (progress: number) => void
  ): Promise<void> {
    return new Promise((resolve) => {
      const duration = 800 // ms
      const startTime = performance.now()
      
      const animate = () => {
        const elapsed = performance.now() - startTime
        const progress = Math.min(elapsed / duration, 1)
        const eased = this.easeInOutCubic(progress)
        
        this.transitionProgress = eased
        onProgress?.(eased)
        
        if (progress < 1) {
          requestAnimationFrame(animate)
        } else {
          resolve()
        }
      }
      
      requestAnimationFrame(animate)
    })
  }
  
  private easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  }
  
  update(delta: number, time: number, config: ZoneSceneConfig): void {
    if (this.currentScene) {
      this.currentScene.animate(delta, time, config)
    }
  }
  
  resize(width: number, height: number, config: ZoneSceneConfig): void {
    if (this.currentScene) {
      this.currentScene.resize(width, height, config)
    }
  }
  
  onMouseMove(x: number, y: number, config: ZoneSceneConfig): void {
    if (this.currentScene?.onMouseMove) {
      this.currentScene.onMouseMove(x, y, config)
    }
  }
  
  onScroll(progress: number, config: ZoneSceneConfig): void {
    if (this.currentScene?.onScroll) {
      this.currentScene.onScroll(progress, config)
    }
  }
  
  getCurrentSceneId(): string | null {
    return this.currentScene?.id || null
  }
  
  isSceneTransitioning(): boolean {
    return this.isTransitioning
  }
  
  getTransitionProgress(): number {
    return this.transitionProgress
  }
  
  dispose(): void {
    this.scenes.forEach((scene) => scene.dispose())
    this.scenes.clear()
    this.currentScene = null
  }
}

export const sceneManager = new SceneManager()