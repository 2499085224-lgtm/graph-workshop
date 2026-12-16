import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, ChevronLeft, ChevronRight, Clock, Flame, Lightbulb, RotateCcw, Trophy, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import GraphBoard from '../components/GraphBoard'
import MiniFigure from '../components/MiniFigure'
import { play } from '../lib/sound'
import type { ExamRecord } from '../lib/useProgress'
import { EXAM_QUESTIONS, EXAM_SECONDS, UNIT_NAMES, type ExamQuestion } from './examQuestions'

type AnswerValue = number | string[] | { edges: string[]; value: string }

type Props = {
  exams: ExamRecord[]
  addExam: (record: ExamRecord) => void
  onJumpToUnit: (unit: number) => void
}

const fmtClock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

const sameNumber = (a: string, b: string) => a.trim() !== '' && Number(a) === Number(b)

function grade(question: ExamQuestion, value: AnswerValue | undefined): boolean {
  if (value === undefined) return false
  if (question.kind === 'single') return value === question.answer
  if (question.kind === 'fill') {
    if (!Array.isArray(value)) return false
    return question.blanks.every((blank, index) => sameNumber(value[index] ?? '', blank.answer))
  }
  if (typeof value !== 'object' || Array.isArray(value)) return false
  const expected = ['0-2', '2-3', '3-4']
  const picked = [...value.edges].sort()
  return value.value.trim() === question.blank.answer && picked.join(',') === expected.join(',')
}

export default function ExamHub({ exams, addExam, onJumpToUnit }: Props) {
  const [mode, setMode] = useState<'practice' | 'mock' | null>(null)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({})
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [guide, setGuide] = useState<Record<string, boolean>>({})
  const [secondsLeft, setSecondsLeft] = useState(EXAM_SECONDS)
  const [result, setResult] = useState<{ score: number; seconds: number; mock: boolean } | null>(null)

  const question = EXAM_QUESTIONS[index]
  const total = EXAM_QUESTIONS.length
  const answered = EXAM_QUESTIONS.filter((item) => answers[item.id] !== undefined).length
  const mock = mode === 'mock'

  useEffect(() => {
    if (!mock || result) return
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timer)
          return 0
        }
        return current - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [mock, result])

  const submit = (auto = false) => {
    if (result) return
    const score = EXAM_QUESTIONS.reduce((sum, item) => sum + (grade(item, answers[item.id]) ? item.points : 0), 0)
    const used = EXAM_SECONDS - secondsLeft
    setResult({ score, seconds: used, mock })
    play(score >= 60 ? 'win' : 'dong')
    if (mock || auto) addExam({ at: new Date().toISOString(), score, total: 100, seconds: used })
  }

  useEffect(() => {
    if (mock && secondsLeft === 0 && !result) submit(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, mock, result])

  const start = (next: 'practice' | 'mock') => {
    setMode(next)
    setIndex(0)
    setAnswers({})
    setChecked({})
    setGuide({})
    setSecondsLeft(EXAM_SECONDS)
    setResult(null)
  }

  const exit = () => {
    setMode(null)
    setResult(null)
    setIndex(0)
  }

  const setValue = (value: AnswerValue) => setAnswers((current) => ({ ...current, [question.id]: value }))

  if (result) {
    const topicRows = [...new Set(EXAM_QUESTIONS.map((item) => item.topic))].map((topic) => {
      const items = EXAM_QUESTIONS.filter((item) => item.topic === topic)
      const got = items.reduce((sum, item) => sum + (grade(item, answers[item.id]) ? item.points : 0), 0)
      return { topic, percent: Math.round((got / (items.length * 10)) * 100) }
    })
    const weakUnits = [...new Set(
      topicRows
        .filter((row) => row.percent < 60)
        .map((row) => EXAM_QUESTIONS.find((item) => item.topic === row.topic)?.unit ?? 0),
    )]
    return (
      <div className="mx-auto w-full max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border-2 border-line bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-grass-soft px-4 py-2 text-lg font-black text-grass-dark">
              {result.mock ? '模拟考结束' : '练习完成'}
            </span>
            <button onClick={exit} aria-label="退出" className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-line bg-white text-[#A3A3A3]">
              <X size={24} strokeWidth={3} />
            </button>
          </div>
          <div className="mt-6 flex flex-wrap items-end gap-4">
            <span className="text-7xl font-black leading-none text-grass">{result.score}</span>
            <span className="pb-2 text-3xl font-black text-[#A3A3A3]">/ 100</span>
            <div className="ml-auto flex items-center gap-2 rounded-2xl bg-sky-soft px-4 py-2 text-xl font-black text-sky-dark">
              <Clock size={22} strokeWidth={3} />
              {fmtClock(result.seconds)}
            </div>
          </div>
          <p className="mt-3 text-2xl font-black leading-snug">
            {result.score >= 90 ? '这水平可以直接上考场。' : result.score >= 60 ? '基础在线，薄弱点再补一轮。' : '先把薄弱单元过一遍，再回来。'}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            {topicRows.map((row) => (
              <div key={row.topic} className="flex items-center gap-3">
                <span className="w-24 shrink-0 text-lg font-black text-[#5C5C5C]">{row.topic}</span>
                <div className="h-6 flex-1 overflow-hidden rounded-full bg-[#EFEFEF]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(row.percent, 2)}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 22 }}
                    className={`h-full rounded-full ${row.percent >= 80 ? 'bg-grass' : row.percent >= 60 ? 'bg-sun' : 'bg-coral'}`}
                  />
                </div>
                <span className="w-14 text-right text-lg font-black">{row.percent}%</span>
              </div>
            ))}
          </div>
          {weakUnits.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-3">
              {weakUnits.map((unit) => (
                <button
                  key={unit}
                  onClick={() => onJumpToUnit(unit)}
                  className="flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#1899D6] bg-sky px-5 py-3 text-lg font-black text-white transition-all active:translate-y-[2px] active:border-b-2"
                >
                  去补 {UNIT_NAMES[unit]}
                  <ArrowRight size={20} strokeWidth={4} />
                </button>
              ))}
            </div>
          )}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => start(result.mock ? 'mock' : 'practice')}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-[#E5B400] bg-sun px-6 py-4 text-xl font-black text-ink transition-all active:translate-y-[2px] active:border-b-2"
            >
              <RotateCcw size={22} strokeWidth={3} />
              再来一次
            </button>
            <button
              onClick={exit}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-[#46A302] bg-grass px-6 py-4 text-xl font-black text-white transition-all active:translate-y-[2px] active:border-b-2"
            >
              回到考试
            </button>
          </div>
        </motion.div>
        {exams.length > 0 && (
          <div className="mt-4 rounded-3xl border-2 border-line bg-white p-5">
            <div className="flex items-center gap-2 text-xl font-black text-[#5C5C5C]">
              <Trophy size={22} strokeWidth={3} className="text-sun-dark" />
              最近成绩
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {[...exams].reverse().slice(0, 5).map((record, recordIndex) => (
                <span key={`${record.at}-${recordIndex}`} className="rounded-xl bg-canvas px-3 py-2 text-lg font-black">
                  {record.score}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  if (!mode) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <div className="rounded-3xl border-2 border-line bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sun-soft text-sun-dark">
              <Trophy size={30} strokeWidth={3} />
            </span>
            <div>
              <h2 className="text-2xl font-black sm:text-3xl">期末 + 408 真题</h2>
              <p className="text-xl font-bold text-[#5C5C5C]">7 道单选，3 道动手题。</p>
            </div>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => start('practice')}
              className="rounded-3xl border-2 border-b-4 border-line bg-white p-5 text-left transition-all hover:border-[#1899D6] active:translate-y-[2px] active:border-b-2"
            >
              <div className="flex items-center gap-2 text-2xl font-black">
                <Lightbulb size={26} strokeWidth={3} className="text-sky" />
                练习模式
              </div>
              <p className="mt-2 text-lg font-bold text-[#5C5C5C]">每题都能展开分步思路。</p>
            </button>
            <button
              onClick={() => start('mock')}
              className="rounded-3xl border-2 border-b-4 border-line bg-white p-5 text-left transition-all hover:border-[#58CC02] active:translate-y-[2px] active:border-b-2"
            >
              <div className="flex items-center gap-2 text-2xl font-black">
                <Clock size={26} strokeWidth={3} className="text-grass" />
                模拟考模式
              </div>
              <p className="mt-2 text-lg font-bold text-[#5C5C5C]">20 分钟，交卷后出分。</p>
            </button>
          </div>
          {exams.length > 0 && (
            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-canvas p-4">
              <Trophy size={22} strokeWidth={3} className="text-sun-dark" />
              <span className="text-lg font-black">最高 {Math.max(...exams.map((record) => record.score))} 分</span>
              <span className="text-lg font-black text-[#8A8A8A]">最近 {exams[exams.length - 1].score} 分</span>
            </div>
          )}
        </div>
      </div>
    )
  }

  const value = answers[question.id]
  const revealed = !mock && checked[question.id]
  const isCorrect = revealed ? grade(question, value) : null

  const check = () => {
    setChecked((current) => ({ ...current, [question.id]: true }))
    play(grade(question, value) ? 'ding' : 'dong')
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 pb-28 md:pb-0">
      <div className="flex items-center gap-3">
        <button onClick={exit} aria-label="退出" className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-line bg-white text-[#A3A3A3]">
          <X size={26} strokeWidth={3} />
        </button>
        <div className="h-5 flex-1 overflow-hidden rounded-full bg-[#E5E5E5]">
          <motion.div className="h-full rounded-full bg-grass" animate={{ width: `${Math.max(3, (answered / total) * 100)}%` }} />
        </div>
        {mock && (
          <div className={`flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xl font-black ${secondsLeft < 120 ? 'bg-coral-soft text-coral-dark' : 'bg-sky-soft text-sky-dark'}`}>
            <Clock size={20} strokeWidth={3} />
            {fmtClock(secondsLeft)}
          </div>
        )}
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
          className="rounded-3xl border-2 border-line bg-white p-5 sm:p-6"
        >
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-sky-soft px-3 py-1.5 text-lg font-black text-sky-dark">{question.topic}</span>
            <span className="rounded-full bg-sun-soft px-3 py-1.5 text-lg font-black text-[#B98A00]">{question.points} 分</span>
          </div>
          <h2 className="mt-4 text-xl font-black leading-relaxed sm:text-2xl">{question.prompt}</h2>

          {question.kind === 'single' && (
            <div className="mt-5 flex flex-col gap-3">
              {question.options.map((option, optionIndex) => {
                const picked = value === optionIndex
                const correct = revealed && optionIndex === question.answer
                const wrong = revealed && picked && optionIndex !== question.answer
                return (
                  <button
                    key={option}
                    data-option={optionIndex}
                    onClick={() => {
                      if (revealed) return
                      setValue(optionIndex)
                      if (!mock) setChecked((current) => ({ ...current, [question.id]: true }))
                    }}
                    className={`flex items-center gap-4 rounded-2xl border-2 border-b-4 px-4 py-3.5 text-left text-lg font-bold transition-all active:translate-y-[2px] active:border-b-2 sm:text-xl ${
                      correct
                        ? 'border-grass-dark bg-grass-soft text-grass-dark'
                        : wrong
                          ? 'border-[#EA2B2B] bg-coral-soft text-coral-dark'
                          : picked
                            ? 'border-sky-dark bg-sky-soft text-sky-dark'
                            : 'border-line bg-white text-ink'
                    }`}
                  >
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 text-base font-black ${picked ? 'border-current bg-white/60' : 'border-line bg-canvas text-[#8A8A8A]'}`}>
                      {String.fromCharCode(65 + optionIndex)}
                    </span>
                    {option}
                  </button>
                )
              })}
            </div>
          )}

          {question.kind === 'fill' && (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border-2 border-line bg-white p-2">
                <GraphBoard
                  layout={question.layout}
                  vertices={question.vertices}
                  edges={question.edges}
                  directed={question.directed}
                  edgeLabels={question.edgeLabels}
                  labels={question.nodes ? Object.fromEntries(question.nodes.map((node) => [node.id, node.label])) : undefined}
                />
              </div>
              <div className="flex flex-col gap-3">
                {question.blanks.map((blank, blankIndex) => (
                  <label key={blank.label} className="flex items-center gap-3 rounded-2xl border-2 border-line bg-white px-4 py-3">
                    <span className="text-xl font-black">{blank.label}</span>
                    <input
                      value={(Array.isArray(value) ? value[blankIndex] : '') ?? ''}
                      onChange={(event) => {
                        const next = Array.isArray(value) ? [...value] : question.blanks.map(() => '')
                        next[blankIndex] = event.target.value
                        setValue(next)
                      }}
                      disabled={revealed}
                      inputMode="numeric"
                      className={`ml-auto w-24 rounded-xl border-2 px-3 py-2 text-center text-2xl font-black outline-none ${
                        revealed
                          ? sameNumber((Array.isArray(value) ? value[blankIndex] : '') ?? '', blank.answer)
                            ? 'border-grass bg-grass-soft text-grass-dark'
                            : 'border-coral bg-coral-soft text-coral-dark'
                          : 'border-line bg-canvas focus:border-sky'
                      }`}
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {question.kind === 'critical' && (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border-2 border-line bg-white p-2">
                <GraphBoard
                  layout={question.layout}
                  vertices={question.vertices}
                  edges={question.edges}
                  directed
                  edgeLabels={question.edgeLabels}
                  onEdgeClick={(id) => {
                    if (revealed) return
                    const current = typeof value === 'object' && !Array.isArray(value) ? value : { edges: [], value: '' }
                    const edges = current.edges.includes(id) ? current.edges.filter((item) => item !== id) : [...current.edges, id]
                    setValue({ ...current, edges })
                  }}
                  edgeStyles={Object.fromEntries(
                    question.edges.map((edge) => {
                      const current = typeof value === 'object' && !Array.isArray(value) ? value : { edges: [], value: '' }
                      const picked = current.edges.includes(edge.id)
                      const expected = ['0-2', '2-3', '3-4'].includes(edge.id)
                      return [
                        edge.id,
                        revealed
                          ? expected
                            ? { color: '#58CC02', width: 10 }
                            : picked
                              ? { color: '#FF4B4B', width: 10 }
                              : {}
                          : picked
                            ? { color: '#FFC800', width: 10 }
                            : {},
                      ]
                    }),
                  )}
                />
              </div>
              <div className="flex flex-col gap-3">
                <label className="flex items-center gap-3 rounded-2xl border-2 border-line bg-white px-4 py-3">
                  <span className="text-xl font-black">{question.blank.label}</span>
                  <input
                    value={typeof value === 'object' && !Array.isArray(value) ? value.value : ''}
                    onChange={(event) => {
                      const current = typeof value === 'object' && !Array.isArray(value) ? value : { edges: [], value: '' }
                      setValue({ ...current, value: event.target.value })
                    }}
                    disabled={revealed}
                    inputMode="numeric"
                    className={`ml-auto w-24 rounded-xl border-2 px-3 py-2 text-center text-2xl font-black outline-none ${
                      revealed
                        ? sameNumber(typeof value === 'object' && !Array.isArray(value) ? value.value : '', question.blank.answer)
                          ? 'border-grass bg-grass-soft text-grass-dark'
                          : 'border-coral bg-coral-soft text-coral-dark'
                        : 'border-line bg-canvas focus:border-sky'
                    }`}
                  />
                </label>
                <div className="rounded-2xl border-2 border-line bg-white p-4 text-lg font-black">
                  {revealed ? (
                    isCorrect ? (
                      <span className="text-grass-dark">关键路径标对了。</span>
                    ) : (
                      <span className="text-coral-dark">关键路径是 0 → 2 → 3 → 4。</span>
                    )
                  ) : (
                    <span className="text-[#5C5C5C]">点边标记关键活动</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {!mock && !revealed && (
            <div className="mt-4 flex items-center gap-3">
              <button
                data-guide
                onClick={() => setGuide((current) => ({ ...current, [question.id]: !current[question.id] }))}
                className="flex items-center gap-2 rounded-2xl border-2 border-b-4 border-line bg-white px-5 py-3 text-lg font-black text-[#5C5C5C] transition-all active:translate-y-[2px] active:border-b-2"
              >
                <Lightbulb size={20} strokeWidth={3} className="text-sky" />
                {guide[question.id] ? '收起思路' : '展开思路'}
              </button>
              {question.kind !== 'single' && !guide[question.id] && (
                <button
                  onClick={check}
                  className="flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#1899D6] bg-sky px-5 py-3 text-lg font-black text-white transition-all active:translate-y-[2px] active:border-b-2"
                >
                  <Check size={20} strokeWidth={4} />
                  检查
                </button>
              )}
            </div>
          )}

          <AnimatePresence>
            {!mock && !revealed && guide[question.id] && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="mt-3 rounded-2xl border-2 border-sky bg-sky-soft p-4">
                  <div className="flex items-center gap-2 text-xl font-black text-sky-dark">
                    <Lightbulb size={22} strokeWidth={3} />
                    分步思路
                    <MiniFigure kind={question.figure} />
                  </div>
                  <ol className="mt-2 flex flex-col gap-1 text-lg font-bold leading-relaxed text-ink">
                    {question.explanation.map((line, lineIndex) => (
                      <li key={line} className="flex gap-2">
                        <span className="text-[#8A8A8A]">{lineIndex + 1}</span>
                        {line}
                      </li>
                    ))}
                  </ol>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {revealed && isCorrect !== null && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className={`mt-3 rounded-2xl border-2 p-4 ${isCorrect ? 'border-grass bg-grass-soft' : 'border-[#EA2B2B] bg-coral-soft'}`}>
                  <div className="flex items-center gap-2 text-xl font-black">
                    {isCorrect ? <Flame size={22} className="text-grass-dark" /> : <Lightbulb size={22} className="text-coral-dark" />}
                    <span className={isCorrect ? 'text-grass-dark' : 'text-coral-dark'}>{isCorrect ? '答对了' : '这一步走偏了'}</span>
                    <MiniFigure kind={question.figure} />
                  </div>
                  <ol className="mt-2 flex flex-col gap-1 text-lg font-bold leading-relaxed">
                    {question.explanation.map((line, lineIndex) => (
                      <li key={line} className="flex gap-2">
                        <span className="text-[#A3A3A3]">{lineIndex + 1}</span>
                        {line}
                      </li>
                    ))}
                  </ol>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      <div className="fixed inset-x-0 bottom-[calc(4rem_+_env(safe-area-inset-bottom))] z-20 flex flex-wrap items-center gap-2 border-t-2 border-line bg-canvas/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:mt-2 md:flex-nowrap md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        <button
          onClick={() => setIndex((current) => Math.max(0, current - 1))}
          disabled={index === 0}
          className="flex items-center gap-1 rounded-2xl border-2 border-b-4 border-line bg-white px-4 py-3 text-lg font-black text-[#5C5C5C] transition-all active:translate-y-[2px] active:border-b-2 disabled:opacity-40"
        >
          <ChevronLeft size={20} strokeWidth={4} />
          上一题
        </button>
        <span className="hidden text-lg font-black text-[#8A8A8A] sm:inline">已答 {answered}/{total}</span>
        {index < total - 1 ? (
          <button
            onClick={() => setIndex((current) => current + 1)}
            className="ml-auto flex items-center gap-1 rounded-2xl border-2 border-b-4 border-[#46A302] bg-grass px-6 py-3 text-lg font-black text-white transition-all active:translate-y-[2px] active:border-b-2"
          >
            下一题
            <ChevronRight size={20} strokeWidth={4} />
          </button>
        ) : (
          <button
            onClick={() => submit()}
            className="ml-auto flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#E5B400] bg-sun px-6 py-3 text-lg font-black text-ink transition-all active:translate-y-[2px] active:border-b-2"
          >
            {mock ? '交卷' : '看结果'}
            <ArrowRight size={20} strokeWidth={4} />
          </button>
        )}
      </div>
    </div>
  )
}
