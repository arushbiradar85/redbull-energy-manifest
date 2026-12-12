'use client'

import { createContext, useContext, useReducer, ReactNode, useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import styles from './GlobalEnergyMeter.module.css'

interface GlobalEnergyMeterProps {
  value?: number
  max?: number
  showLabel?: boolean
  compact?: boolean
}

export function GlobalEnergyMeter({ value = 0, max = 100, showLabel = true, compact = false }: GlobalEnergyMeterProps) {
  const [animatedValue, setAnimatedValue] = useState(0)
  const [milestones, setMilestones] = useState<number[]>([])
  
  // Animate value changes
  useEffect(() => {
    const target = Math.min(Math.max(value, 0), max)
    const duration = 1500
    const start = animatedValue
    const startTime = performance.now()
    
    const animate = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3) // easeOutCubic
      setAnimatedValue(start + (target - start) * eased)
      
      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }
    
    requestAnimationFrame(animate)
  }, [value, max, animatedValue])
  
  // Check for milestones
  useEffect(() => {
    const milestoneThresholds = [25, 50, 75, 100, 150, 200, 300, 500, 1000]
    const newMilestones = milestoneThresholds.filter(
      (m) => value >= m && !milestones.includes(m)
    )
    
    if (newMilestones.length > 0) {
      setMilestones((prev) => [...prev, ...newMilestones])
      // Dispatch custom event for global notification
      window.dispatchEvent(new CustomEvent('energy:milestone', { detail: { milestones: newMilestones } }))
    }
  }, [value, milestones])
  
  const percentage = (animatedValue / max) * 100
  
  return (
    <div
      className={cn(styles['meter'], compact && styles['compact'])}
      role="progressbar"
      aria-valuenow={Math.round(animatedValue)}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={showLabel ? 'Global energy level' : undefined}
    >
      {!compact && showLabel && (
        <div className={styles['label']}>
          <span className={styles['labelText']}>GLOBAL ENERGY</span>
          <span className={styles['labelValue']} style={{ '--meter-color': 'var(--energy-core)' } as React.CSSProperties}>
            {Math.round(animatedValue).toLocaleString()}
          </span>
        </div>
      )}
      
      <div className={styles['track']}>
        <div
          className={styles['fill']}
          style={{
            width: `${percentage}%`,
            '--meter-color': 'var(--energy-core)',
          } as React.CSSProperties}
        >
          <div className={styles['glow']} aria-hidden="true" />
        </div>
        
        {/* Milestone markers */}
        <div className={styles['markers']} aria-hidden="true">
          {[25, 50, 75, 100].map((m) => (
            <div
              key={m}
              className={cn(styles['marker'], animatedValue >= m && styles['markerReached'])}
              style={{ left: `${m}%` } as React.CSSProperties}
            />
          ))}
        </div>
      </div>
      
      {!compact && (
        <div className={styles['milestones']} aria-live="polite" aria-atomic="true">
          {milestones.slice(-3).map((m) => (
            <span
              key={m}
              className={styles['milestoneToast']}
            >
              🎉 Milestone: {m}% energy reached!
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

// Global energy provider for app-wide state
interface EnergyState {
  global: number
  athlete: number
  creator: number
  explorer: number
  gamer: number
  lastUpdated: number
}

type EnergyAction =
  | { type: 'ADD_GLOBAL'; payload: number }
  | { type: 'SET_ZONE'; payload: { zone: keyof Omit<EnergyState, 'global' | 'lastUpdated'>; value: number } }
  | { type: 'SYNC'; payload: EnergyState }
  | { type: 'DECAY'; payload: number }

const initialState: EnergyState = {
  global: 0,
  athlete: 0,
  creator: 0,
  explorer: 0,
  gamer: 0,
  lastUpdated: Date.now(),
}

function energyReducer(state: EnergyState, action: EnergyAction): EnergyState {
  switch (action.type) {
    case 'ADD_GLOBAL': {
      const newGlobal = Math.min(state.global + action.payload, 10000)
      return { ...state, global: newGlobal, lastUpdated: Date.now() }
    }
    case 'SET_ZONE': {
      const newZoneValue = Math.min(Math.max(action.payload.value, 0), 10000)
      return { ...state, [action.payload.zone]: newZoneValue, lastUpdated: Date.now() }
    }
    case 'SYNC':
      return { ...action.payload, lastUpdated: Date.now() }
    case 'DECAY': {
      const decayRate = action.payload
      return {
        ...state,
        global: Math.max(state.global - decayRate, 0),
        athlete: Math.max(state.athlete - decayRate, 0),
        creator: Math.max(state.creator - decayRate, 0),
        explorer: Math.max(state.explorer - decayRate, 0),
        gamer: Math.max(state.gamer - decayRate, 0),
        lastUpdated: Date.now(),
      }
    }
    default:
      return state
  }
}

const EnergyContext = createContext<{
  state: EnergyState
  dispatch: React.Dispatch<EnergyAction>
  addEnergy: (zone: keyof Omit<EnergyState, 'global' | 'lastUpdated'>, amount: number) => void
} | null>(null)

export function EnergyProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(energyReducer, initialState)
  
  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('rb-energy-state')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        dispatch({ type: 'SYNC', payload: parsed })
      } catch {
        // Ignore parse errors
      }
    }
  }, [])
  
  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('rb-energy-state', JSON.stringify(state))
  }, [state])
  
  // Passive decay over time (very slow)
  useEffect(() => {
    const interval = setInterval(() => {
      dispatch({ type: 'DECAY', payload: 0.01 })
    }, 1000)
    
    return () => clearInterval(interval)
  }, [])
  
  const addEnergy = (zone: keyof Omit<EnergyState, 'global' | 'lastUpdated'>, amount: number) => {
    dispatch({ type: 'SET_ZONE', payload: { zone, value: state[zone] + amount } })
    dispatch({ type: 'ADD_GLOBAL', payload: amount * 0.5 })
  }
  
  return (
    <EnergyContext.Provider value={{ state, dispatch, addEnergy }}>
      {children}
    </EnergyContext.Provider>
  )
}

export function useEnergy() {
  const context = useContext(EnergyContext)
  if (!context) {
    throw new Error('useEnergy must be used within EnergyProvider')
  }
  return context
}