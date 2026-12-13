'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'
import styles from './Header.module.css'

interface HeaderProps {
  zone?: 'athlete' | 'creator' | 'explorer' | 'gamer'
}

export function Header({ zone }: HeaderProps) {
  const zoneColors = {
    athlete: 'var(--energy-athlete)',
    creator: 'var(--energy-creator)',
    explorer: 'var(--energy-explorer)',
    gamer: 'var(--energy-gamer)',
  }

  const zoneColor = zone ? zoneColors[zone] : 'var(--energy-core)'

  return (
    <header className={styles['header']} style={{ '--header-accent': zoneColor } as React.CSSProperties} role="banner">
      <div className={styles['container']}>
        <Link href="/" className={styles['logo']} aria-label="Red Bull Home">
          <svg width="120" height="40" viewBox="0 0 120 40" fill="none" aria-hidden="true">
            {/* Red Bull logo - simplified */}
            <circle cx="20" cy="20" r="18" fill={zoneColor} />
            <path d="M12 20 L28 20 M20 12 L20 28" stroke="white" strokeWidth="3" strokeLinecap="round" />
            <text x="45" y="28" fontFamily="var(--font-display)" fontSize="24" fontWeight="bold" fill="white" style={{ textTransform: 'uppercase' }}>RED BULL</text>
          </svg>
        </Link>
        
        <nav className={styles['nav']} aria-label="Main navigation">
          <Link href="/zone/athlete" className={cn(styles['navLink'], zone === 'athlete' && styles['active'])}>ATHLETE</Link>
          <Link href="/zone/creator" className={cn(styles['navLink'], zone === 'creator' && styles['active'])}>CREATOR</Link>
          <Link href="/zone/explorer" className={cn(styles['navLink'], zone === 'explorer' && styles['active'])}>EXPLORER</Link>
          <Link href="/zone/gamer" className={cn(styles['navLink'], zone === 'gamer' && styles['active'])}>GAMER</Link>
          <Link href="/vault" className={styles['navLink']}>VAULT</Link>
        </nav>
        
        <div className={styles['actions']}>
          <button className={cn(styles['btn'], styles['btnGhost'])} aria-label="Search">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
          </button>
          <button className={cn(styles['btn'], styles['btnPrimary'])}>LOG IN</button>
        </div>
      </div>
    </header>
  )
}