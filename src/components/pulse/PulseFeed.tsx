'use client'

import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { cn } from '@/lib/utils'
import styles from './PulseFeed.module.css'

gsap.registerPlugin(ScrollTrigger)

export function PulseFeed() {
  const sectionRef = useRef<HTMLElement>(null)
  
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.pulse-section', {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.15,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
      })
    }, sectionRef)
    
    return () => ctx.revert()
  }, [])
  
  return (
    <section ref={sectionRef} className={styles['section']} aria-labelledby="pulse-heading">
      <div className={styles['container']}>
        <motion.header className={styles['header']} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 id="pulse-heading" className={styles['sectionLabel']}>LIVE PULSE</h2>
          <h3 className={styles['sectionTitle']}>Real-time energy from the Red Bull universe</h3>
        </motion.header>
        
        <div className={styles['comingSoon']}>
          <div className={styles['pulseRing']} aria-hidden="true">
            <div className={styles['pulseDot']} />
          </div>
          <p>Live feed coming soon — connecting to Sanity CMS</p>
        </div>
      </div>
    </section>
  )
}

import { useRef, useEffect } from 'react'