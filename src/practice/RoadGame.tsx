import { motion } from 'framer-motion'
import { Heart, RotateCcw, Star, X } from 'lucide-react'
import { useState } from 'react'
import GraphBoard, { type BoardEdge } from '../components/GraphBoard'
import { RING5, RING6, SQUARE } from '../lib/graph'
import { play } from '../lib/sound'

type Level = {
  layout: Record<number, { x: number; y: number }>
  edges: BoardEdge[]
}

const mstIds = (edges: BoardEdge[], count: number) => {
  const parent = Array.from({ length: count }, (_, index) => index)
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])))
  const picked: string[] = []
  for (const edge of [...edges].sort((x, y) => (x.weight ?? 0) - (y.weight ?? 0))) {
    const a = find(edge.from)
    const b = find(edge.to)
    if (a !== b) {
      parent[a] = b
      picked.push(edge.id)
    }
  }
  return picked
}

const LEVELS: Level[] = [
  {
    layout: SQUARE,
    edges: [
      { id: '0-1', from: 0, to: 1, weight: 2 },
      { id: '0-2', from: 0, to: 2, weight: 3 },
      { id: '1-2', from: 1, to: 2, weight: 1 },
      { id: '2-3', from: 2, to: 3, weight: 4 },
    ],
  },
  {
    layout: RING5,
    edges: [
      { id: '0-1', from: 0, to: 1, weight: 4 },
      { id: '0-4', from: 0, to: 4, weight: 2 },
      { id: '1-2', from: 1, to: 2, weight: 3 },
      { id: '2-3', from: 2, to: 3, weight: 5 },
      { id: '3-4', from: 3, to: 4, weight: 6 },
      { id: '1-3', from: 1, to: 3, weight: 7 },
    ],
  },
  {
    layout: RING6,
    edges: [
      { id: '0-1', from: 0, to: 1, weight: 1 },
      { id: '1-2', from: 1, to: 2, weight: 2 },
      { id: '2-3', from: 2, to: 3, weight: 3 },
      { id: '3-4', from: 3, to: 4, weight: 4 },
      { id: '4-5', from: 4, to: 5, weight: 5 },
      { id: '0-5', from: 0, to: 5, weight: 6 },
      { id: '0-3', from: 0, to: 3, weight: 7 },
      { id: '1-4', from: 1, to: 4, weight: 8 },
    ],
  },
]

type Props = {
  best: number
  recordStars: (stars: number) => void
  onExit: () => void
}

export default function RoadGame({ best, recordStars, onExit }: Props) {
  const [levelIndex, setLevelIndex] = useState(0)
  const [built, setBuilt] = useState<string[]>([])
  const [hearts, setHearts] = useState(3)
  const [flash, setFlash] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [won, setWon] = useState(false)
  const [stars, setStars] = useState(0)

  const level = LEVELS[levelIndex]
  const vertices = Object.keys(level.layout).map(Number)
  const optimal = mstIds(level.edges, vertices.length)
  const total = level.edges.filter((edge) => built.includes(edge.id)).reduce((sum, edge) => sum + (edge.weight ?? 0), 0)

  const reset = (nextLevel = levelIndex) => {
    setLevelIndex(nextLevel)
    setBuilt([])
    setHearts(3)
    setFlash(null)
    setMessage(null)
    setWon(false)
  }

  const click = (id: string) => {
    const edge = level.edges.find((item) => item.id === id)
    if (!edge) return
    if (won || built.includes(edge.id)) return
    const isOptimal = optimal.includes(edge.id)
    if (!isOptimal) {
      const nextHearts = hearts - 1
      setHearts(nextHearts)
      setFlash(edge.id)
      setMessage(built.length > 0 ? '这条不是最省的选择，先挑更便宜的边。' : '边上写着数字，先挑数字最小的。')
      play('heart')
      window.setTimeout(() => setFlash(null), 500)
      if (nextHearts <= 0) {
        setMessage('心用完了，这一关重来。')
        window.setTimeout(() => reset(), 1400)
      }
      return
    }
    const nextBuilt = [...built, edge.id]
    setBuilt(nextBuilt)
    setMessage(null)
    play('pop')
    if (nextBuilt.length === vertices.length - 1) {
      setWon(true)
      const earned = Math.max(1, hearts)
      setStars(earned)
      recordStars(earned)
      play('win')
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <div className="flex items-center gap-3">
        <button onClick={onExit} aria-label="退出" className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-line bg-white text-[#A3A3A3]">
          <X size={26} strokeWidth={3} />
        </button>
        <h2 className="text-2xl font-black">修路大作战</h2>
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
          edgeLabels={Object.fromEntries(level.edges.map((edge) => [edge.id, String(edge.weight)]))}
          onEdgeClick={click}
          flowing={built}
          edgeStyles={Object.fromEntries(
            level.edges.map((edge) => [
              edge.id,
              built.includes(edge.id)
                ? { color: '#58CC02', width: 10 }
                : flash === edge.id
                  ? { color: '#FF4B4B', width: 10 }
                  : {},
            ]),
          )}
        />
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-2xl border-2 border-line bg-white px-4 py-3 text-xl font-black">
          费用
          <motion.span key={total} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="text-grass-dark">
            {total}
          </motion.span>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border-2 border-line bg-white px-4 py-3 text-xl font-black">
          已修 {built.length}/{vertices.length - 1}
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
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative w-full max-w-[620px] overflow-hidden rounded-3xl border-2 border-[#46A302] bg-grass-soft p-5 shadow-[0_14px_40px_rgba(0,0,0,0.18)]"
        >
          <div className="pointer-events-none absolute inset-0">
            {[10, 25, 40, 55, 70, 85].map((left, index) => (
              <motion.span
                key={left}
                className="absolute h-2.5 w-2.5 rounded-sm"
                style={{ left: `${left}%`, top: '80%', background: index % 2 ? '#1CB0F6' : '#FFC800' }}
                initial={{ y: 0, opacity: 0 }}
                animate={{ y: -70 - index * 6, opacity: [0, 1, 0], rotate: 180 }}
                transition={{ duration: 1.2, delay: index * 0.05 }}
              />
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-black text-grass-dark">全部连通，总费用 {total}。</span>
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
      ) : (
        message && (
          <div className={`rounded-2xl border-2 p-4 text-lg font-black leading-relaxed ${flash || message.includes('重来') ? 'border-[#EA2B2B] bg-coral-soft text-coral-dark' : 'border-line bg-white text-[#5C5C5C]'}`}>
            {message}
          </div>
        )
      )}
    </div>
  )
}
