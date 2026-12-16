import { motion } from 'framer-motion'
import { Check, Flame, Lock, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useElementSize } from '../lib/useElementSize'
import { UNITS } from '../lib/units'

const HEIGHT = 1220
const NODE = 96
const nodeY = (index: number) => 110 + index * 200
const X = [24, 50, 76, 76, 50, 24]

type Props = {
  completed: number[]
  preview: boolean
  onTogglePreview: () => void
  onSelect: (id: number) => void
}

export default function PathMap({ completed, preview, onTogglePreview, onSelect }: Props) {
  const { ref, size } = useElementSize<HTMLDivElement>()
  const [shake, setShake] = useState<number | null>(null)

  const points = X.map((pct, index) => ({
    x: (pct / 100) * (size.width || 400),
    y: nodeY(index),
  }))

  const segment = (index: number) => {
    const from = points[index]
    const to = points[index + 1]
    return `M ${from.x} ${from.y} C ${from.x} ${from.y + 88}, ${to.x} ${to.y - 88}, ${to.x} ${to.y}`
  }

  const isUnlocked = (index: number) => {
    if (preview) return true
    if (completed.includes(UNITS[index].id)) return true
    if (index === 0) return true
    return completed.includes(UNITS[index - 1].id)
  }

  const currentIndex = UNITS.findIndex((unit, index) => isUnlocked(index) && !completed.includes(unit.id))

  return (
    <div>
      <div className="mb-10 flex items-center gap-3 sm:mb-14">
        <h1 className="text-3xl font-black">第 7 章 · 图</h1>
        <div className="ml-auto flex items-center gap-3 rounded-2xl bg-white px-3 py-2">
          <span className="text-lg font-black text-[#8A8A8A]">自由预览</span>
          <button
            onClick={onTogglePreview}
            aria-label="自由预览"
            className={`relative h-9 w-16 rounded-full border-2 transition-colors ${preview ? 'border-grass-dark bg-grass' : 'border-line bg-[#EDEDED]'}`}
          >
            <motion.span
              className="absolute top-0.5 grid h-7 w-7 place-items-center rounded-full bg-white shadow"
              animate={{ left: preview ? 28 : 2 }}
              transition={{ type: 'spring', stiffness: 500, damping: 32 }}
            >
              {preview && <Sparkles size={16} className="text-grass" strokeWidth={3} />}
            </motion.span>
          </button>
        </div>
      </div>

      <div ref={ref} className="relative mx-auto w-full max-w-[540px]" style={{ height: HEIGHT }}>
        {size.width > 0 && (
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            viewBox={`0 0 ${size.width} ${HEIGHT}`}
            preserveAspectRatio="none"
          >
            {UNITS.slice(0, -1).map((unit, index) => {
              const done = completed.includes(unit.id) && completed.includes(UNITS[index + 1].id)
              return (
                <path
                  key={unit.id}
                  d={segment(index)}
                  fill="none"
                  stroke={done ? '#58CC02' : '#E5E5E5'}
                  strokeWidth={done ? 8 : 10}
                  strokeLinecap="round"
                  strokeDasharray={done ? undefined : '1 20'}
                />
              )
            })}
          </svg>
        )}

        {UNITS.map((unit, index) => {
          const done = completed.includes(unit.id)
          const unlocked = isUnlocked(index)
          const current = index === currentIndex && !done
          return (
            <div
              key={unit.id}
              className="absolute flex w-40 -translate-x-1/2 flex-col items-center"
              style={{ left: `${X[index]}%`, top: nodeY(index) - NODE / 2 }}
            >
              {current && (
                <motion.div
                  animate={{ y: [0, -7, 0] }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                  className="absolute -top-[68px] left-1/2 -translate-x-1/2 rounded-2xl border-2 border-line bg-white px-4 py-1.5 text-lg font-black text-grass"
                >
                  开始
                  <span className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-line bg-white" />
                </motion.div>
              )}

              <motion.button
                onClick={() => (unlocked ? onSelect(unit.id) : setShake(unit.id))}
                animate={shake === unit.id ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
                transition={{ duration: 0.4 }}
                onAnimationComplete={() => setShake(null)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`relative grid place-items-center rounded-full border-b-8 text-3xl font-black transition-all active:translate-y-[3px] active:border-b-4 ${
                  !unlocked
                    ? 'border-[#D4D4D4] bg-[#EDEDED] text-[#B5B5B5]'
                    : done
                      ? 'border-[#46A302] bg-[#8EE000] text-white'
                      : 'border-[#46A302] bg-grass text-white'
                }`}
                style={{ width: NODE, height: NODE }}
              >
                {current && (
                  <motion.span
                    className="absolute inset-0 rounded-full border-4 border-grass"
                    animate={{ scale: [1, 1.35], opacity: [0.45, 0] }}
                    transition={{ repeat: Infinity, duration: 1.8, ease: 'easeOut' }}
                  />
                )}
                {done ? <Check size={40} strokeWidth={4} /> : unlocked ? unit.id : <Lock size={32} strokeWidth={3} />}
              </motion.button>

              <span
                className={`relative mx-2 mt-4 whitespace-nowrap rounded-full bg-canvas px-4 text-lg font-black ${
                  !unlocked ? 'text-[#A3A3A3]' : done ? 'text-grass-dark' : 'text-ink'
                }`}
              >
                {unit.title}
              </span>
            </div>
          )
        })}
      </div>

      <div className="mx-auto mt-4 flex max-w-[540px] items-center justify-center gap-2 rounded-2xl bg-white py-3 text-lg font-black text-[#5C5C5C]">
        <Flame size={22} className="text-sun" fill="#FFC800" strokeWidth={2.5} />
        通关 {completed.length} / {UNITS.length}
      </div>
    </div>
  )
}
