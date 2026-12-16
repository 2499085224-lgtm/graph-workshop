export const C = {
  grass: '#58CC02',
  grassDark: '#46A302',
  grassSoft: '#E8F8D8',
  sky: '#1CB0F6',
  skyDark: '#1899D6',
  skySoft: '#DDF4FF',
  amber: '#FFC800',
  amberDark: '#E5A500',
  amberSoft: '#FFF4CC',
  coral: '#FF4B4B',
  coralDark: '#EA2B2B',
  coralSoft: '#FFDFE0',
  purple: '#CE82FF',
  purpleDark: '#A568CC',
  purpleSoft: '#F4E4FF',
  ink: '#3C3C3C',
  line: '#E5E5E5',
  base: '#E0E0E0',
  arrow: '#B8B8B8',
} as const

export type Tone = 'grass' | 'sky' | 'amber' | 'coral' | 'purple' | 'muted'

export const TONE: Record<Tone, { solid: string; soft: string; dark: string }> = {
  grass: { solid: C.grass, soft: C.grassSoft, dark: C.grassDark },
  sky: { solid: C.sky, soft: C.skySoft, dark: C.skyDark },
  amber: { solid: C.amber, soft: C.amberSoft, dark: C.amberDark },
  coral: { solid: C.coral, soft: C.coralSoft, dark: C.coralDark },
  purple: { solid: C.purple, soft: C.purpleSoft, dark: C.purpleDark },
  muted: { solid: C.base, soft: '#F1F1F1', dark: '#8B8B8B' },
}
