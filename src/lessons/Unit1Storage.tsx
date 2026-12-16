import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import LessonFrame from '../components/LessonFrame'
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
    <LessonFrame
      progress={progress}
      onExit={onExit}
      footer={
        <Button3D
          size="lg"
          onClick={settled ? onExit : next}
          disabled={step === 4 && !settled}
          className="flex w-full items-center justify-center gap-2"
        >
          {settled ? '返回路线图' : '继续'}
          {!settled && <ChevronRight size={24} strokeWidth={4} />}
        </Button3D>
      }
    >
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
    </LessonFrame>
  )
}
