import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

type Props = {
  code: string[]
  active: number[]
  onJump?: (line: number) => void
  className?: string
}

function rich(text: string): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|#[^\n]*)/g).filter(Boolean)
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <span key={index} className="font-black text-grass-dark">
          {part.slice(2, -2)}
        </span>
      )
    }
    if (part.startsWith('#')) {
      return (
        <span key={index} className="font-semibold text-[#8A8A8A]">
          {part}
        </span>
      )
    }
    return <span key={index}>{part}</span>
  })
}

export default function CodeCard({ code, active, onJump, className = '' }: Props) {
  return (
    <div className={`w-full min-w-0 max-w-full overflow-auto rounded-2xl border-2 border-line bg-[#FBFBFB] p-2 max-h-[38dvh] lg:max-h-none ${className}`}>
      {code.map((line, index) => {
        const isActive = active.includes(index)
        const clickable = Boolean(onJump)
        return (
          <motion.button
            key={index}
            type="button"
            onClick={() => onJump?.(index)}
            animate={
              isActive
                ? { backgroundColor: '#E9F9DC', scale: 1 }
                : { backgroundColor: 'rgba(0,0,0,0)', scale: 1 }
            }
            transition={{ duration: 0.2 }}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-1.5 text-left font-mono text-base leading-7 ${
              clickable ? 'cursor-pointer' : 'cursor-default'
            }`}
          >
            <span className={`w-5 shrink-0 text-right text-base font-black ${isActive ? 'text-grass-dark' : 'text-[#B4B4B4]'}`}>
              {index + 1}
            </span>
            <span className={`w-1 shrink-0 self-stretch rounded-full ${isActive ? 'bg-grass' : 'bg-transparent'}`} />
            <code className="min-w-0 whitespace-pre pr-2 font-black text-ink">{rich(line)}</code>
          </motion.button>
        )
      })}
    </div>
  )
}
