import { Providers } from '@/components/providers/Providers'
import { EnergyProvider } from '@/components/home/GlobalEnergyMeter'
import { Hero } from '@/components/home/Hero'
import { ZonePortals } from '@/components/home/ZonePortals'
import { GlobalEnergyMeter } from '@/components/home/GlobalEnergyMeter'
import { PulseFeed } from '@/components/pulse/PulseFeed'
import { Vault } from '@/components/vault/Vault'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

export default function HomePage() {
  return (
    <Providers>
      <EnergyProvider>
        <div className="relative min-h-screen bg-primary">
          {/* Persistent header */}
          <Header />
          
          {/* Main content */}
          <main id="main-content" className="relative z-base">
            {/* Hero - Energy Core */}
            <Hero />
            
            {/* Zone Portals */}
            <ZonePortals />
            
            {/* Live Pulse Feed */}
            <section id="pulse-feed" aria-labelledby="pulse-heading">
              <PulseFeed />
            </section>
            
            {/* The Vault - Archive */}
            <Vault />
          </main>
          
          {/* Persistent footer */}
          <Footer />
          
          {/* Global energy meter (bottom fixed) */}
          <GlobalEnergyMeter value={0} max={1000} showLabel={false} compact />
        </div>
      </EnergyProvider>
    </Providers>
  )
}