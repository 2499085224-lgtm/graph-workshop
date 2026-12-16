import { motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import type { ReactNode } from 'react'

type Tone = 'grass' | 'coral'

type Props = {
  tone: Tone
  title: string
  hint?: string
  solution?: string[]
  figure?: ReactNode
  shakeKey?: number
}

export default function FeedbackBanner({ tone, title, hint, solution, figure, shakeKey = 0 }: Props) {
  const correct = tone === 'grass'
  return (
    <motion.div
      key={shakeKey}
      initial={{ y: 24, opacity: 0 }}
      animate={
        correct
          ? { y: 0, opacity: 1 }
          : { y: 0, opacity: 1, x: [0, -9, 9, -6, 6, 0] }
      }
      transition={{ type: 'spring', stiffness: 320, damping: 22, x: { duration: 0.42 } }}
      className={`relative overflow-hidden rounded-2xl border-2 ${
        correct ? 'border-[#46A302] bg-[#E9F9DC]' : 'border-[#EA2B2B] bg-[#FFE9E9]'
      }`}
    >
      {correct && (
        <div className="pointer-events-none absolute inset-0">
          {[12, 30, 48, 66, 84].map((left, index) => (
            <motion.span
              key={left}
              className="absolute h-2 w-2 rounded-sm bg-grass"
              style={{ left: `${left}%`, top: '70%' }}
              initial={{ y: 0, opacity: 0, rotate: 0 }}
              animate={{ y: -58 - index * 7, opacity: [0, 1, 0], rotate: 220 }}
              transition={{ duration: 1.1, delay: index * 0.06 }}
            />
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3 p-4 sm:gap-4 sm:p-5">
        <div
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-white ${
            correct ? 'bg-grass' : 'bg-coral'
          }`}
        >
          {correct ? <Check size={30} strokeWidth={4} /> : <X size={30} strokeWidth={4} />}
        </div>
        <div className="min-w-[9rem] flex-1">
          <div className={`text-xl font-black ${correct ? 'text-grass-dark' : 'text-[#C92727]'}`}>{title}</div>
          {hint && <div className="mt-0.5 text-base font-bold text-ink">{hint}</div>}
          {solution && solution.length > 0 && (
            <ol className="mt-2 flex flex-col gap-1 text-base font-bold leading-relaxed text-ink">
              {solution.map((line, index) => (
                <li key={line} className="flex gap-2">
                  <span className={correct ? 'text-grass-dark' : 'text-[#C92727]'}>{index + 1}</span>
                  {line}
                </li>
              ))}
            </ol>
          )}
        </div>
        {figure && <div className="ml-auto shrink-0">{figure}</div>}
      </div>
    </motion.div>
  )
}
