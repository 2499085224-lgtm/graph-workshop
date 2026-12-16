import { BookOpen, Flame, Pencil, Target, Trophy, Volume2, VolumeX, Waypoints } from 'lucide-react'
import type { Tab } from '../lib/units'

const TABS: { id: Tab; label: string; Icon: typeof BookOpen }[] = [
  { id: 'learn', label: '学习', Icon: BookOpen },
  { id: 'practice', label: '练习', Icon: Pencil },
  { id: 'exam', label: '考试', Icon: Target },
]

type Props = {
  tab: Tab
  onTab: (tab: Tab) => void
  completed: number
  total: number
  combo: number
  muted: boolean
  onMute: () => void
}

export default function NavBar({ tab, onTab, completed, total, combo, muted, onMute }: Props) {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-line bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-1.5 px-2 sm:h-20 sm:gap-4 sm:px-6">
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-grass text-white">
            <Waypoints size={26} strokeWidth={3} />
          </div>
          <span className="hidden text-2xl font-black tracking-tight md:block">图论工坊</span>
        </div>

        <nav className="mx-auto flex items-center gap-1 sm:gap-2.5">
          {TABS.map(({ id, label, Icon }) => {
            const active = tab === id
            return (
              <button
                key={id}
                onClick={() => onTab(id)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-2xl border-2 border-b-4 px-2.5 py-1.5 text-base font-black transition-all active:translate-y-[2px] active:border-b-2 sm:px-6 sm:py-2 sm:text-lg ${
                  active ? 'border-grass-dark bg-grass text-white' : 'border-line bg-white text-ink'
                }`}
              >
                <Icon size={20} strokeWidth={3} className="hidden sm:block" />
                {label}
              </button>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <div className="flex items-center gap-0.5 rounded-full bg-sun-soft px-1.5 py-1 sm:gap-1 sm:px-2.5 sm:py-1.5">
            <Flame size={18} strokeWidth={2.6} fill={combo > 0 ? '#FFC800' : 'none'} className="text-sun-dark" />
            <span className="text-base font-black sm:text-xl">{combo}</span>
          </div>
          <div className="flex items-center gap-0.5 sm:gap-1">
            <Trophy size={18} strokeWidth={2.6} className="text-grass sm:h-[22px] sm:w-[22px]" />
            <span className="text-base font-black sm:text-lg">
              {completed}/{total}
            </span>
          </div>
          <button
            onClick={onMute}
            className="grid h-9 w-9 place-items-center rounded-2xl border-2 border-line bg-white text-[#8A8A8A] transition-colors hover:text-ink sm:h-11 sm:w-11"
          >
            {muted ? <VolumeX size={22} strokeWidth={3} /> : <Volume2 size={22} strokeWidth={3} />}
          </button>
        </div>
      </div>
    </header>
  )
}
