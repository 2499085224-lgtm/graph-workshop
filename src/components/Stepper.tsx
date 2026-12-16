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
    <div className="sticky bottom-0 z-20 -mx-1 flex items-center justify-between gap-2 rounded-t-2xl border-t-2 border-line bg-canvas/95 px-1 py-2 backdrop-blur sm:static sm:mx-0 sm:justify-start sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
      <button onClick={onReset} className={base} aria-label="重置">
        <RotateCcw size={22} strokeWidth={3} />
      </button>
      <button onClick={onPrev} disabled={!canPrev} className={base} aria-label="上一步">
        <ChevronLeft size={26} strokeWidth={3.5} />
      </button>
      <button
        onClick={onTogglePlay}
        className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-sky-dark bg-sky px-4 font-black text-white transition-all active:translate-y-[2px] active:border-b-2 sm:flex-none sm:px-5"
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
