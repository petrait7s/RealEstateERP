import { createLightTheme, createDarkTheme, teamsHighContrastTheme, type BrandVariants, type Theme } from '@fluentui/react-components'
import { APP_CONFIG } from '@shared/app-config'
import type { Accent, Density, ThemeMode } from '../store/ui'

/** Brand palette (PETRA): Deep Teal Green, Champagne Gold, Charcoal Black. */
export const BRAND = APP_CONFIG.brand

const SEEDS: Record<Accent, string> = { petra: BRAND.teal, teal: '#0f6c6c', blue: '#0f5fbf', purple: '#6b3fa0', green: '#2f7d32', orange: '#c35a0a', red: '#b3261e' }

function hexToRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
function mix(a: [number, number, number], b: [number, number, number], t: number): string {
  const c = a.map((x, i) => Math.round(x + (b[i] - x) * t))
  return '#' + c.map((x) => x.toString(16).padStart(2, '0')).join('')
}

/** 16-step brand ramp: dark (10) → seed (80) → light (160). */
export function brandRamp(seed: string): BrandVariants {
  const s = hexToRgb(seed)
  const black: [number, number, number] = [4, 14, 16]
  const white: [number, number, number] = [255, 255, 255]
  const out: Record<number, string> = {}
  const keys = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160]
  keys.forEach((k, i) => {
    if (k <= 80) out[k] = mix(black, s, 0.25 + (i / 7) * 0.75)
    else out[k] = mix(s, white, ((k - 80) / 80) * 0.88)
  })
  return out as unknown as BrandVariants
}

const FONT = "'Montserrat','Tiro Bangla','Segoe UI',system-ui,sans-serif"

export function buildTheme(mode: ThemeMode, accent: Accent, prefersDark: boolean): Theme {
  if (mode === 'contrast') return { ...teamsHighContrastTheme, fontFamilyBase: FONT }
  const ramp = brandRamp(SEEDS[accent] ?? BRAND.teal)
  const dark = mode === 'dark' || (mode === 'system' && prefersDark)
  const base = dark ? createDarkTheme(ramp) : createLightTheme(ramp)
  const common = { fontFamilyBase: FONT, fontSizeBase300: '13px', fontSizeBase200: '12px', fontSizeBase100: '11px' }
  if (dark)
    return {
      ...base,
      ...common,
      colorBrandForeground1: ramp[120],
      colorBrandForeground2: ramp[130],
      colorBrandForegroundLink: ramp[130],
      colorNeutralBackground1: '#2b2b2b',
      colorNeutralBackground2: BRAND.charcoal,
      colorNeutralBackground3: '#1c1c1c',
      colorNeutralBackground4: '#181818',
      colorSubtleBackgroundHover: '#333333',
      colorSubtleBackgroundSelected: '#3a3a3a',
      colorNeutralStroke2: '#3d3d3d',
      colorNeutralStroke3: '#333333'
    }
  return { ...base, ...common, colorNeutralBackground2: '#f5f6f4', colorNeutralBackground3: '#eef0ed', colorNeutralForeground1: BRAND.charcoal, colorBrandForegroundLink: ramp[70] }
}

export function densityVars(d: Density): Record<string, string> {
  const brand = { '--eos-gold': BRAND.gold, '--eos-teal': BRAND.teal, '--eos-charcoal': BRAND.charcoal, '--eos-gold-soft': 'rgba(198,161,91,0.16)' }
  return d === 'compact' ? { ...brand, '--eos-row-h': '28px', '--eos-gap': '6px', '--eos-pad': '10px', '--eos-field-h': '28px' } : { ...brand, '--eos-row-h': '34px', '--eos-gap': '12px', '--eos-pad': '16px', '--eos-field-h': '32px' }
}

/** Chart palette harmonised with the brand. */
export const CHART_PALETTE = [BRAND.teal, BRAND.gold, '#3f8f95', '#8a6d36', '#5b6670', '#b7d4d6', '#e6d3ab', '#9a3b3b']
