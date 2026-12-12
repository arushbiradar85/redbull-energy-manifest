import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Core brand colors (from design manual)
        'rb-red': 'var(--color-red-bull-red)',
        'rb-blue': 'var(--color-red-bull-blue)',
        'rb-yellow': 'var(--color-red-bull-yellow)',
        'rb-white': 'var(--color-red-bull-white)',
        'rb-black': 'var(--color-red-bull-black)',
        'rb-gray': 'var(--color-red-bull-gray)',
        'rb-light-gray': 'var(--color-red-bull-light-gray)',

        // Semantic energy tokens
        'energy-athlete': 'var(--energy-athlete)',
        'energy-creator': 'var(--energy-creator)',
        'energy-explorer': 'var(--energy-explorer)',
        'energy-gamer': 'var(--energy-gamer)',
        'energy-core': 'var(--energy-core)',

        // State tokens
        'bg-primary': 'var(--bg-primary)',
        'bg-secondary': 'var(--bg-secondary)',
        'bg-elevated': 'var(--bg-elevated)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-muted': 'var(--text-muted)',
        'border-subtle': 'var(--border-subtle)',
        'border-active': 'var(--border-active)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      fontSize: {
        'hero': ['var(--fs-hero)', { lineHeight: '1', letterSpacing: '-0.02em' }],
        'display': ['var(--fs-display)', { lineHeight: '1.05', letterSpacing: '-0.01em' }],
        'h1': ['var(--fs-h1)', { lineHeight: '1.1', letterSpacing: '-0.01em' }],
        'h2': ['var(--fs-h2)', { lineHeight: '1.15' }],
        'h3': ['var(--fs-h3)', { lineHeight: '1.2' }],
        'body-lg': ['var(--fs-body-lg)', { lineHeight: '1.6' }],
        'body': ['var(--fs-body)', { lineHeight: '1.6' }],
        'body-sm': ['var(--fs-body-sm)', { lineHeight: '1.5' }],
        'caption': ['var(--fs-caption)', { lineHeight: '1.4' }],
        'micro': ['var(--fs-micro)', { lineHeight: '1.4' }],
      },
      spacing: {
        'unit': 'var(--space-unit)',
        '1': 'var(--space-1)',
        '2': 'var(--space-2)',
        '3': 'var(--space-3)',
        '4': 'var(--space-4)',
        '5': 'var(--space-5)',
        '6': 'var(--space-6)',
        '8': 'var(--space-8)',
        '10': 'var(--space-10)',
        '12': 'var(--space-12)',
        '16': 'var(--space-16)',
        '20': 'var(--space-20)',
        '24': 'var(--space-24)',
        '32': 'var(--space-32)',
      },
      transitionDuration: {
        'instant': 'var(--duration-instant)',
        'fast': 'var(--duration-fast)',
        'base': 'var(--duration-base)',
        'slow': 'var(--duration-slow)',
        'cinematic': 'var(--duration-cinematic)',
      },
      transitionTimingFunction: {
        'power': 'var(--ease-power)',
        'out-expo': 'var(--ease-out-expo)',
        'spring': 'var(--ease-spring)',
      },
      animation: {
        'pulse-energy': 'pulse-energy var(--pulse-period) ease-in-out infinite',
        'fade-in': 'fade-in var(--duration-base) var(--ease-out-expo) forwards',
        'slide-up': 'slide-up var(--duration-slow) var(--ease-out-expo) forwards',
      },
      keyframes: {
        'pulse-energy': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: 'var(--pulse-intensity)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      container: {
        center: true,
        padding: 'var(--grid-gap)',
        screens: {
          narrow: 'var(--container-narrow)',
          base: 'var(--container-base)',
          wide: 'var(--container-wide)',
        },
      },
    },
  },
  plugins: [],
}

export default config