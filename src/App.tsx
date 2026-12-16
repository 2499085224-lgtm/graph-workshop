import { AnimatePresence, motion } from 'framer-motion'
import { Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import NavBar from './components/NavBar'
import PathMap from './components/PathMap'
import ExamHub from './exam/ExamHub'
import PracticeHub from './practice/PracticeHub'
import Unit1Storage from './lessons/Unit1Storage'
import Unit2Traverse from './lessons/Unit2Traverse'
import Unit3MST from './lessons/Unit3MST'
import Unit4Shortest from './lessons/Unit4Shortest'
import Unit5Topo from './lessons/Unit5Topo'
import Unit6AOE from './lessons/Unit6AOE'
import { play, setMuted } from './lib/sound'
import { TOTAL_UNITS, type Tab } from './lib/units'
import { useProgress } from './lib/useProgress'

export default function App() {
  const [tab, setTab] = useState<Tab>('learn')
  const [openUnit, setOpenUnit] = useState<number | null>(null)
  const [celebrate, setCelebrate] = useState<number | null>(null)
  const { progress, completeUnit, answer, addWrong, resolveWrong, clearWrong, recordStars, addExam, setMuted: persistMuted, setPreview } = useProgress()

  useEffect(() => {
    setMuted(progress.muted)
  }, [progress.muted])

  const complete = (unit: number) => {
    completeUnit(unit)
    play('win')
    if (unit === 1) return
    setOpenUnit(null)
    setCelebrate(unit)
  }

  const jumpToUnit = (unit: number) => {
    setTab('learn')
    setOpenUnit(unit + 1)
  }

  return (
    <div className="min-h-dvh overflow-x-hidden bg-canvas">
      <NavBar
        tab={tab}
        onTab={setTab}
        completed={progress.completed.length}
        total={TOTAL_UNITS}
        combo={progress.combo}
        muted={progress.muted}
        onMute={() => {
          const next = !progress.muted
          persistMuted(next)
          setMuted(next)
          if (!next) play('pop')
        }}
      />

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 md:pb-24 md:pt-8">
        {tab === 'learn' && (
          <PathMap
            completed={progress.completed}
            preview={progress.preview}
            onTogglePreview={() => {
              setPreview(!progress.preview)
              play('pop')
            }}
            onSelect={(id) => setOpenUnit(id)}
          />
        )}
        {tab === 'practice' && (
          <PracticeHub
            progress={progress}
            addWrong={addWrong}
            resolveWrong={resolveWrong}
            clearWrong={clearWrong}
            recordStars={recordStars}
            answer={answer}
          />
        )}
        {tab === 'exam' && <ExamHub exams={progress.exams} addExam={addExam} onJumpToUnit={jumpToUnit} />}
      </main>

      {openUnit !== null && (
        <>
          {(openUnit === 1) && (
            <Unit1Storage
              onExit={() => setOpenUnit(null)}
              onComplete={() => complete(1)}
              streak={progress.streakDays}
              completedCount={progress.completed.length}
            />
          )}
          {(openUnit === 2) && <Unit2Traverse onExit={() => setOpenUnit(null)} onComplete={() => complete(2)} />}
          {(openUnit === 3) && <Unit3MST onExit={() => setOpenUnit(null)} onComplete={() => complete(3)} />}
          {(openUnit === 4) && <Unit4Shortest onExit={() => setOpenUnit(null)} onComplete={() => complete(4)} />}
          {(openUnit === 5) && <Unit5Topo onExit={() => setOpenUnit(null)} onComplete={() => complete(5)} />}
          {(openUnit === 6) && <Unit6AOE onExit={() => setOpenUnit(null)} onComplete={() => complete(6)} />}
        </>
      )}

      <AnimatePresence>
        {celebrate !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-[#3C3C3C]/40 px-4"
            onClick={() => setCelebrate(null)}
          >
            <motion.div
              initial={{ scale: 0.8, y: 24 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-md overflow-hidden rounded-3xl border-2 border-line bg-white p-6 text-center shadow-[0_6px_0_#E5E5E5]"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-40">
                {[10, 24, 38, 52, 66, 80].map((left, index) => (
                  <motion.span
                    key={left}
                    className="absolute h-2.5 w-2.5 rounded-sm"
                    style={{ left: `${left}%`, top: '50%', background: index % 2 ? '#1CB0F6' : '#FFC800' }}
                    initial={{ y: 0, opacity: 0 }}
                    animate={{ y: -90 - index * 8, opacity: [0, 1, 0], rotate: 220 }}
                    transition={{ duration: 1.4, delay: index * 0.06 }}
                  />
                ))}
              </div>
              <div className="flex justify-center gap-2">
                {[0, 1, 2].map((index) => (
                  <motion.span
                    key={index}
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.12 + index * 0.12, type: 'spring', stiffness: 300, damping: 16 }}
                  >
                    <Star size={44} fill="#FFC800" className="text-[#E5B400]" />
                  </motion.span>
                ))}
              </div>
              <h2 className="mt-3 text-3xl font-black text-grass-dark">漂亮！</h2>
              <p className="mt-1 text-xl font-bold text-[#5C5C5C]">第 {celebrate} 单元通关。</p>
              <div className="mt-5 flex flex-col gap-3">
                {celebrate < TOTAL_UNITS && (
                  <button
                    onClick={() => {
                      setCelebrate(null)
                      setOpenUnit(celebrate + 1)
                    }}
                    className="w-full rounded-2xl border-2 border-b-4 border-[#46A302] bg-grass px-6 py-4 text-xl font-black text-white transition-all active:translate-y-[2px] active:border-b-2"
                  >
                    继续下一关
                  </button>
                )}
                <button
                  onClick={() => setCelebrate(null)}
                  className="w-full rounded-2xl border-2 border-b-4 border-line bg-white px-6 py-3.5 text-xl font-black text-[#5C5C5C] transition-all active:translate-y-[2px] active:border-b-2"
                >
                  回到路线图
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
