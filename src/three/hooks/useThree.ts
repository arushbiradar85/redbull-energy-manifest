'use client'

import { useThreeStore } from '@/store/threeStore'

export function useThree() {
  return {
    renderer: useThreeStore((state) => state.renderer),
    scene: useThreeStore((state) => state.scene),
    camera: useThreeStore((state) => state.camera),
    clock: useThreeStore((state) => state.clock),
    canvas: useThreeStore((state) => state.canvas),
    container: useThreeStore((state) => state.container),
    isInitialized: useThreeStore((state) => state.isInitialized),
    isPlaying: useThreeStore((state) => state.isPlaying),
    currentScene: useThreeStore((state) => state.currentScene),
    fps: useThreeStore((state) => state.fps),
    reducedMotion: useThreeStore((state) => state.reducedMotion),
    setRenderer: useThreeStore((state) => state.setRenderer),
    setScene: useThreeStore((state) => state.setScene),
    setCamera: useThreeStore((state) => state.setCamera),
    setClock: useThreeStore((state) => state.setClock),
    setCanvas: useThreeStore((state) => state.setCanvas),
    setContainer: useThreeStore((state) => state.setContainer),
    setInitialized: useThreeStore((state) => state.setInitialized),
    setPlaying: useThreeStore((state) => state.setPlaying),
    setCurrentScene: useThreeStore((state) => state.setCurrentScene),
    setReducedMotion: useThreeStore((state) => state.setReducedMotion),
    tick: useThreeStore((state) => state.tick),
    dispose: useThreeStore((state) => state.dispose),
  }
}