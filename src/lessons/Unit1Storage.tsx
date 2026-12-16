import { motion } from 'framer-motion'
import { ChevronRight, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Button3D from '../components/ui/Button3D'
import Step01Points from './steps/Step01Points'
import Step02Degree from './steps/Step02Degree'
import Step03Matrix from './steps/Step03Matrix'
import Step04List from './steps/Step04List'
import Step05Quiz from './steps/Step05Quiz'

const CHECKPOINTS = [1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6, 1]

type Props = {
  onExit: () => void
  onComplete: () => void
  streak: number
  completedCount: number
}

export default function LessonUnit1({ onExit, onComplete, streak, completedCount }: Props) {
  const [step, setStep] = useState(0)
  const [beat, setBeat] = useState(0)
  const [settled, setSettled] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  const progress = step === 0 ? CHECKPOINTS[beat] : CHECKPOINTS[step + 1]

  const next = () => {
    if (step === 0 && beat === 0) {
      setBeat(1)
      return
    }
    setStep((current) => current + 1)
  }

  const handlePass = () => {
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setSettled(true)
      onComplete()
    }, 900)
  }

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
              animate={{ width: `${progress * 100}%` }}
              transition={{ type: 'spring', stiffness: 220, damping: 30 }}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:py-8">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {step === 0 && <Step01Points beat={beat} />}
            {step === 1 && <Step02Degree />}
            {step === 2 && <Step03Matrix />}
            {step === 3 && <Step04List />}
            {step === 4 && (
              <Step05Quiz
                onPass={handlePass}
                settled={settled}
                streak={streak}
                completedCount={completedCount}
              />
            )}
          </motion.div>
        </div>
      </main>

      <footer className="shrink-0 border-t-2 border-line bg-white px-4 py-4">
        <div className="mx-auto max-w-4xl">
          <Button3D
            size="lg"
            onClick={settled ? onExit : next}
            disabled={step === 4 && !settled}
            className="flex w-full items-center justify-center gap-2"
          >
            {settled ? '返回路线图' : '继续'}
            {!settled && <ChevronRight size={24} strokeWidth={4} />}
          </Button3D>
        </div>
      </footer>
    </div>
  )
}
