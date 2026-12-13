'use client'

import { useRef, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Link from 'next/link'
import { useThreeContext } from '@/three/ThreeProvider'
import { cn } from '@/lib/utils'
import styles from './ZonePortals.module.css'

gsap.registerPlugin(ScrollTrigger)

interface ZoneStats {
  athletes?: number
  artists?: number
  expeditions?: number
  players?: number
  events?: number
  festivals?: number
  peaks?: number
  tournaments?: number
  countries?: number
  stages?: number
  wingsForLife?: number
  spheres?: number
}

interface ZoneConfig {
  id: 'athlete' | 'creator' | 'explorer' | 'gamer'
  label: string
  description: string
  color: string
  icon: string
  href: string
  stats: ZoneStats
}

const ZONES: readonly ZoneConfig[] = [
  {
    id: 'athlete',
    label: 'ATHLETE',
    description: 'Physical Energy',
    color: 'var(--energy-athlete)',
    icon: '🏃',
    href: '/zone/athlete',
    stats: { athletes: 850, events: 2400, countries: 120 },
  },
  {
    id: 'creator',
    label: 'CREATOR',
    description: 'Creative Flow',
    color: 'var(--energy-creator)',
    icon: '🎵',
    href: '/zone/creator',
    stats: { artists: 1200, festivals: 180, stages: 450 },
  },
  {
    id: 'explorer',
    label: 'EXPLORER',
    description: 'Solar Energy',
    color: 'var(--energy-explorer)',
    icon: '🏔️',
    href: '/zone/explorer',
    stats: { expeditions: 340, peaks: 890, wingsForLife: 200000 },
  },
  {
    id: 'gamer',
    label: 'GAMER',
    description: 'Digital Energy',
    color: 'var(--energy-gamer)',
    icon: '🎮',
    href: '/zone/gamer',
    stats: { players: 5000, tournaments: 120, spheres: 15 },
  },
] as const

interface ZonePortalCardProps {
  zone: typeof ZONES[0]
  index: number
  isActive: boolean
  scrollProgress: number
  onMouseEnter: () => void
  onMouseLeave: () => void
}

function ZonePortalCard({ zone, index, isActive, scrollProgress, onMouseEnter, onMouseLeave }: ZonePortalCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  
  // Parallax effect on scroll
  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: cardRef.current,
      start: 'top bottom',
      end: 'bottom top',
      scrub: 0.3,
      onUpdate: (self) => {
        if (cardRef.current) {
          const y = (self.progress - 0.5) * 60
          cardRef.current.style.setProperty('--parallax-y', `${y}px`)
        }
      },
    })
    
    return () => st.kill()
  }, [])
  
  // Entrance animation
  useEffect(() => {
    gsap.from(cardRef.current, {
      y: 80,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      delay: index * 0.15 + 0.3,
      scrollTrigger: {
        trigger: cardRef.current,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
    })
  }, [index])
  
  // Set CSS variables via useEffect to avoid framer-motion type issues
  useEffect(() => {
    if (cardRef.current) {
      cardRef.current.style.setProperty('--zone-color', zone.color)
      cardRef.current.style.setProperty('--parallax-y', '0px')
    }
  }, [zone.color])

  return (
    <motion.div
      ref={cardRef}
      className={cn(styles['card'], styles[zone.id])}
      style={{ transform: `translateY(var(--parallax-y))` }}
      onMouseEnter={() => { setIsHovered(true); onMouseEnter() }}
      onMouseLeave={() => { setIsHovered(false); onMouseLeave() }}
      whileHover={{ y: -8, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      role="article"
      aria-labelledby={`zone-${zone.id}-label`}
    >
      <Link href={zone.href} className={styles['cardLink']} aria-label={`Enter ${zone.label} Zone`}>
        {/* Zone color accent bar */}
        <div className={styles['accentBar']} aria-hidden="true" />
        
        {/* Zone icon */}
        <div className={styles['icon']} aria-hidden="true">
          <span role="img" aria-hidden="true">{zone.icon}</span>
        </div>
        
        {/* Zone content */}
        <div className={styles['content']}>
          <h2 id={`zone-${zone.id}-label`} className={styles['label']}>{zone.label}</h2>
          <p className={styles['description']}>{zone.description}</p>
          
          {/* Stats */}
          <div className={styles['stats']} aria-label={`${zone.label} statistics`}>
            <div className={styles['stat']}>
              <span className={styles['statValue']}>{zone.stats.athletes || zone.stats.artists || zone.stats.expeditions || zone.stats.players}</span>
              <span className={styles['statLabel']}>{zone.stats.athletes ? 'Athletes' : zone.stats.artists ? 'Artists' : zone.stats.expeditions ? 'Expeditions' : 'Players'}</span>
            </div>
            <div className={styles['stat']}>
              <span className={styles['statValue']}>{zone.stats.events || zone.stats.festivals || zone.stats.peaks || zone.stats.tournaments}</span>
              <span className={styles['statLabel']}>{zone.stats.events ? 'Events' : zone.stats.festivals ? 'Festivals' : zone.stats.peaks ? 'Peaks' : 'Tournaments'}</span>
            </div>
            <div className={styles['stat']}>
              <span className={styles['statValue']}>{zone.stats.countries || zone.stats.stages || zone.stats.wingsForLife || zone.stats.spheres}</span>
              <span className={styles['statLabel']}>{zone.stats.countries ? 'Countries' : zone.stats.stages ? 'Stages' : zone.stats.wingsForLife ? 'Participants' : 'Spheres'}</span>
            </div>
          </div>
          
          {/* Enter arrow */}
          <div className={cn(styles['enterArrow'], isHovered && styles['enterArrowVisible'])} aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>
        </div>
        
        {/* Active indicator */}
        {isActive && (
          <motion.div
            className={styles['activeRing']}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.3 }}
            aria-hidden="true"
          />
        )}
      </Link>
    </motion.div>
  )
}

export function ZonePortals() {
  const { scrollProgress } = useThreeContext()
  const sectionRef = useRef<HTMLElement>(null)
  const [hoveredZone, setHoveredZone] = useState<string | null>(null)
  
  // Scroll-triggered section entrance
  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top 70%',
      onEnter: () => {
        gsap.to('.zone-portal-card', {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.1,
        })
      },
      onLeaveBack: () => {
        gsap.to('.zone-portal-card', {
          y: 40,
          opacity: 0,
          duration: 0.5,
          ease: 'power3.in',
        })
      },
    })
    
    return () => st.kill()
  }, [])
  
  const handleMouseEnter = (zoneId: string) => {
    setHoveredZone(zoneId)
  }
  
  const handleMouseLeave = () => {
    setHoveredZone(null)
  }
  
  return (
    <section
      ref={sectionRef}
      id="zone-portals"
      className={styles['section']}
      aria-labelledby="portals-heading"
    >
      <div className={styles['container']}>
        {/* Section header */}
        <motion.header className={styles['header']} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-100px' }}>
          <h2 id="portals-heading" className={styles['sectionLabel']}>ENERGY ZONES</h2>
          <h3 className={styles['sectionTitle']}>Four energies. Choose your frequency.</h3>
        </motion.header>
        
        {/* Zone grid */}
        <div className={styles['grid']} role="list" aria-label="Energy zones">
          {ZONES.map((zone, index) => (
            <ZonePortalCard
              key={zone.id}
              zone={zone}
              index={index}
              isActive={false}
              scrollProgress={scrollProgress}
              onMouseEnter={() => handleMouseEnter(zone.id)}
              onMouseLeave={handleMouseLeave}
            />
          ))}
        </div>
        
        {/* Zone preview area (WebGL) */}
        <div
          className={styles['previewArea']}
          aria-hidden="true"
          style={{ '--preview-color': hoveredZone ? `var(--energy-${hoveredZone})` : 'var(--energy-core)' } as React.CSSProperties}
        >
          {hoveredZone && (
            <div className={styles['previewLabel']}>
              <span>PREVIEW: {ZONES.find(z => z.id === hoveredZone)?.label}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}