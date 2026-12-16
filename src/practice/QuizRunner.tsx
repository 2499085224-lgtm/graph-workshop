import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronRight, Flame, HeartCrack, LayoutGrid, RotateCcw, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import FeedbackBanner from '../components/FeedbackBanner'
import MiniFigure from '../components/MiniFigure'
import QuestionFigure from '../components/QuestionFigure'
import { play } from '../lib/sound'
import type { Question } from './questions'

type Props = {
  questions: Question[]
  onExit: () => void
  addWrong: (id: string) => void
  resolveWrong: (id: string) => void
  answer: (correct: boolean) => void
  combo: number
  wrongMode?: boolean
}

const LETTERS = ['A', 'B', 'C', 'D']

export default function QuizRunner({ questions, onExit, addWrong, resolveWrong, answer, combo, wrongMode = false }: Props) {
  const [index, setIndex] = useState(0)
  const [picks, setPicks] = useState<Record<string, number>>({})
  const [drawer, setDrawer] = useState(false)
  const [round, setRound] = useState(0)
  const feedbackRef = useRef<HTMLDivElement>(null)

  const question = questions[index]
  const picked = picks[question.id]
  const total = questions.length

  useEffect(() => {
    if (picked === undefined) return
    const timer = window.setTimeout(() => feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120)
    return () => window.clearTimeout(timer)
  }, [picked])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [index])

  const answeredCount = useMemo(() => Object.keys(picks).length, [picks])
  const correctCount = useMemo(
    () => questions.filter((item) => picks[item.id] === item.answer).length,
    [picks, questions],
  )
  const finished = answeredCount === total

  const choose = (option: number) => {
    if (picked !== undefined) return
    const ok = option === question.answer
    setPicks((current) => ({ ...current, [question.id]: option }))
    answer(ok)
    if (ok) {
      play('ding')
      if (wrongMode) resolveWrong(question.id)
    } else {
      play('dong')
      addWrong(question.id)
    }
  }

  const reset = () => {
    setPicks({})
    setIndex(0)
    setRound((current) => current + 1)
  }

  if (finished) {
    const rate = Math.round((correctCount / total) * 100)
    return (
      <motion.div
        key={`done-${round}`}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto w-full max-w-2xl rounded-3xl border-2 border-line bg-white p-6 shadow-[0_4px_0_#E5E5E5] sm:p-10"
      >
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-grass-soft px-4 py-2 text-lg font-black text-grass-dark">
            {wrongMode ? '错题重练' : '这一轮完成'}
          </span>
          <button onClick={onExit} aria-label="退出" className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-line bg-white text-[#A3A3A3]">
            <X size={24} strokeWidth={3} />
          </button>
        </div>
        <div className="mt-6 flex items-end gap-3">
          <span className="text-7xl font-black leading-none text-grass">{correctCount}</span>
          <span className="pb-2 text-3xl font-black text-[#A3A3A3]">/ {total}</span>
          <span className="ml-auto rounded-2xl bg-sun-soft px-4 py-2 text-2xl font-black text-[#B98A00]">{rate}%</span>
        </div>
        <p className="mt-4 text-2xl font-black leading-snug">
          {rate >= 90 ? '稳，图论这块你已经吃透了。' : rate >= 60 ? '底子在，错的那几题再点一遍。' : '别急，去错题本把规则捋顺。'}
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={reset}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-[#1899D6] bg-sky px-6 py-4 text-xl font-black text-white transition-all active:translate-y-[2px] active:border-b-2"
          >
            <RotateCcw size={22} strokeWidth={3} />
            再来一轮
          </button>
          <button
            onClick={onExit}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-[#46A302] bg-grass px-6 py-4 text-xl font-black text-white transition-all active:translate-y-[2px] active:border-b-2"
          >
            <Check size={22} strokeWidth={4} />
            回到练习
          </button>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 pb-28 md:pb-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onExit}
          aria-label="退出"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 border-line bg-white text-[#A3A3A3] transition-colors hover:text-ink"
        >
          <X size={26} strokeWidth={3} />
        </button>
        <div className="h-5 flex-1 overflow-hidden rounded-full bg-[#E5E5E5]">
          <motion.div
            className="h-full rounded-full bg-grass"
            animate={{ width: `${Math.max(4, (answeredCount / total) * 100)}%` }}
            transition={{ type: 'spring', stiffness: 160, damping: 24 }}
          />
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-sun-soft px-3 py-2 text-xl font-black text-[#B98A00]">
          <Flame size={22} strokeWidth={3} fill="currentColor" />
          {combo}
        </div>
        <span className="text-xl font-black text-[#8A8A8A]">
          {index + 1}/{total}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.18 }}
          className="rounded-3xl border-2 border-line bg-white p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-sky-soft px-3 py-1.5 text-lg font-black text-sky-dark">{question.topic}</span>
            <span className="rounded-full bg-sun-soft px-3 py-1.5 text-lg font-black text-[#B98A00]">{question.source}</span>
          </div>
          <h2 className="mt-4 text-xl font-black leading-relaxed sm:text-2xl">{question.text}</h2>
          {question.figureSpec && <QuestionFigure spec={question.figureSpec} />}
          <div className="mt-5 flex flex-col gap-3">
            {question.options.map((option, optionIndex) => {
              const isPicked = picked === optionIndex
              const isAnswer = question.answer === optionIndex
              const revealed = picked !== undefined
              return (
                <button
                  key={option}
                  data-option={optionIndex}
                  onClick={() => choose(optionIndex)}
                  className={`flex items-center gap-4 rounded-2xl border-2 border-b-4 px-4 py-3.5 text-left text-lg font-bold transition-all active:translate-y-[2px] active:border-b-2 sm:text-xl ${
                    revealed && isAnswer
                      ? 'border-grass-dark bg-grass-soft text-grass-dark'
                      : revealed && isPicked
                        ? 'border-[#EA2B2B] bg-coral-soft text-coral-dark'
                        : isPicked
                          ? 'border-sky-dark bg-sky-soft text-sky-dark'
                          : 'border-line bg-white text-ink'
                  }`}
                >
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 text-base font-black ${
                      revealed && isAnswer
                        ? 'border-grass-dark bg-grass text-white'
                        : revealed && isPicked
                          ? 'border-[#EA2B2B] bg-coral text-white'
                          : 'border-line bg-canvas text-[#8A8A8A]'
                    }`}
                  >
                    {LETTERS[optionIndex]}
                  </span>
                  <span className="flex-1">{option}</span>
                  {revealed && isAnswer && <Check size={24} strokeWidth={4} className="text-grass-dark" />}
                  {revealed && isPicked && !isAnswer && <HeartCrack size={24} strokeWidth={3} className="text-coral" />}
                </button>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {picked !== undefined && (
          <motion.div ref={feedbackRef} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {picked === question.answer ? (
              <FeedbackBanner
                tone="grass"
                title="漂亮！"
                hint={wrongMode ? '这道错题已经划掉了。' : undefined}
                solution={question.solution}
                figure={question.figureSpec ? undefined : <MiniFigure kind={question.figure} />}
              />
            ) : (
              <FeedbackBanner
                tone="coral"
                title="再算一遍"
                hint={question.hint}
                solution={question.solution}
                shakeKey={index}
                figure={question.figureSpec ? undefined : <MiniFigure kind={question.figure} />}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed inset-x-0 bottom-[calc(4rem_+_env(safe-area-inset-bottom))] z-20 flex items-center gap-2 border-t-2 border-line bg-canvas/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:mt-2 md:flex-nowrap md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        <button
          onClick={() => setDrawer((open) => !open)}
          className={`flex items-center gap-2 rounded-2xl border-2 border-b-4 px-4 py-3 text-lg font-black transition-all active:translate-y-[2px] active:border-b-2 ${
            drawer ? 'border-[#E5B400] bg-sun text-ink' : 'border-line bg-white text-[#5C5C5C]'
          }`}
        >
          <LayoutGrid size={22} strokeWidth={3} />
          题号
        </button>
        <button
          onClick={() => setIndex((current) => Math.min(total - 1, current + 1))}
          disabled={index === total - 1 || picked === undefined}
          className="ml-auto flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-[#46A302] bg-grass px-6 py-3.5 text-xl font-black text-white transition-all active:translate-y-[2px] active:border-b-2 disabled:border-[#D9D9D9] disabled:bg-[#E5E5E5] disabled:text-[#A3A3A3] sm:flex-none"
        >
          {index === total - 1 ? '最后一题' : '下一题'}
          <ChevronRight size={24} strokeWidth={4} />
        </button>
      </div>

      <AnimatePresence>
        {drawer && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-7 gap-2 rounded-3xl border-2 border-line bg-white p-4 sm:grid-cols-10">
              {questions.map((item, itemIndex) => {
                const done = picks[item.id] !== undefined
                const ok = picks[item.id] === item.answer
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setIndex(itemIndex)
                      setDrawer(false)
                    }}
                    className={`grid h-11 place-items-center rounded-xl border-2 text-lg font-black transition-colors ${
                      itemIndex === index
                        ? 'border-ink bg-ink text-white'
                        : ok
                          ? 'border-grass bg-grass-soft text-grass-dark'
                          : done
                            ? 'border-coral bg-coral-soft text-coral-dark'
                            : 'border-line bg-canvas text-[#8A8A8A]'
                    }`}
                  >
                    {itemIndex + 1}
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
