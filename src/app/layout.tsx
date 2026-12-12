import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import '@/styles/globals.css'

// Font loading strategy: preload variable font, fallback to system
const neueHaasUnica = {
  variable: '--font-display, --font-body',
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'sans-serif'],
}

export const metadata: Metadata = {
  title: {
    default: 'Red Bull — Energy Manifest',
    template: '%s | Red Bull',
  },
  description: 'Experience the world of Red Bull. Athletes, creators, explorers, gamers — united by energy.',
  keywords: ['Red Bull', 'energy drink', 'extreme sports', 'music', 'gaming', 'adventure', 'athletes'],
  authors: [{ name: 'Red Bull GmbH' }],
  creator: 'Red Bull Media House',
  publisher: 'Red Bull GmbH',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://www.redbull.com',
    siteName: 'Red Bull',
    title: 'Red Bull — Energy Manifest',
    description: 'Experience the world of Red Bull. Athletes, creators, explorers, gamers — united by energy.',
    images: [
      {
        url: '/og-default.jpg',
        width: 1200,
        height: 630,
        alt: 'Red Bull Energy Manifest',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Red Bull — Energy Manifest',
    description: 'Experience the world of Red Bull.',
    images: ['/og-default.jpg'],
  },
  verification: {
    google: 'google-site-verification-code',
  },
}

export const viewport: Viewport = {
  themeColor: '#000000',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="scroll-smooth" data-theme="dark">
      <head>
        {/* Preconnect to critical origins */}
        <link rel="preconnect" href="https://cdn.sanity.io" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://api.redbull.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        
        {/* Critical font preload */}
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href="/fonts/neue-haas-unica-pro-variable.woff2"
          crossOrigin="anonymous"
        />
        
        {/* Theme color for browser UI */}
        <meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)" />
      </head>
      <body className="bg-primary text-primary antialiased">
        {/* Skip link for accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-toast focus:btn focus:btn-primary"
        >
          Skip to main content
        </a>

        {/* Three.js canvas container - persistent across routes */}
        <div id="three-canvas-container" className="three-canvas" aria-hidden="true" />

        {/* Main content area */}
        <main id="main-content" className="relative z-base min-h-screen">
          {children}
        </main>

        {/* Global energy meter (persistent) */}
        <div id="global-energy-meter" className="fixed top-0 left-0 right-0 z-fixed h-1 bg-secondary" aria-hidden="true">
          <div
            className="energy-meter__fill h-full"
            style={{ width: '0%' }}
            role="progressbar"
            aria-valuenow={0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Global energy level"
          />
          <div className="energy-meter__pulse" aria-hidden="true" />
        </div>

        {/* Live region for dynamic announcements */}
        <div aria-live="polite" aria-atomic="true" className="sr-only" id="live-announcer" />
      </body>
    </html>
  )
}