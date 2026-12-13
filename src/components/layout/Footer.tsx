'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'
import styles from './Footer.module.css'

export function Footer() {
  const currentYear = new Date().getFullYear()
  
  const footerLinks = {
    'Red Bull': [
      { label: 'About Us', href: '/about' },
      { label: 'Careers', href: '/careers' },
      { label: 'Press', href: '/press' },
      { label: 'Sustainability', href: '/sustainability' },
    ],
    'Energy Zones': [
      { label: 'Athlete', href: '/zone/athlete' },
      { label: 'Creator', href: '/zone/creator' },
      { label: 'Explorer', href: '/zone/explorer' },
      { label: 'Gamer', href: '/zone/gamer' },
    ],
    'Media': [
      { label: 'Red Bull TV', href: 'https://www.redbull.tv' },
      { label: 'The Red Bulletin', href: 'https://www.redbulletin.com' },
      { label: 'Red Bull Music', href: 'https://music.redbull.com' },
      { label: 'Red Bull Gaming', href: 'https://gaming.redbull.com' },
    ],
    'Legal': [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Use', href: '/terms' },
      { label: 'Cookie Policy', href: '/cookies' },
      { label: 'Imprint', href: '/imprint' },
    ],
  }
  
  const socialLinks = [
    { label: 'YouTube', href: 'https://youtube.com/redbull', icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
    )},
    { label: 'Instagram', href: 'https://instagram.com/redbull', icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
    )},
    { label: 'Twitter', href: 'https://twitter.com/redbull', icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>
    )},
    { label: 'TikTok', href: 'https://tiktok.com/@redbull', icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12.545.031v6.225h-2.091V15h2.091V23.97h2.091V15h6.273v-2.09H14.636V8.31c0-1.95.727-3.818 3.636-3.818h2.09v2.09h-2.09c-1.364 0-2.09.818-2.09 2.09v4.364H9.818V.03H12.545z"/></svg>
    )},
  ]

  return (
    <footer className={styles['footer']} role="contentinfo">
      <div className={styles['container']}>
        <div className={styles['grid']}>
          {/* Brand column */}
          <div className={styles['brandColumn']}>
            <Link href="/" className={styles['logo']} aria-label="Red Bull Home">
              <svg width="100" height="35" viewBox="0 0 100 35" fill="none" aria-hidden="true">
                <circle cx="17" cy="17" r="15" fill="var(--energy-core)" />
                <path d="M10 17 L24 17 M17 10 L17 24" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                <text x="38" y="24" fontFamily="var(--font-display)" fontSize="20" fontWeight="bold" fill="var(--text-primary)" style={{ textTransform: 'uppercase' }}>RED BULL</text>
              </svg>
            </Link>
            <p className={styles['tagline']}>Energy Manifest — Four energies. One pulse.</p>
            
            <div className={styles['social']}>
              {socialLinks.map((social) => (
                <a key={social.label} href={social.href} className={styles['socialLink']} aria-label={social.label} target="_blank" rel="noopener noreferrer">
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
          
          {/* Navigation columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <nav key={category} className={styles['navColumn']} aria-labelledby={`footer-${category.toLowerCase()}`}>
              <h3 id={`footer-${category.toLowerCase()}`} className={styles['navTitle']}>{category}</h3>
              <ul className={styles['navList']}>
                {links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className={styles['navLink']}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        
        <div className={styles['bottom']}>
          <div className={styles['divider']} aria-hidden="true" />
          <div className={styles['copyright']}>
            <p>&copy; {currentYear} Red Bull GmbH. All rights reserved.</p>
            <p className={styles['region']}>Austria</p>
          </div>
        </div>
      </div>
    </footer>
  )
}