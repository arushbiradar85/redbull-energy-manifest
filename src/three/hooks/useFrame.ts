'use client'

import * as THREE from 'three'
import { useFrame as useR3FFrame } from '@react-three/fiber'
import { useThreeStore } from '@/store/threeStore'

export function useFrame(callback: (state: { delta: number; time: number; clock: THREE.Clock }) => void) {
  const clock = useThreeStore((state) => state.clock)
  const isPlaying = useThreeStore((state) => state.isPlaying)
  
  useR3FFrame((state, delta) => {
    if (!isPlaying || !clock) return
    callback({ delta, time: clock.getElapsedTime(), clock })
  })
}