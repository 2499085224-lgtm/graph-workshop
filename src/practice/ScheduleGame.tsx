import { motion } from 'framer-motion'
import { Heart, Lock, RotateCcw, Star, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import GraphBoard, { type BoardEdge } from '../components/GraphBoard'
import { play } from '../lib/sound'

type Level = {
  layout: Record<number, { x: number; y: number }>
  names: Record<number, string>
  edges: BoardEdge[]
}

const LEVELS: Level[] = [
  {
    layout: { 0: { x: 62, y: 116 }, 1: { x: 62, y: 300 }, 2: { x: 200, y: 208 }, 3: { x: 340, y: 116 }, 4: { x: 340, y: 300 } },
    names: { 0: '高数', 1: '线代', 2: '离散', 3: '数构', 4: '算法' },
    edges: [
      { id: '0-1', from: 0, to: 1 },
      { id: '0-2', from: 0, to: 2 },
      { id: '1-3', from: 1, to: 3 },
      { id: '2-3', from: 2, to: 3 },
      { id: '3-4', from: 3, to: 4 },
    ],
  },
  {
    layout: {
      0: { x: 56, y: 92 },
      1: { x: 56, y: 308 },
      2: { x: 170, y: 200 },
      3: { x: 276, y: 92 },
      4: { x: 276, y: 308 },
      5: { x: 368, y: 146 },
      6: { x: 440, y: 280 },
    },
    names: { 0: '高数', 1: '线代', 2: '离散', 3: '数构', 4: '算法', 5: 'OS', 6: '网络' },
    edges: [
      { id: '0-1', from: 0, to: 1 },
      { id: '0-2', from: 0, to: 2 },
      { id: '1-3', from: 1, to: 3 },
      { id: '2-3', from: 2, to: 3 },
      { id: '3-4', from: 3, to: 4 },
      { id: '2-5', from: 2, to: 5 },
      { id: '5-6', from: 5, to: 6 },
      { id: '4-6', from: 4, to: 6 },
    ],
  },
  {
    layout: {
      0: { x: 70, y: 120 },
      1: { x: 70, y: 300 },
      2: { x: 196, y: 300 },
      3: { x: 196, y: 120 },
      4: { x: 330, y: 120 },
      5: { x: 424, y: 210 },
      6: { x: 330, y: 300 },
    },
    names: { 0: '高数', 1: '线代', 2: '数构', 3: '算法', 4: '离散', 5: 'OS', 6: '网络' },
    edges: [
      { id: '0-1', from: 0, to: 1 },
      { id: '1-2', from: 1, to: 2 },
      { id: '2-3', from: 2, to: 3 },
      { id: '3-0', from: 3, to: 0 },
      { id: '4-5', from: 4, to: 5 },
      { id: '5-6', from: 5, to: 6 },
      { id: '6-2', from: 6, to: 2 },
    ],
  },
]

type Props = {
  best: number
  recordStars: (stars: number) => void
  onExit: () => void
}

export default function ScheduleGame({ best, recordStars, onExit }: Props) {
  const [levelIndex, setLevelIndex] = useState(0)
  const [solved, setSolved] = useState<number[]>([])
  const [hearts, setHearts] = useState(3)
  const [shake, setShake] = useState<number | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [won, setWon] = useState(false)
  const [stars, setStars] = useState(0)
  const [declared, setDeclared] = useState(false)

  const level = LEVELS[levelIndex]
  const vertices = Object.keys(level.layout).map(Number)
  const remaining = vertices.filter((id) => !solved.includes(id))
  const visibleEdges = level.edges.filter((edge) => !solved.includes(edge.from) && !solved.includes(edge.to))

  const indeg = useMemo(() => {
    const map: Record<number, number> = Object.fromEntries(vertices.map((id) => [id, 0]))
    for (const edge of visibleEdges) map[edge.to] += 1
    return map
  }, [visibleEdges, vertices])

  const stuck = remaining.length > 0 && remaining.every((id) => indeg[id] > 0)

  const reset = (nextLevel = levelIndex) => {
    setLevelIndex(nextLevel)
    setSolved([])
    setHearts(3)
    setShake(null)
    setMessage(null)
    setWon(false)
    setDeclared(false)
  }

  const finish = (earned: number) => {
    setWon(true)
    setStars(earned)
    recordStars(earned)
    play('win')
  }

  const clickNode = (id: number) => {
    if (won || solved.includes(id)) return
    if (indeg[id] === 0) {
      const nextSolved = [...solved, id]
      setSolved(nextSolved)
      setMessage(null)
      play('pop')
      if (nextSolved.length === vertices.length) {
        finish(Math.max(1, hearts))
      }
      return
    }
    const nextHearts = hearts - 1
    setHearts(nextHearts)
    setShake(id)
    setMessage(`${level.names[id]} 还有前置课没修。`)
    play('heart')
    window.setTimeout(() => setShake(null), 500)
    if (nextHearts <= 0) {
      setMessage('心用完了，这一关重来。')
      window.setTimeout(() => reset(), 1400)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <div className="flex items-center gap-3">
        <button onClick={onExit} aria-label="退出" className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-line bg-white text-[#A3A3A3]">
          <X size={26} strokeWidth={3} />
        </button>
        <h2 className="text-2xl font-black">排课消消乐</h2>
        <div className="ml-auto flex items-center gap-1">
          {[0, 1, 2].map((index) => (
            <Heart
              key={index}
              size={28}
              strokeWidth={2.5}
              className={index < hearts ? 'text-coral' : 'text-[#E5E5E5]'}
              fill={index < hearts ? 'currentColor' : 'none'}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {LEVELS.map((_, index) => (
          <button
            key={index}
            onClick={() => reset(index)}
            className={`h-12 flex-1 rounded-2xl border-2 border-b-4 text-xl font-black transition-all active:translate-y-[2px] active:border-b-2 ${
              index === levelIndex ? 'border-[#E5B400] bg-sun text-ink' : 'border-line bg-white text-[#A3A3A3]'
            }`}
          >
            {index + 1}
          </button>
        ))}
        <div className="flex items-center gap-1 rounded-2xl border-2 border-line bg-white px-3 py-2 text-xl font-black text-[#B98A00]">
          <Star size={22} fill="currentColor" strokeWidth={2} />
          {Math.max(best, stars)}
        </div>
      </div>

      <div className="rounded-3xl border-2 border-line bg-white p-4">
        <GraphBoard
          layout={level.layout}
          vertices={vertices}
          edges={level.edges}
          directed
          labels={level.names}
          labelSize={15}
          onVertexClick={clickNode}
          hiddenVertices={solved}
          hiddenEdges={level.edges.filter((edge) => solved.includes(edge.from) || solved.includes(edge.to)).map((edge) => edge.id)}
          badges={Object.fromEntries(
            remaining.map((id) => [
              id,
              {
                above: (
                  <motion.span
                    key={indeg[id]}
                    initial={{ scale: 1.5 }}
                    animate={{ scale: 1 }}
                    className={`rounded-full px-2.5 py-1 text-base font-black ${
                      indeg[id] === 0 ? 'bg-grass text-white' : 'bg-canvas text-[#8A8A8A]'
                    }`}
                  >
                    {indeg[id]}
                  </motion.span>
                ),
              },
            ]),
          )}
          vertexStyles={Object.fromEntries(
            remaining.map((id) => [
              id,
              indeg[id] === 0
                ? { fill: '#E9F9DC', stroke: '#58CC02', pulse: true }
                : shake === id
                  ? { fill: '#FFE9E9', stroke: '#FF4B4B' }
                  : {},
            ]),
          )}
        />
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-2xl border-2 border-line bg-white px-4 py-3 text-xl font-black">
          已修 {solved.length}/{vertices.length}
        </div>
        <button
          onClick={() => reset()}
          className="ml-auto grid h-12 w-12 place-items-center rounded-2xl border-2 border-b-4 border-line bg-white text-[#8A8A8A] transition-all active:translate-y-[2px] active:border-b-2"
        >
          <RotateCcw size={22} strokeWidth={3} />
        </button>
      </div>

      {won ? (
        <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)_+_5.5rem)] z-40 flex justify-center px-4 md:bottom-5">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-[620px] rounded-3xl border-2 border-[#46A302] bg-grass-soft p-5 shadow-[0_14px_40px_rgba(0,0,0,0.18)]">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-black text-grass-dark">
              {declared ? '对，剩下的课互相锁死了。' : '全部修完，顺序合法。'}
            </span>
            <div className="ml-auto flex gap-1">
              {[0, 1, 2].map((index) => (
                <Star key={index} size={30} fill={index < stars ? '#FFC800' : 'none'} className="text-[#E5B400]" />
              ))}
            </div>
          </div>
          <button
            onClick={() => reset(Math.min(LEVELS.length - 1, levelIndex + 1))}
            className="mt-4 w-full rounded-2xl border-2 border-b-4 border-[#46A302] bg-grass px-6 py-3.5 text-xl font-black text-white transition-all active:translate-y-[2px] active:border-b-2"
          >
            {levelIndex === LEVELS.length - 1 ? '再玩一遍' : '下一关'}
          </button>
        </motion.div>
        </div>
      ) : stuck ? (
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="rounded-3xl border-2 border-[#EA2B2B] bg-coral-soft p-5">
          <p className="text-xl font-black text-coral-dark">剩下的课入度全都大于 0，谁也修不了。</p>
          <button
            onClick={() => {
              setDeclared(true)
              finish(Math.max(1, hearts))
            }}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-[#EA2B2B] bg-coral px-6 py-3.5 text-xl font-black text-white transition-all active:translate-y-[2px] active:border-b-2"
          >
            <Lock size={22} strokeWidth={3} />
            发现死锁环！
          </button>
        </motion.div>
      ) : (
        message && (
          <div className={`rounded-2xl border-2 p-4 text-lg font-black leading-relaxed ${shake !== null ? 'border-[#EA2B2B] bg-coral-soft text-coral-dark' : 'border-line bg-white text-[#5C5C5C]'}`}>
            {message}
          </div>
        )
      )}
    </div>
  )
}
