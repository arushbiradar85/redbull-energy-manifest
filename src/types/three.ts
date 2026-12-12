// src/types/three.ts
import * as THREE from 'three'
import type { Scene, Camera, Vector2 } from 'three'

export interface ZoneSceneConfig {
  zoneIndex: number
  zoneId: 'athlete' | 'creator' | 'explorer' | 'gamer'
  scrollProgress: number
  energyLevel: number
  zoneColor: string
  mousePosition: Vector2
  viewportSize: Vector2
  reducedMotion: boolean
  time: number
}

export interface SceneModule {
  id: string
  init: (config: ZoneSceneConfig) => Promise<Scene>
  animate: (delta: number, time: number, config: ZoneSceneConfig) => void
  resize: (width: number, height: number, config: ZoneSceneConfig) => void
  dispose: () => void
  onMouseMove?: (x: number, y: number, config: ZoneSceneConfig) => void
  onScroll?: (progress: number, config: ZoneSceneConfig) => void
}

export interface ParticleData {
  position: Float32Array
  velocity: Float32Array
  size: Float32Array
  phase: Float32Array
  color: Float32Array
}

export interface ShaderUniforms {
  uTime: { value: number }
  uScrollProgress: { value: number }
  uEnergyLevel: { value: number }
  uZoneIndex: { value: number }
  uMouse: { value: [number, number] }
  uResolution: { value: [number, number] }
  uZoneColor: { value: THREE.Color }
  uReducedMotion: { value: boolean }
}

export interface EnergyState {
  global: number
  athlete: number
  creator: number
  explorer: number
  gamer: number
  lastUpdated: number
}

export interface ScrollTriggerConfig {
  trigger: Element | string
  start?: string
  end?: string
  scrub?: number | boolean
  pin?: boolean | Element
  pinSpacing?: boolean
  markers?: boolean
  onEnter?: () => void
  onLeave?: () => void
  onEnterBack?: () => void
  onLeaveBack?: () => void
  onUpdate?: (self: ScrollTrigger) => void
}