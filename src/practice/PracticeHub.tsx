import { motion } from 'framer-motion'
import { BookOpenCheck, ChevronRight, Gamepad2, Sparkles, Star, X, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import type { Progress } from '../lib/useProgress'
import QuizRunner from './QuizRunner'
import { QUESTIONS, byId } from './questions'
import RoadGame from './RoadGame'
import ScheduleGame from './ScheduleGame'

type Props = {
  progress: Progress
  addWrong: (id: string) => void
  resolveWrong: (id: string) => void
  clearWrong: () => void
  recordStars: (game: 'road' | 'schedule', stars: number) => void
  answer: (correct: boolean) => void
}

type View = 'menu' | 'quiz' | 'wrong' | 'games' | 'road' | 'schedule'

export default function PracticeHub({ progress, addWrong, resolveWrong, clearWrong, recordStars, answer }: Props) {
  const [view, setView] = useState<View>('menu')
  const wrongQuestions = progress.wrong.map((id) => byId(id)).filter((question): question is NonNullable<typeof question> => Boolean(question))

  if (view === 'quiz') {
    return (
      <QuizRunner
        questions={QUESTIONS}
        onExit={() => setView('menu')}
        addWrong={addWrong}
        resolveWrong={resolveWrong}
        answer={answer}
        combo={progress.combo}
      />
    )
  }

  if (view === 'wrong') {
    if (wrongQuestions.length === 0) {
      return (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto w-full max-w-2xl rounded-3xl border-2 border-line bg-white p-8 text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-grass-soft text-grass">
            <Sparkles size={40} strokeWidth={3} />
          </div>
          <h2 className="mt-4 text-2xl font-black">错题本空了</h2>
          <p className="mt-2 text-xl font-bold text-[#5C5C5C]">去刷一轮，错的会自己躺进来。</p>
          <button
            onClick={() => setView('quiz')}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#46A302] bg-grass px-8 py-4 text-xl font-black text-white transition-all active:translate-y-[2px] active:border-b-2"
          >
            <BookOpenCheck size={24} strokeWidth={3} />
            开始刷题
          </button>
          <button onClick={() => setView('menu')} className="mt-3 block w-full text-lg font-black text-[#8A8A8A]">
            返回
          </button>
        </motion.div>
      )
    }
    return (
      <div>
        <QuizRunner
          questions={wrongQuestions}
          wrongMode
          onExit={() => setView('menu')}
          addWrong={addWrong}
          resolveWrong={resolveWrong}
          answer={answer}
          combo={progress.combo}
        />
      </div>
    )
  }

  if (view === 'road') {
    return <RoadGame best={progress.stars.road} recordStars={(stars) => recordStars('road', stars)} onExit={() => setView('games')} />
  }

  if (view === 'schedule') {
    return <ScheduleGame best={progress.stars.schedule} recordStars={(stars) => recordStars('schedule', stars)} onExit={() => setView('games')} />
  }

  if (view === 'games') {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <div className="flex items-center gap-3">
          <button onClick={() => setView('menu')} aria-label="返回" className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-line bg-white text-[#A3A3A3]">
            <X size={26} strokeWidth={3} />
          </button>
          <h2 className="text-2xl font-black sm:text-3xl">趣味闯关</h2>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            onClick={() => setView('road')}
            className="rounded-3xl border-2 border-b-4 border-line bg-white p-5 text-left transition-all hover:border-[#46A302] active:translate-y-[2px] active:border-b-2"
          >
            <div className="flex items-center gap-2 text-2xl font-black">
              <Gamepad2 size={28} strokeWidth={3} className="text-grass" />
              修路大作战
            </div>
            <p className="mt-2 text-lg font-bold text-[#5C5C5C]">挑最便宜的边，别修出环。</p>
            <div className="mt-3 flex items-center gap-1">
              {[0, 1, 2].map((index) => (
                <Star key={index} size={24} fill={index < progress.stars.road ? '#FFC800' : 'none'} className="text-[#E5B400]" />
              ))}
            </div>
          </button>
          <button
            onClick={() => setView('schedule')}
            className="rounded-3xl border-2 border-b-4 border-line bg-white p-5 text-left transition-all hover:border-[#1899D6] active:translate-y-[2px] active:border-b-2"
          >
            <div className="flex items-center gap-2 text-2xl font-black">
              <Gamepad2 size={28} strokeWidth={3} className="text-sky" />
              排课消消乐
            </div>
            <p className="mt-2 text-lg font-bold text-[#5C5C5C]">入度归零才能修。</p>
            <div className="mt-3 flex items-center gap-1">
              {[0, 1, 2].map((index) => (
                <Star key={index} size={24} fill={index < progress.stars.schedule ? '#FFC800' : 'none'} className="text-[#E5B400]" />
              ))}
            </div>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-soft text-sky-dark">
          <BookOpenCheck size={26} strokeWidth={3} />
        </span>
        <h2 className="text-2xl font-black sm:text-3xl">练习</h2>
      </div>

      <div className="mt-5 flex flex-col gap-3">
        <button
          onClick={() => setView('quiz')}
          className="flex items-center gap-4 rounded-3xl border-2 border-b-4 border-line bg-white p-5 text-left transition-all hover:border-[#46A302] active:translate-y-[2px] active:border-b-2"
        >
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-grass-soft text-grass">
            <BookOpenCheck size={30} strokeWidth={3} />
          </span>
          <span className="flex-1">
            <span className="block text-2xl font-black">顺序刷题</span>
          </span>
          <span className="rounded-full bg-grass-soft px-3.5 py-1.5 text-lg font-black text-grass-dark">{QUESTIONS.length}</span>
          <ChevronRight size={28} strokeWidth={4} className="text-[#C4C4C4]" />
        </button>

        <button
          onClick={() => setView('wrong')}
          className="flex items-center gap-4 rounded-3xl border-2 border-b-4 border-line bg-white p-5 text-left transition-all hover:border-[#EA2B2B] active:translate-y-[2px] active:border-b-2"
        >
          <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-coral-soft text-coral">
            <RotateCcw size={30} strokeWidth={3} />
            {wrongQuestions.length > 0 && (
              <span className="absolute -right-2 -top-2 grid h-8 min-w-8 place-items-center rounded-full border-2 border-white bg-coral px-1 text-base font-black text-white">
                {wrongQuestions.length}
              </span>
            )}
          </span>
          <span className="flex-1">
            <span className="block text-2xl font-black">错题强化</span>
          </span>
          <span className={`rounded-full px-3.5 py-1.5 text-lg font-black ${wrongQuestions.length ? 'bg-coral-soft text-coral-dark' : 'bg-canvas text-[#A3A3A3]'}`}>
            {wrongQuestions.length}
          </span>
          <ChevronRight size={28} strokeWidth={4} className="text-[#C4C4C4]" />
        </button>

        <button
          onClick={() => setView('games')}
          className="flex items-center gap-4 rounded-3xl border-2 border-b-4 border-line bg-white p-5 text-left transition-all hover:border-[#E5B400] active:translate-y-[2px] active:border-b-2"
        >
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-sun-soft text-sun-dark">
            <Gamepad2 size={30} strokeWidth={3} />
          </span>
          <span className="flex-1">
            <span className="block text-2xl font-black">趣味闯关</span>
          </span>
          <span className="rounded-full bg-sun-soft px-3.5 py-1.5 text-lg font-black text-[#B98A00]">3 关</span>
          <ChevronRight size={28} strokeWidth={4} className="text-[#C4C4C4]" />
        </button>
      </div>

      {progress.wrong.length > 0 && (
        <button onClick={clearWrong} className="mt-4 text-lg font-black text-[#A3A3A3]">
          清空错题本
        </button>
      )}
    </div>
  )
}
