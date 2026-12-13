'use client'

import { useRef, useEffect } from 'react'
import { EnergyCoreScene } from '@/three/scenes/EnergyCoreScene'
import { useThreeContext } from '@/three/ThreeProvider'
import { cn } from '@/lib/utils'
import styles from './Hero.module.css'

export function Hero() {
  const { scrollProgress } = useThreeContext()
  const heroRef = useRef<HTMLElement>(null)
  
  const zoneColor = 'var(--energy-core)'
  const zoneIndex = 0
  const energyLevel = scrollProgress
  
  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: heroRef.current,
      start: 'top top',
      end: 'bottom top',
      scrub: 0.5,
      onUpdate: (self) => {
        // Energy core morphing handled via Three.js context scrollProgress
      },
    })
    
    return () => st.kill()
  }, [])
  
  return (
    <section
      ref={heroRef}
      className={cn(styles['hero'], 'relative min-h-screen flex items-center justify-center overflow-hidden')}
      aria-labelledby="hero-headline"
    >
      {/* Three.js Energy Core Canvas */}
      <div className={styles['canvasWrapper']} aria-hidden="true">
        <EnergyCoreScene
          zoneIndex={zoneIndex}
          scrollProgress={scrollProgress}
          energyLevel={energyLevel}
          zoneColor={zoneColor}
        />
      </div>
      
      {/* Gradient overlay for text readability */}
      <div className={styles['gradientOverlay']} aria-hidden="true" />
      
      {/* Content */}
      <div className={styles['contentWrapper']}>
        <div className={styles['content']}>
          {/* Zone indicator */}
          <div className={styles['zoneBadge']} style={{ '--zone-color': zoneColor } as React.CSSProperties}>
            <span className={styles['zoneDot']} aria-hidden="true" />
            <span className={styles['zoneLabel']}>CORE</span>
            <span className={styles['zoneDesc']}>Pure Energy</span>
          </div>
          
          {/* Main headline */}
          <h1 id="hero-headline" className={styles['headline']} style={{ '--text-gradient': `linear-gradient(135deg, ${zoneColor}, var(--energy-core))` } as React.CSSProperties}>
            ENERGY<br />MANIFEST
          </h1>
          
          {/* Subheadline */}
          <p className={styles['subhead']}>
            Four energies. One pulse. Experience the world of Red Bull like never before.
          </p>
          
          {/* CTA */}
          <div className={styles['ctaGroup']}>
            <button className={cn(styles['ctaPrimary'], 'btn btn-energy')} aria-label="Enter the energy zones">
              <span>ENTER THE ZONES</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
            
            <button className={cn(styles['ctaSecondary'], 'btn btn-ghost')} aria-label="View live energy feed">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <span>LIVE PULSE</span>
            </button>
          </div>
          
          {/* Scroll indicator */}
          <div className={styles['scrollIndicator']}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M12 5v14M19 12l-7 7-7-7" />
            </svg>
            <span className={styles['scrollText']}>SCROLL</span>
          </div>
        </div>
      </div>
      
      {/* Energy meter at bottom of hero */}
      <div className={styles['heroEnergyMeter']} role="progressbar" aria-valuenow={Math.round(energyLevel * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Global energy level">
        <div className={styles['heroEnergyFill']} style={{ width: `${energyLevel * 100}%` }} />
      </div>
    </section>
  )
}

// Need to import ScrollTrigger
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { gsap } from 'gsap'
gsap.registerPlugin(ScrollTrigger)