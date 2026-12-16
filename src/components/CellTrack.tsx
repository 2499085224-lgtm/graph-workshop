import { AnimatePresence, motion } from 'framer-motion'
import { TONE } from '../lib/palette'

export type CellTone = keyof typeof TONE

export type Cell =
  | string
  | number
  | {
      v: string | number
      tone?: CellTone
      strike?: boolean
      ghost?: boolean
      pop?: boolean
    }

type Props = {
  name?: string
  cells: Cell[]
  vertical?: boolean
  className?: string
  reverse?: boolean
}

const toneClass: Record<CellTone, string> = {
  grass: 'border-grass bg-grass-soft text-grass-dark',
  sky: 'border-sky bg-sky-soft text-sky-dark',
  amber: 'border-amber bg-amber-soft text-amber-dark',
  coral: 'border-coral bg-coral-soft text-coral-dark',
  purple: 'border-purple bg-purple-soft text-purple-dark',
  muted: 'border-line bg-canvas text-[#A3A3A3]',
}

export default function CellTrack({ name, cells, vertical = false, className = '', reverse = false }: Props) {
  const list = reverse ? [...cells].reverse() : cells
  return (
    <div className={className}>
      {name && <div className="mb-1.5 font-mono text-base font-black text-ink">{name}</div>}
      <div className={`flex ${vertical ? 'flex-col' : 'flex-row'} flex-wrap gap-1.5`}>
        <AnimatePresence initial={false} mode="popLayout">
          {list.map((cell, index) => {
            const data =
              typeof cell === 'object'
                ? cell
                : { v: cell, tone: undefined as CellTone | undefined, strike: false, ghost: false, pop: false }
            return (
              <motion.div
                key={`${index}-${data.v}`}
                layout
                initial={{ scale: 0.4, opacity: 0, y: vertical ? 12 : 0, x: vertical ? 0 : 12 }}
                animate={{ scale: 1, opacity: 1, y: 0, x: 0 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                className={`grid h-10 min-w-10 place-items-center rounded-xl border-2 px-2 text-lg font-black ${
                  data.tone ? toneClass[data.tone] : data.ghost ? 'border-dashed border-line bg-white text-[#C4C4C4]' : 'border-line bg-white text-ink'
                } ${data.strike ? 'opacity-50 line-through' : ''}`}
              >
                {data.v}
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}
