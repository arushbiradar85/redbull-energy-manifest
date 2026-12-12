'use client'

import { ReactNode } from 'react'
import { ThreeProvider } from '@/three/ThreeProvider'
import { EnergyProvider } from '@/components/home/GlobalEnergyMeter'

interface ProvidersProps {
  children: ReactNode
}

export function Providers({ children }: ProvidersProps) {
  return (
    <EnergyProvider>
      <ThreeProvider>{children}</ThreeProvider>
    </EnergyProvider>
  )
}