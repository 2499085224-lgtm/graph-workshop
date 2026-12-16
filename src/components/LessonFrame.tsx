import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'

type Props = {
  progress: number
  onExit: () => void
  children: ReactNode
  footer: ReactNode
}

export default function LessonFrame({ progress, onExit, children, footer }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-canvas">
      <header className="shrink-0 px-4 pt-4">
        <div className="mx-auto flex max-w-4xl items-center gap-4">
          <button
            onClick={onExit}
            aria-label="退出"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 border-b-4 border-line bg-white text-ink transition-all active:translate-y-[2px] active:border-b-2"
          >
            <X size={26} strokeWidth={3} />
          </button>
          <div className="h-5 flex-1 overflow-hidden rounded-full bg-line">
            <motion.div
              className="h-full rounded-full bg-grass"
              animate={{ width: `${Math.min(1, Math.max(0, progress)) * 100}%` }}
              transition={{ type: 'spring', stiffness: 220, damping: 30 }}
            />
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col overflow-y-auto">
        <div className="w-full max-w-6xl px-5 py-6 sm:m-auto sm:py-8">{children}</div>
      </main>

      <footer className="shrink-0 border-t-2 border-line bg-white px-4 py-4">
        <div className="mx-auto flex max-w-4xl flex-col gap-3">{footer}</div>
      </footer>
    </div>
  )
}
