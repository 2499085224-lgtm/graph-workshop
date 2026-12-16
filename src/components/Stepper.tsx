import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'

type Props = {
  onPrev: () => void
  onNext: () => void
  onReset: () => void
  onTogglePlay: () => void
  playing: boolean
  canPrev: boolean
  canNext: boolean
}

const base =
  'grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 border-b-4 border-line bg-white text-ink transition-all active:translate-y-[2px] active:border-b-2 disabled:opacity-30 disabled:active:translate-y-0 disabled:active:border-b-4'

export default function Stepper({ onPrev, onNext, onReset, onTogglePlay, playing, canPrev, canNext }: Props) {
  return (
    <div className="flex items-center gap-2">
      <button onClick={onReset} className={base} aria-label="重置">
        <RotateCcw size={22} strokeWidth={3} />
      </button>
      <button onClick={onPrev} disabled={!canPrev} className={base} aria-label="上一步">
        <ChevronLeft size={26} strokeWidth={3.5} />
      </button>
      <button
        onClick={onTogglePlay}
        className="flex h-12 items-center gap-2 rounded-2xl border-2 border-b-4 border-sky-dark bg-sky px-5 font-black text-white transition-all active:translate-y-[2px] active:border-b-2"
      >
        {playing ? <Pause size={20} strokeWidth={3} fill="currentColor" /> : <Play size={20} strokeWidth={3} fill="currentColor" />}
        {playing ? '暂停' : '自动播放'}
      </button>
      <button onClick={onNext} disabled={!canNext} className={base} aria-label="下一步">
        <ChevronRight size={26} strokeWidth={3.5} />
      </button>
    </div>
  )
}
