import { AnimatePresence, motion } from 'framer-motion'
import { Flame, PartyPopper, RotateCcw, Star, Trophy } from 'lucide-react'
import { useState } from 'react'
import GraphBoard, { type BoardEdge } from '../../components/GraphBoard'
import { SQUARE } from '../../lib/graph'
import { C } from '../../lib/palette'
import { TOTAL_UNITS } from '../../lib/units'
import { play } from '../../lib/sound'

const DIRECTED: BoardEdge[] = [
  { id: '1-0', from: 1, to: 0 },
  { id: '1-3', from: 1, to: 3 },
  { id: '2-1', from: 2, to: 1 },
  { id: '0-3', from: 0, to: 3 },
]

const ANSWER = 2
const OPTIONS = [1, 2, 3]
const OUT_EDGES = ['1-0', '1-3']

type Props = {
  onPass: () => void
  settled: boolean
  streak: number
  completedCount: number
}

export default function Step05Quiz({ onPass, settled, streak, completedCount }: Props) {
  const [picked, setPicked] = useState<number | null>(null)
  const [wrong, setWrong] = useState(false)
  const [right, setRight] = useState(false)

  const choose = (value: number) => {
    if (right) return
    setPicked(value)
    if (value === ANSWER) {
      setRight(true)
      setWrong(false)
      play('ding')
      onPass()
    } else {
      setWrong(true)
      play('dong')
    }
  }

  const revealed = wrong && !right
  const edgeColors = revealed
    ? Object.fromEntries(OUT_EDGES.map((id) => [id, C.sky]))
    : {}

  if (settled) {
    return (
      <div className="mx-auto flex min-h-[60dvh] max-w-xl flex-col items-center justify-center py-4 text-center sm:min-h-[560px]">
        <motion.div
          initial={{ scale: 0, rotate: -14 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 16 }}
          className="grid h-28 w-28 place-items-center rounded-full bg-grass text-white"
          style={{ boxShadow: '0 10px 0 0 #46A302' }}
        >
          <PartyPopper size={52} strokeWidth={2.4} />
        </motion.div>

        <h2 className="mt-8 text-3xl font-black">单元 1 通关</h2>

        <div className="mt-5 flex gap-3">
          {[0, 1, 2].map((index) => (
            <motion.div
              key={index}
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.18 + index * 0.12, type: 'spring', stiffness: 380, damping: 14 }}
            >
              <Star size={48} fill="#FFC800" stroke="#E5A500" strokeWidth={2} />
            </motion.div>
          ))}
        </div>

        <div className="mt-8 flex gap-3">
          <div className="flex items-center gap-2 rounded-2xl border-2 border-b-4 border-line bg-white px-5 py-3 text-xl font-black">
            <Trophy size={24} className="text-grass" />
            {completedCount}/{TOTAL_UNITS}
          </div>
          <div className="flex items-center gap-2 rounded-2xl border-2 border-b-4 border-line bg-white px-5 py-3 text-xl font-black">
            <Flame size={24} className="text-amber-dark" fill="#FFC800" />
            {streak}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="grid items-center gap-5 sm:gap-10 lg:grid-cols-[1fr_1.05fr]">
        <div className="order-2 lg:order-1">
          <h2 className="text-2xl font-black sm:text-3xl">
            顶点 <span className="text-sky">1</span> 的出度是多少？
          </h2>
          <div className="mt-4 flex max-w-[420px] flex-col gap-2.5 sm:mt-6 sm:gap-3">
            {OPTIONS.map((value) => {
              const isWrong = wrong && picked === value
              const isRight = right && picked === value
              return (
                <motion.button
                  key={value}
                  onClick={() => choose(value)}
                  whileTap={right ? undefined : { scale: 0.97 }}
                  className={`flex h-16 items-center justify-center rounded-2xl border-2 border-b-4 text-3xl font-black transition-colors active:border-b-2 active:translate-y-[2px] sm:h-20 sm:text-4xl ${
                    isRight
                      ? 'border-grass-dark bg-grass text-white'
                      : isWrong
                        ? 'border-coral-dark bg-coral-soft text-coral-dark'
                        : 'border-line bg-white text-ink'
                  }`}
                >
                  {value}
                </motion.button>
              )
            })}
          </div>
        </div>

        <div className="order-1 rounded-[28px] border-2 border-line bg-white p-2 sm:rounded-[32px] sm:p-6 lg:order-2">
          <GraphBoard
            layout={SQUARE}
            vertices={[0, 1, 2, 3]}
            edges={DIRECTED}
            directed
            edgeColors={edgeColors}
            flowing={revealed ? OUT_EDGES : []}
            glowing={revealed ? OUT_EDGES : []}
          />
        </div>
      </div>

      <AnimatePresence>
        {right && !settled && (
          <motion.div
            key="right"
            initial={{ y: 56, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 56, opacity: 0 }}
            className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)_+_6.5rem)] z-40 flex justify-center px-4"
          >
            <div className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-grass-dark bg-grass px-8 py-4 text-xl font-black text-white">
              <PartyPopper size={26} />
              漂亮！
            </div>
          </motion.div>
        )}
        {revealed && (
          <motion.div
            key="wrong"
            initial={{ y: 56, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 56, opacity: 0 }}
            className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)_+_6.5rem)] z-40 flex justify-center px-4"
          >
            <div className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-coral-dark bg-coral px-8 py-4 text-xl font-black text-white">
              <RotateCcw size={26} />
              再试一次
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
