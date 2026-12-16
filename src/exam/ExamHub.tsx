import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, ChevronLeft, ChevronRight, Clock, Flame, Lightbulb, RotateCcw, Trophy, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import GraphBoard from '../components/GraphBoard'
import MiniFigure from '../components/MiniFigure'
import QuestionFigure from '../components/QuestionFigure'
import { play } from '../lib/sound'
import type { ExamRecord } from '../lib/useProgress'
import { EXAM_QUESTIONS, EXAM_SECONDS, UNIT_NAMES, type ExamQuestion } from './examQuestions'

type AnswerValue = number | string[] | string[][] | { edges: string[]; blanks: string[] }

type Props = {
  exams: ExamRecord[]
  addExam: (record: ExamRecord) => void
  onJumpToUnit: (unit: number) => void
}

const fmtClock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

const blankValue = (value: AnswerValue | undefined): { edges: string[]; blanks: string[] } =>
  value !== undefined && typeof value === 'object' && !Array.isArray(value)
    ? { edges: value.edges ?? [], blanks: value.blanks ?? [] }
    : { edges: [], blanks: [] }

const stringList = (value: AnswerValue | undefined): string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string') ? (value as string[]) : []

const gridValue = (value: AnswerValue | undefined, rows: number, cols: number): string[][] => {
  const base = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ''))
  if (!Array.isArray(value) || !Array.isArray(value[0])) return base
  return base.map((row, rowIndex) => row.map((_, colIndex) => (value as string[][])[rowIndex]?.[colIndex] ?? ''))
}

const shuffle = <T,>(items: T[]): T[] => {
  const pool = [...items]
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    ;[pool[index], pool[swap]] = [pool[swap], pool[index]]
  }
  return pool
}

const isJudgment = (question: ExamQuestion) =>
  question.kind === 'single' && question.options.length === 2 && question.options[0] === '对'

const drawPaper = (): ExamQuestion[] => {
  const picked: ExamQuestion[] = []
  const take = (question: ExamQuestion | undefined) => {
    if (question && !picked.some((item) => item.id === question.id)) picked.push(question)
  }
  const groups = [
    (question: ExamQuestion) => question.kind === 'single' && !isJudgment(question),
    isJudgment,
    (question: ExamQuestion) => question.kind === 'fill',
    (question: ExamQuestion) => question.kind === 'order',
  ]
  for (const match of groups) take(shuffle(EXAM_QUESTIONS.filter(match))[0])
  for (const question of shuffle(EXAM_QUESTIONS)) {
    if (picked.length >= 10) break
    take(question)
  }
  return shuffle(picked)
}

const sameNumber = (a: string, b: string) => {
  const left = a.trim()
  if (left === '') return false
  if (b === '∞' || b === 'INF') return left === '∞' || left.toUpperCase() === 'INF'
  return Number(left) === Number(b)
}

const hasAnswer = (question: ExamQuestion, value: AnswerValue | undefined): boolean => {
  if (value === undefined) return false
  if (question.kind === 'single') return typeof value === 'number'
  if (question.kind === 'order') return Array.isArray(value) && value.length === question.answer.length
  if (question.kind === 'table') {
    if (!Array.isArray(value) || !Array.isArray(value[0])) return false
    return question.answers.every((row, rowIndex) =>
      row.every((_, colIndex) => ((value as string[][])[rowIndex]?.[colIndex] ?? '').trim() !== ''),
    )
  }
  const payload = blankValue(value)
  const blanksFilled = question.blanks.every((_, index) => (payload.blanks[index] ?? '').trim() !== '')
  if (question.kind === 'critical') return payload.edges.length === question.criticalEdges.length && blanksFilled
  return blanksFilled
}

const sameSet = (a: string[], b: string[]) => {
  const left = [...new Set(a)].sort()
  const right = [...new Set(b)].sort()
  return left.length === right.length && left.every((item, index) => item === right[index])
}

function grade(question: ExamQuestion, value: AnswerValue | undefined): boolean {
  if (value === undefined) return false
  if (question.kind === 'single') return value === question.answer
  if (question.kind === 'fill') {
    if (!Array.isArray(value)) return false
    return question.blanks.every((blank, index) => sameNumber((value as string[])[index] ?? '', blank.answer))
  }
  if (question.kind === 'order') {
    if (!Array.isArray(value)) return false
    return (value as string[]).length === question.answer.length && (value as string[]).every((item, index) => item === question.answer[index])
  }
  if (question.kind === 'table') {
    if (!Array.isArray(value) || value.length === 0 || Array.isArray(value[0]) === false) return false
    return question.answers.every((row, rowIndex) =>
      row.every((cell, colIndex) => sameNumber((value as string[][])[rowIndex]?.[colIndex] ?? '', cell)),
    )
  }
  if (typeof value !== 'object' || Array.isArray(value)) return false
  return (
    sameSet(value.edges, question.criticalEdges) &&
    question.blanks.every((blank, index) => sameNumber(value.blanks[index] ?? '', blank.answer))
  )
}

export default function ExamHub({ exams, addExam, onJumpToUnit }: Props) {
  const [mode, setMode] = useState<'practice' | 'mock' | null>(null)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({})
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [guide, setGuide] = useState<Record<string, boolean>>({})
  const [secondsLeft, setSecondsLeft] = useState(EXAM_SECONDS)
  const [paper, setPaper] = useState<ExamQuestion[]>([])
  const [result, setResult] = useState<{ score: number; seconds: number; mock: boolean } | null>(null)
  const [confirmSubmit, setConfirmSubmit] = useState(false)

  const question = paper[index]
  const total = paper.length
  const answered = paper.filter((item) => hasAnswer(item, answers[item.id])).length
  const unanswered = total - answered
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
    setConfirmSubmit(false)
    const score = paper.reduce((sum, item) => sum + (grade(item, answers[item.id]) ? item.points : 0), 0)
    const used = EXAM_SECONDS - secondsLeft
    setResult({ score, seconds: used, mock })
    play(score >= 60 ? 'win' : 'dong')
    if (mock || auto) addExam({ at: new Date().toISOString(), score, total: 100, seconds: used })
  }

  const requestSubmit = () => {
    if (result) return
    if (unanswered > 0) {
      setConfirmSubmit(true)
      return
    }
    submit()
  }

  useEffect(() => {
    if (mock && secondsLeft === 0 && !result) submit(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, mock, result])

  const start = (next: 'practice' | 'mock') => {
    setMode(next)
    setPaper(drawPaper())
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
    const topicRows = [...new Set(paper.map((item) => item.topic))].map((topic) => {
      const items = paper.filter((item) => item.topic === topic)
      const got = items.reduce((sum, item) => sum + (grade(item, answers[item.id]) ? item.points : 0), 0)
      const possible = items.reduce((sum, item) => sum + item.points, 0)
      return { topic, percent: Math.round((got / possible) * 100) }
    })
    const weakUnits = [...new Set(
      topicRows
        .filter((row) => row.percent < 60)
        .map((row) => paper.find((item) => item.topic === row.topic)?.unit ?? 0),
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
              <h2 className="text-2xl font-black sm:text-3xl">教材第 8 章 · 真题考场</h2>
              <p className="text-xl font-bold text-[#5C5C5C]">{EXAM_QUESTIONS.length} 道题库，随机抽 10 道，每题 10 分。</p>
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
  const cv = blankValue(value)
  const ov = stringList(value)
  const tv = question.kind === 'table' ? gridValue(value, question.rows.length, question.cols.length) : []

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
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-sky-soft px-3 py-1.5 text-lg font-black text-sky-dark">{question.topic}</span>
            {question.kind === 'single' && question.options.length === 2 && question.options[0] === '对' && (
              <span className="rounded-full bg-grass-soft px-3 py-1.5 text-lg font-black text-grass-dark">判断</span>
            )}
            {question.source.includes('接口') && (
              <span className="rounded-full bg-[#F3E8FF] px-3 py-1.5 text-lg font-black text-[#8B44C7]">接口设计</span>
            )}
            <span className="rounded-full bg-sun-soft px-3 py-1.5 text-lg font-black text-[#B98A00]">{question.source}</span>
            <span className="rounded-full bg-canvas px-3 py-1.5 text-lg font-black text-[#5C5C5C]">{question.points} 分</span>
          </div>
          <h2 className="mt-4 text-xl font-black leading-relaxed sm:text-2xl">{question.prompt}</h2>
          {question.figureSpec && <QuestionFigure spec={question.figureSpec} />}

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
            <div className={`mt-4 grid gap-4 ${question.layout ? 'lg:grid-cols-2' : ''}`}>
              {question.layout && question.vertices && question.edges && (
                <div className="rounded-2xl border-2 border-line bg-white p-2">
                  <GraphBoard
                    animateIn={false}
                    layout={question.layout}
                    vertices={question.vertices}
                    edges={question.edges}
                    directed={question.directed}
                    edgeLabels={question.edgeLabels}
                    labels={question.nodes ? Object.fromEntries(question.nodes.map((node) => [node.id, node.label])) : undefined}
                  />
                </div>
              )}
              <div className="flex flex-col gap-3">
                {question.blanks.map((blank, blankIndex) => (
                  <label key={blank.label} className="flex items-center gap-3 rounded-2xl border-2 border-line bg-white px-4 py-3">
                    <span className="text-xl font-black">{blank.label}</span>
                    <input
                      value={stringList(value)[blankIndex] ?? ''}
                      onChange={(event) => {
                        const next = stringList(value).length ? [...stringList(value)] : question.blanks.map(() => '')
                        next[blankIndex] = event.target.value
                        setValue(next)
                      }}
                      disabled={revealed}
                      inputMode="numeric"
                      className={`ml-auto w-24 rounded-xl border-2 px-3 py-2 text-center text-2xl font-black outline-none ${
                        revealed
                          ? sameNumber(stringList(value)[blankIndex] ?? '', blank.answer)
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
                  animateIn={false}
                  radius={26}
                  layout={question.layout}
                  vertices={question.vertices}
                  edges={question.edges}
                  directed
                  showWeights
                  edgeLabels={question.edgeLabels}
                  onEdgeClick={(id) => {
                    if (revealed) return
                    const edges = cv.edges.includes(id) ? cv.edges.filter((item) => item !== id) : [...cv.edges, id]
                    setValue({ edges, blanks: cv.blanks })
                  }}
                  edgeStyles={Object.fromEntries(
                    question.edges.map((edge) => {
                      const picked = cv.edges.includes(edge.id)
                      const expected = question.criticalEdges.includes(edge.id)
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
                {question.blanks.map((blank, blankIndex) => (
                  <label key={blank.label} className="flex items-center gap-3 rounded-2xl border-2 border-line bg-white px-4 py-3">
                    <span className="text-xl font-black">{blank.label}</span>
                    <input
                      value={cv.blanks[blankIndex] ?? ''}
                      onChange={(event) => {
                        const next = question.blanks.map((_, index) => cv.blanks[index] ?? '')
                        next[blankIndex] = event.target.value
                        setValue({ edges: cv.edges, blanks: next })
                      }}
                      disabled={revealed}
                      inputMode="numeric"
                      className={`ml-auto w-28 rounded-xl border-2 px-3 py-2 text-center text-2xl font-black outline-none ${
                        revealed
                          ? sameNumber(cv.blanks[blankIndex] ?? '', blank.answer)
                            ? 'border-grass bg-grass-soft text-grass-dark'
                            : 'border-coral bg-coral-soft text-coral-dark'
                          : 'border-line bg-canvas focus:border-sky'
                      }`}
                    />
                  </label>
                ))}
                <div className="rounded-2xl border-2 border-line bg-white p-4 text-lg font-black">
                  {revealed ? (
                    <span className={isCorrect ? 'text-grass-dark' : 'text-coral-dark'}>
                      关键路径：{question.criticalEdges.map((id) => question.edgeLabels[id] ?? id).join(' → ')}
                    </span>
                  ) : (
                    <span className="text-[#5C5C5C]">已点关键活动 {cv.edges.length} 条</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {question.kind === 'order' && (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border-2 border-line bg-white p-2">
                <GraphBoard
                  animateIn={false}
                  layout={question.layout}
                  vertices={question.vertices}
                  edges={question.edges}
                  directed={question.directed}
                  showWeights={question.showWeights}
                  edgeLabels={question.edgeLabels}
                  onEdgeClick={
                    question.pick === 'edge'
                      ? (id) => {
                          if (revealed) return
                          setValue(ov.includes(id) ? ov.filter((item) => item !== id) : [...ov, id])
                        }
                      : undefined
                  }
                  onVertexClick={
                    question.pick === 'vertex'
                      ? (id) => {
                          if (revealed) return
                          const key = String(id)
                          setValue(ov.includes(key) ? ov.filter((item) => item !== key) : [...ov, key])
                        }
                      : undefined
                  }
                  edgeStyles={
                    question.pick === 'edge'
                      ? Object.fromEntries(
                          question.edges.map((edge) => {
                            const picked = ov.includes(edge.id)
                            const expected = question.answer.includes(edge.id)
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
                        )
                      : undefined
                  }
                  vertexStyles={
                    question.pick === 'vertex'
                      ? Object.fromEntries(
                          question.vertices.map((id) => {
                            const picked = ov.includes(String(id))
                            return [
                              id,
                              revealed
                                ? { fill: picked ? '#FFDFE0' : '#FFFFFF', stroke: picked ? '#FF4B4B' : '#3C3C3C' }
                                : picked
                                  ? { fill: '#FFF4CC', stroke: '#E5B400' }
                                  : {},
                            ]
                          }),
                        )
                      : undefined
                  }
                />
              </div>
              <div className="flex flex-col gap-3">
                <div className="min-h-24 rounded-2xl border-2 border-line bg-white p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {ov.length === 0 && <span className="text-lg font-black text-[#A3A3A3]">0 步</span>}
                    {ov.map((id, order) => (
                      <span key={`${id}-${order}`} className="flex items-center gap-1 rounded-full bg-sun-soft px-3 py-1.5 text-lg font-black text-[#B98A00]">
                        <span className="grid h-6 w-6 place-items-center rounded-full bg-sun text-sm text-ink">{order + 1}</span>
                        {question.edgeLabels?.[id] ?? id}
                      </span>
                    ))}
                  </div>
                </div>
                {!revealed && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setValue(ov.slice(0, -1))}
                      disabled={ov.length === 0}
                      className="flex-1 rounded-2xl border-2 border-b-4 border-line bg-white px-4 py-3 text-lg font-black text-[#5C5C5C] disabled:opacity-40"
                    >
                      撤销一步
                    </button>
                    <button
                      onClick={() => setValue([])}
                      disabled={ov.length === 0}
                      className="flex-1 rounded-2xl border-2 border-b-4 border-line bg-white px-4 py-3 text-lg font-black text-[#5C5C5C] disabled:opacity-40"
                    >
                      重选
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {question.kind === 'table' && (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border-2 border-line bg-white p-2">
                <GraphBoard
                  animateIn={false}
                  layout={question.layout}
                  vertices={question.vertices}
                  edges={question.edges}
                  directed={question.directed}
                  edgeLabels={question.edgeLabels}
                  showWeights
                />
              </div>
              <div className="overflow-x-auto rounded-2xl border-2 border-line bg-white p-2">
                <table className="w-full border-separate border-spacing-0 sm:border-spacing-1">
                  <thead>
                    <tr>
                      <th className="min-w-16 px-1 text-base font-black text-[#8A8A8A]">轮次</th>
                      {question.cols.map((col) => (
                        <th key={col} className="min-w-8 px-0.5 text-base font-black text-[#5C5C5C] sm:min-w-12 sm:px-1">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {question.rows.map((row, rowIndex) => (
                      <tr key={row}>
                        <th className="whitespace-nowrap px-1 text-left text-base font-black text-[#8A8A8A]">{row}</th>
                        {question.cols.map((col, colIndex) => {
                          const cell = tv[rowIndex]?.[colIndex] ?? ''
                          const right = sameNumber(cell, question.answers[rowIndex][colIndex])
                          return (
                            <td key={col}>
                              <input
                                value={cell}
                                onChange={(event) => {
                                  const next = gridValue(value, question.rows.length, question.cols.length)
                                  next[rowIndex][colIndex] = event.target.value
                                  setValue(next)
                                }}
                                disabled={revealed}
                                inputMode="text"
                                className={`h-10 w-8 rounded-lg border-2 text-center text-base font-black outline-none sm:w-12 ${
                                  revealed
                                    ? right
                                      ? 'border-grass bg-grass-soft text-grass-dark'
                                      : 'border-coral bg-coral-soft text-coral-dark'
                                    : 'border-line bg-canvas focus:border-sky'
                                }`}
                              />
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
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
        {mock && !result && index < total - 1 && (
          <button
            onClick={requestSubmit}
            className="rounded-2xl border-2 border-b-4 border-[#E5B400] bg-sun px-3 py-3 text-lg font-black text-ink transition-all active:translate-y-[2px] active:border-b-2"
          >
            交卷
          </button>
        )}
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
            onClick={() => (mock ? requestSubmit() : submit())}
            className="ml-auto flex items-center gap-2 rounded-2xl border-2 border-b-4 border-[#E5B400] bg-sun px-6 py-3 text-lg font-black text-ink transition-all active:translate-y-[2px] active:border-b-2"
          >
            {mock ? '交卷' : '看结果'}
            <ArrowRight size={20} strokeWidth={4} />
          </button>
        )}
      </div>

      <AnimatePresence>
        {confirmSubmit && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[#3C3C3C]/50 p-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-full max-w-md rounded-3xl border-2 border-line bg-white p-6 text-center"
              initial={{ scale: 0.9, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            >
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-sun-soft">
                <Clock size={40} strokeWidth={3} className="text-[#B98A00]" />
              </div>
              <h3 className="mt-4 text-2xl font-black">还有 {unanswered} 题没做</h3>
              <p className="mt-2 text-xl font-bold text-[#5C5C5C]">现在交卷，这些题按 0 分算。</p>
              <button
                onClick={() => setConfirmSubmit(false)}
                className="mt-6 w-full rounded-2xl border-2 border-b-4 border-[#46A302] bg-grass px-6 py-3.5 text-xl font-black text-white transition-all active:translate-y-[2px] active:border-b-2"
              >
                继续作答
              </button>
              <button
                onClick={() => submit()}
                className="mt-3 w-full rounded-2xl border-2 border-b-4 border-[#E5E5E5] bg-white px-6 py-3.5 text-xl font-black text-[#8A8A8A] transition-all active:translate-y-[2px] active:border-b-2"
              >
                仍然交卷
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
