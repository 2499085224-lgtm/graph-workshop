import type { ButtonHTMLAttributes } from 'react'

type Variant = 'grass' | 'sky' | 'amber' | 'white' | 'coral'

const VARIANTS: Record<Variant, string> = {
  grass: 'border-grass-dark bg-grass text-white',
  sky: 'border-sky-dark bg-sky text-white',
  amber: 'border-amber-dark bg-amber text-ink',
  white: 'border-line bg-white text-ink',
  coral: 'border-coral-dark bg-coral text-white',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: 'md' | 'lg'
}

export default function Button3D({
  variant = 'grass',
  size = 'md',
  className = '',
  children,
  ...rest
}: Props) {
  const dimensions = size === 'lg' ? 'h-16 px-8 text-xl' : 'h-12 px-6 text-lg'
  return (
    <button
      {...rest}
      className={`select-none rounded-2xl border-2 border-b-4 font-black transition-all active:translate-y-[2px] active:border-b-2 disabled:opacity-40 ${dimensions} ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  )
}
