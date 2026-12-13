'use client'

import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { cn } from '@/lib/utils'
import styles from './Vault.module.css'

gsap.registerPlugin(ScrollTrigger)

export function Vault() {
  const sectionRef = useRef<HTMLElement>(null)
  
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.vault-section', {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.2,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      })
    }, sectionRef)
    
    return () => ctx.revert()
  }, [])
  
  return (
    <section ref={sectionRef} id="the-vault" className={styles['section']} aria-labelledby="vault-heading">
      <div className={styles['container']}>
        <motion.header className={styles['header']} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 id="vault-heading" className={styles['sectionLabel']}>THE VAULT</h2>
          <h3 className={styles['sectionTitle']}>Four decades of energy. Moments that defined history.</h3>
        </motion.header>
        
        <div className={styles['comingSoon']}>
          <div className={styles['vaultIcon']} aria-hidden="true">
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h3 className={styles['comingSoonTitle']}>Archive Unlocking Soon</h3>
          <p className={styles['comingSoonDesc']}>
            The Vault will contain four decades of Red Bull history — Stratos, racing championships, cultural moments, and the stories that gave us wings.
          </p>
        </div>
      </div>
    </section>
  )
}

import { useRef, useEffect } from 'react'