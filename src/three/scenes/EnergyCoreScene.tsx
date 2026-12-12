'use client'

import { useMemo, useRef, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Points, BufferGeometry, BufferAttribute, ShaderMaterial, AdditiveBlending, Color } from 'three'
import { useThreeContext } from '@/three/ThreeProvider'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useThreeStore } from '@/store/threeStore'
import { sceneManager } from '@/three/scenes/SceneManager'
import * as THREE from 'three'
import energyCoreVert from '@/three/shaders/energyCore.vert.glsl?raw'
import energyCoreFrag from '@/three/shaders/energyCore.frag.glsl?raw'

const PARTICLE_COUNT = 50000

interface EnergyCoreSceneProps {
  zoneIndex: number
  scrollProgress: number
  energyLevel: number
  zoneColor: string
}

function EnergyCorePoints({ zoneIndex, scrollProgress, energyLevel, zoneColor }: EnergyCoreSceneProps) {
  const pointsRef = useRef<Points>(null)
  const reducedMotion = useReducedMotion()
  const { scene } = useThree()
  const { renderer } = useThreeStore()
  
  // Generate particle data once
  const geometry = useMemo(() => {
    const geo = new BufferGeometry()
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    const velocities = new Float32Array(PARTICLE_COUNT * 3)
    const sizes = new Float32Array(PARTICLE_COUNT)
    const phases = new Float32Array(PARTICLE_COUNT)
    const colors = new Float32Array(PARTICLE_COUNT * 3)
    
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Spherical distribution with density falloff
      const radius = Math.pow(Math.random(), 0.5) * 2.5
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = radius * Math.cos(phi)
      
      // Random velocities for organic movement
      velocities[i * 3] = (Math.random() - 0.5) * 2
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 2
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 2
      
      // Varied sizes
      sizes[i] = 0.5 + Math.random() * 1.5
      
      // Random phase for desynchronized animation
      phases[i] = Math.random()
      
      // Base colors (warm to cool gradient)
      const hue = Math.random() * 0.15 // Red to orange range
      const sat = 0.5 + Math.random() * 0.5
      const light = 0.4 + Math.random() * 0.4
      const color = new Color().setHSL(hue, sat, light)
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }
    
    geo.setAttribute('position', new BufferAttribute(positions, 3))
    geo.setAttribute('aVelocity', new BufferAttribute(velocities, 3))
    geo.setAttribute('aSize', new BufferAttribute(sizes, 1))
    geo.setAttribute('aPhase', new BufferAttribute(phases, 1))
    geo.setAttribute('aColor', new BufferAttribute(colors, 3))
    
    return geo
  }, [])
  
  const material = useMemo(() => {
    return new ShaderMaterial({
      vertexShader: energyCoreVert,
      fragmentShader: energyCoreFrag,
      uniforms: {
        uTime: { value: 0 },
        uScrollProgress: { value: 0 },
        uEnergyLevel: { value: 0 },
        uZoneIndex: { value: zoneIndex },
        uMouse: { value: [0, 0] },
        uResolution: { value: [window.innerWidth, window.innerHeight] },
        uZoneColor: { value: new Color(zoneColor) },
        uReducedMotion: { value: reducedMotion },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexColors: true,
    })
  }, [zoneIndex, zoneColor, reducedMotion])
  
  // Update uniforms each frame
  useFrame((state, delta) => {
    if (!material) return
    
    const uniforms = material.uniforms
    uniforms['uTime']!.value = state.clock.getElapsedTime()
    uniforms['uScrollProgress']!.value = scrollProgress
    uniforms['uEnergyLevel']!.value = energyLevel
    uniforms['uReducedMotion']!.value = reducedMotion
    uniforms['uResolution']!.value = [
      renderer?.domElement.width || window.innerWidth,
      renderer?.domElement.height || window.innerHeight,
    ]
  })
  
  // Cleanup
  useEffect(() => {
    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [geometry, material])
  
  return <points ref={pointsRef} geometry={geometry} material={material} />
}

export function EnergyCoreScene({ zoneIndex, scrollProgress, energyLevel, zoneColor }: EnergyCoreSceneProps) {
  // Register scene with manager on mount
  useEffect(() => {
    sceneManager.register('energy-core', {
      id: 'energy-core',
      init: async () => {
        // Scene initialization handled by React Three Fiber
        return new THREE.Scene()
      },
      animate: (delta, time, config) => {
        // Animation handled by useFrame
      },
      resize: (width, height) => {
        // Resize handled by Canvas
      },
      dispose: () => {
        // Cleanup handled by useEffect
      },
    })
  }, [])
  
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 50 }}
      gl={{ 
        antialias: true, 
        alpha: true, 
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      }}
      style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}
    >
      <color attach="background" args={['#000000']} />
      <EnergyCorePoints
        zoneIndex={zoneIndex}
        scrollProgress={scrollProgress}
        energyLevel={energyLevel}
        zoneColor={zoneColor}
      />
    </Canvas>
  )
}