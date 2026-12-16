import { useEffect, useState } from 'react'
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
  const [embedded, setEmbedded] = useState(false)
  useEffect(() => setEmbedded(window.self !== window.top), [])

  return (
    <>
      <header className="sticky top-0 z-40 border-b-2 border-line bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-3 sm:h-16 md:h-20 md:gap-4 md:px-6">
          <div className="flex shrink-0 items-center gap-2">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-grass text-white md:h-11 md:w-11">
              <Waypoints size={24} strokeWidth={3} />
            </div>
            <span className="hidden text-xl font-black tracking-tight sm:block md:text-2xl">图论工坊</span>
          </div>

          <nav className="mx-auto hidden items-center gap-2.5 md:flex">
            {TABS.map(({ id, label, Icon }) => {
              const active = tab === id
              return (
                <button
                  key={id}
                  onClick={() => onTab(id)}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-2xl border-2 border-b-4 px-6 py-2 text-lg font-black transition-all active:translate-y-[2px] active:border-b-2 ${
                    active ? 'border-grass-dark bg-grass text-white' : 'border-line bg-white text-ink'
                  }`}
                >
                  <Icon size={20} strokeWidth={3} />
                  {label}
                </button>
              )
            })}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 md:ml-0 md:gap-3">
            <div className="flex items-center gap-0.5 rounded-full bg-sun-soft px-2 py-1 md:gap-1 md:px-2.5 md:py-1.5">
              <Flame size={18} strokeWidth={2.6} fill={combo > 0 ? '#FFC800' : 'none'} className="text-sun-dark" />
              <span className="text-base font-black md:text-xl">{combo}</span>
            </div>
            <div className="flex items-center gap-0.5 md:gap-1">
              <Trophy size={18} strokeWidth={2.6} className="text-grass md:h-[22px] md:w-[22px]" />
              <span className="text-base font-black md:text-lg">
                {completed}/{total}
              </span>
            </div>
            <button
              onClick={onMute}
              aria-label={muted ? '开启声音' : '静音'}
              className="grid h-10 w-10 place-items-center rounded-2xl border-2 border-line bg-white text-[#8A8A8A] transition-colors hover:text-ink md:h-11 md:w-11"
            >
              {muted ? <VolumeX size={22} strokeWidth={3} /> : <Volume2 size={22} strokeWidth={3} />}
            </button>
          </div>
        </div>
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        <div className={`mx-auto flex h-16 max-w-md items-stretch ${embedded ? 'pr-24' : ''}`}>
          {TABS.map(({ id, label, Icon }) => {
            const active = tab === id
            return (
              <button
                key={id}
                onClick={() => onTab(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-1 flex-col items-center justify-center gap-1 text-lg font-black transition-colors ${
                  active ? 'text-grass-dark' : 'text-[#9B9B9B]'
                }`}
              >
                <span className={`grid h-8 w-12 place-items-center rounded-full ${active ? 'bg-grass-soft' : ''}`}>
                  <Icon size={24} strokeWidth={3} />
                </span>
                {label}
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}
