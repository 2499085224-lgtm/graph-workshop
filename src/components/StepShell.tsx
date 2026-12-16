import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import Button3D from './ui/Button3D'
import LessonFrame from './LessonFrame'

type Props = {
  progress: number
  onExit: () => void
  onNext?: () => void
  label?: string
  disabled?: boolean
  footer?: ReactNode
  children: ReactNode
}

export default function StepShell({ progress, onExit, onNext, label = '继续', disabled = false, footer, children }: Props) {
  return (
    <LessonFrame
      progress={progress}
      onExit={onExit}
      footer={
        footer ?? (
          <Button3D
            size="lg"
            onClick={onNext}
            disabled={disabled}
            className="flex w-full items-center justify-center gap-2"
          >
            {label}
            <ChevronRight size={24} strokeWidth={4} />
          </Button3D>
        )
      }
    >
      {children}
    </LessonFrame>
  )
}
