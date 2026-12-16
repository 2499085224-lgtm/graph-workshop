import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import CellTrack from '../components/CellTrack'
import CodeCard from '../components/CodeCard'
import FeedbackBanner from '../components/FeedbackBanner'
import GraphBoard from '../components/GraphBoard'
import MiniFigure from '../components/MiniFigure'
import Split from '../components/Split'
import StepShell from '../components/StepShell'
import Stepper from '../components/Stepper'
import { fmtInf, RING5 } from '../lib/graph'
import { useSteps } from '../lib/useSteps'
import { play } from '../lib/sound'

type WEdge = { id: string; from: number; to: number; weight: number }

const EDGES: WEdge[] = [
  { id: '0-1', from: 0, to: 1, weight: 4 },
  { id: '0-4', from: 0, to: 4, weight: 2 },
  { id: '1-2', from: 1, to: 2, weight: 3 },
  { id: '2-3', from: 2, to: 3, weight: 5 },
  { id: '3-4', from: 3, to: 4, weight: 6 },
]

const lookup = new Map(EDGES.map((edge) => [edge.id, edge]))

function connectedWith(ids: string[], from: number, to: number) {
  const adj = new Map<number, number[]>()
  ids.forEach((id) => {
    const edge = lookup.get(id)
    if (!edge) return
    adj.set(edge.from, [...(adj.get(edge.from) ?? []), edge.to])
    adj.set(edge.to, [...(adj.get(edge.to) ?? []), edge.from])
  })
  const seen = new Set<number>()
  const walk = (node: number) => {
    if (seen.has(node)) return
    seen.add(node)
    ;(adj.get(node) ?? []).forEach(walk)
  }
  walk(from)
  return seen.has(to)
}

function Step1Villages({ progress, onExit, onNext }: { progress: number; onExit: () => void; onNext: () => void }) {
  const [chosen, setChosen] = useState<string[]>([])
  const [bad, setBad] = useState<string | null>(null)

  useEffect(() => {
    if (!bad) return
    const timer = window.setTimeout(() => setBad(null), 900)
    return () => window.clearTimeout(timer)
  }, [bad])

  const toggle = (id: string) => {
    if (chosen.includes(id)) {
      setChosen((current) => current.filter((item) => item !== id))
      return
    }
    const edge = lookup.get(id)
    if (!edge) return
    if (connectedWith(chosen, edge.from, edge.to)) {
      setBad(id)
      return
    }
    setChosen((current) => [...current, id])
  }

  const total = chosen.reduce((sum, id) => sum + (lookup.get(id)?.weight ?? 0), 0)
  const complete = chosen.length === 4
  const edgeStyles = Object.fromEntries(
    EDGES.map((edge) => [
      edge.id,
      chosen.includes(edge.id)
        ? { color: '#58CC02', width: 10 }
        : edge.id === bad
          ? { color: '#FF4B4B', dashed: true }
          : {},
    ]),
  )

  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">用最少的总造价，把所有村子连起来。</h2>
            <p className="text-xl font-bold leading-relaxed text-[#5C5C5C]">5 个村，只要 4 条边。多一条就成环，少一条就连不上。</p>
            <div className="flex items-center gap-3">
              <div className="rounded-2xl border-2 border-line bg-white px-4 py-3 text-lg font-black">
                边数 <span className="text-grass-dark">{chosen.length}</span> / 4
              </div>
              <div className="rounded-2xl border-2 border-line bg-white px-4 py-3 text-lg font-black">
                总价 <span className="text-grass-dark">{total}</span>
              </div>
              {chosen.length > 0 && (
                <button
                  onClick={() => setChosen([])}
                  className="rounded-2xl border-2 border-b-4 border-line bg-white px-4 py-2 text-base font-black active:translate-y-[2px] active:border-b-2"
                >
                  重来
                </button>
              )}
            </div>
            <div className="rounded-2xl border-2 border-line bg-white p-4 text-lg font-black leading-relaxed">
              {complete ? (
                <motion.span initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-grass-dark">
                  4 条边刚好连成一整张网，一条都不浪费。
                </motion.span>
              ) : bad ? (
                <motion.span key={bad} initial={{ x: -8 }} animate={{ x: 0 }} className="text-coral-dark">
                  这两村已经连通，再加这条就成环。
                </motion.span>
              ) : (
                <span className="text-[#5C5C5C]">点边修路，试试看。</span>
              )}
            </div>
          </>
        }
        right={
          <div className="rounded-2xl border-2 border-line bg-white p-4">
            <GraphBoard
              layout={RING5}
              vertices={[0, 1, 2, 3, 4]}
              edges={EDGES}
              showWeights
              edgeStyles={edgeStyles}
              glowing={bad ? [bad] : []}
              onEdgeClick={toggle}
              vertexStyles={Object.fromEntries(
                chosen
                  .flatMap((id) => (lookup.get(id) ? [lookup.get(id)!.from, lookup.get(id)!.to] : []))
                  .map((id) => [id, { fill: '#E9F9DC', stroke: '#58CC02' }]),
              )}
            />
          </div>
        }
      />
    </StepShell>
  )
}

function Step2Prim({ progress, onExit, onNext }: { progress: number; onExit: () => void; onNext: () => void }) {
  const inf = Infinity
  const states = [
    {
      U: [0],
      low: [0, 4, inf, inf, 2],
      closest: [0, 0, -1, -1, 0],
      chosen: [] as string[],
      hi: '0-4',
      lines: [0, 1, 2, 3],
      text: '先把 0 拉进阵营。',
    },
    {
      U: [0, 4],
      low: [0, 4, inf, 6, 0],
      closest: [0, 0, -1, 4, 0],
      chosen: ['0-4'],
      hi: '0-1',
      lines: [4, 5, 6],
      text: '跨出去最便宜的是 0—4，花 2。',
    },
    {
      U: [0, 4, 1],
      low: [0, 0, 3, 6, 0],
      closest: [0, 0, 1, 4, 0],
      chosen: ['0-4', '0-1'],
      hi: '1-2',
      lines: [7, 8, 9, 10],
      text: '再从阵营伸出去，0—1 只要 4。',
    },
    {
      U: [0, 4, 1, 2],
      low: [0, 0, 0, 5, 0],
      closest: [0, 0, 1, 2, 0],
      chosen: ['0-4', '0-1', '1-2'],
      hi: '2-3',
      lines: [7, 8, 9, 10],
      text: '2 加入后，3 的入口从 6 变成 5。',
    },
    {
      U: [0, 4, 1, 2, 3],
      low: [0, 0, 0, 0, 0],
      closest: [0, 0, 1, 2, 0],
      chosen: ['0-4', '0-1', '1-2', '2-3'],
      hi: null,
      lines: [4],
      text: '全连通，总价 14。',
    },
  ]
  const steps = useSteps(states.length, 1400)
  const state = states[steps.index]

  const code = [
    'def Prim(g, v):',
    '    for i in range(n):',
    '        lowcost[i] = g[v][i]',
    '        closest[i] = v',
    '    for _ in range(n - 1):',
    '        u = min_unknown(lowcost)',
    '        lowcost[u] = 0',
    '        for w in range(n):',
    '            if g[u][w] < lowcost[w]:',
    '                lowcost[w] = g[u][w]',
    '                closest[w] = u',
  ]

  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">Prim：从一棵树慢慢长大</h2>
            <p className="text-xl font-bold leading-relaxed text-[#5C5C5C]">每次只从阵营边上挑最便宜的那条。</p>
            <CodeCard code={code} active={state.lines} onJump={(line) => steps.setIndex(Math.min(states.length - 1, Math.max(0, Math.floor(line / 2))))} />
            <motion.p key={steps.index} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-xl font-black leading-relaxed">
              {state.text}
            </motion.p>
            <Stepper
              onPrev={steps.prev}
              onNext={steps.next}
              onReset={steps.reset}
              onTogglePlay={steps.togglePlay}
              playing={steps.playing}
              canPrev={steps.index > 0}
              canNext={steps.index < states.length - 1}
            />
          </>
        }
        right={
          <div className="rounded-2xl border-2 border-line bg-white p-4">
            <GraphBoard
              layout={RING5}
              vertices={[0, 1, 2, 3, 4]}
              edges={EDGES}
              showWeights
              zones={[{ ids: state.U, color: '#58CC02' }]}
              vertexStyles={Object.fromEntries(state.U.map((id) => [id, { fill: '#E9F9DC', stroke: '#58CC02' }]))}
              edgeColors={Object.fromEntries(state.chosen.map((id) => [id, '#58CC02']))}
              flowing={state.hi ? [state.hi] : []}
              glowing={state.hi ? [state.hi] : []}
            />
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <CellTrack
                name="lowcost"
                cells={state.low.map((value, index) => ({
                  v: fmtInf(value),
                  tone: value === 0 ? 'grass' : state.hi && index === Number(state.hi.split('-')[1]) ? 'amber' : undefined,
                }))}
              />
              <CellTrack
                name="closest"
                cells={state.closest.map((value) => ({ v: value < 0 ? '—' : value, tone: value < 0 ? 'muted' : 'sky' }))}
              />
            </div>
          </div>
        }
      />
    </StepShell>
  )
}

function Step3Kruskal({ progress, onExit, onNext }: { progress: number; onExit: () => void; onNext: () => void }) {
  const sorted = ['0-4', '1-2', '0-1', '2-3', '3-4']
  const states = [
    { accepted: [] as string[], rejected: [] as string[], current: '0-4', text: '边按权值排好队，从最便宜的抓起。', lines: [0, 1] },
    { accepted: ['0-4'], rejected: [], current: '1-2', text: '0—4 花 2，收下。', lines: [2, 3, 4] },
    { accepted: ['0-4', '1-2'], rejected: [], current: '0-1', text: '1—2 花 3，收下。', lines: [2, 3, 4] },
    { accepted: ['0-4', '1-2', '0-1'], rejected: [], current: '2-3', text: '0—1 花 4，把两团并成一团。', lines: [2, 3, 4] },
    { accepted: ['0-4', '1-2', '0-1', '2-3'], rejected: [], current: '3-4', text: '2—3 花 5，收下。', lines: [2, 3, 4] },
    { accepted: ['0-4', '1-2', '0-1', '2-3'], rejected: ['3-4'], current: null, text: '3—4 会成环，扔掉！', lines: [2] },
  ]
  const steps = useSteps(states.length, 1500)
  const state = states[steps.index]

  const parent = [0, 1, 2, 3, 4]
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])))
  state.accepted.forEach((id) => {
    const edge = lookup.get(id)!
    const a = find(edge.from)
    const b = find(edge.to)
    if (a !== b) parent[a] = b
  })
  const colors = ['#58CC02', '#1CB0F6', '#FFC800', '#CE82FF', '#FF4B4B']
  const rootColor = new Map<number, string>()
  let colorIndex = 0
  const vertexStyles: Record<number, { fill: string; stroke: string }> = {}
  ;[0, 1, 2, 3, 4].forEach((id) => {
    const root = find(id)
    if (!rootColor.has(root)) {
      rootColor.set(root, colors[colorIndex % colors.length])
      colorIndex += 1
    }
    const color = rootColor.get(root)!
    vertexStyles[id] = { fill: `${color}22`, stroke: color }
  })

  const code = [
    'def Kruskal2(g):',
    '    edges.sort(key=lambda e: e.w)',
    '    for e in edges:',
    '        if find(e.u) != find(e.v):',
    '            union(e.u, e.v)',
    '            add(e)',
  ]

  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">Kruskal：挑最便宜的边，别成环</h2>
            <p className="text-xl font-bold leading-relaxed text-[#5C5C5C]">会成环的边，再便宜也不能要。</p>
            <div className="flex flex-col gap-2">
              {sorted.map((id) => {
                const edge = lookup.get(id)!
                const accepted = state.accepted.includes(id)
                const rejected = state.rejected.includes(id)
                const current = state.current === id
                return (
                  <div
                    key={id}
                    className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-lg font-black transition-colors ${
                      accepted
                        ? 'border-grass bg-grass-soft text-grass-dark'
                        : rejected
                          ? 'border-coral bg-coral-soft text-coral-dark line-through'
                          : current
                            ? 'border-amber bg-amber-soft text-amber-dark'
                            : 'border-line bg-white text-[#A3A3A3]'
                    }`}
                  >
                    <span className="w-8 text-center">{edge.weight}</span>
                    <span>
                      {edge.from} — {edge.to}
                    </span>
                    {accepted && <Check size={22} strokeWidth={4} className="ml-auto" />}
                    {rejected && <span className="ml-auto">✕</span>}
                  </div>
                )
              })}
            </div>
            <CodeCard code={code} active={state.lines} />
          </>
        }
        right={
          <div className="rounded-2xl border-2 border-line bg-white p-4">
            <GraphBoard
              layout={RING5}
              vertices={[0, 1, 2, 3, 4]}
              edges={EDGES}
              showWeights
              vertexStyles={vertexStyles}
              edgeColors={Object.fromEntries([
                ...state.accepted.map((id) => [id, '#58CC02']),
                ...state.rejected.map((id) => [id, '#FF4B4B']),
              ])}
              edgeStyles={Object.fromEntries(state.rejected.map((id) => [id, { dashed: true }]))}
              flowing={state.current ? [state.current] : []}
            />
            <motion.p key={steps.index} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 text-lg font-black leading-relaxed">
              {state.text}
            </motion.p>
            <div className="mt-3">
              <Stepper
                onPrev={steps.prev}
                onNext={steps.next}
                onReset={steps.reset}
                onTogglePlay={steps.togglePlay}
                playing={steps.playing}
                canPrev={steps.index > 0}
                canNext={steps.index < states.length - 1}
              />
            </div>
          </div>
        }
      />
    </StepShell>
  )
}

function Step4Choose({ progress, onExit, onNext }: { progress: number; onExit: () => void; onNext: () => void }) {
  const [pick, setPick] = useState<'prim' | 'kruskal' | null>(null)
  const cards = [
    { id: 'prim' as const, title: 'Prim', desc: '点少边多', tone: 'grass', kind: 'prim' as const },
    { id: 'kruskal' as const, title: 'Kruskal', desc: '点多边少', tone: 'sky', kind: 'kruskal' as const },
  ]
  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <h2 className="mb-6 text-center text-2xl font-black sm:text-3xl">图长得不一样，挑法也不一样。</h2>
      <div className="mx-auto grid max-w-3xl gap-5 sm:grid-cols-2">
        {cards.map((card) => (
          <motion.button
            key={card.id}
            onClick={() => setPick(card.id)}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            className={`flex flex-col items-center gap-3 rounded-2xl border-2 border-b-4 bg-white p-6 transition-colors ${
              pick === card.id ? (card.tone === 'grass' ? 'border-grass' : 'border-sky') : 'border-line'
            }`}
          >
            <MiniFigure kind={card.kind} />
            <div className="text-2xl font-black">{card.title}</div>
            <div
              className={`rounded-full px-5 py-1.5 text-xl font-black text-white ${
                card.tone === 'grass' ? 'bg-grass' : 'bg-sky'
              }`}
            >
              {card.desc}
            </div>
          </motion.button>
        ))}
      </div>
      <motion.p
        key={pick ?? 'none'}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto mt-6 max-w-3xl rounded-2xl border-2 border-line bg-white p-4 text-center text-xl font-black"
      >
        {pick === 'prim'
          ? '密集的图，Prim 从一点出发更省事。'
          : pick === 'kruskal'
            ? '稀疏的图，Kruskal 拿边排队更快。'
            : '两种都能拿到最小生成树，只是习惯不同。'}
      </motion.p>
    </StepShell>
  )
}

function Step5Quiz({ progress, onExit, onPass }: { progress: number; onExit: () => void; onPass: () => void }) {
  const graph: WEdge[] = [
    { id: '0-1', from: 0, to: 1, weight: 2 },
    { id: '1-2', from: 1, to: 2, weight: 3 },
    { id: '2-3', from: 2, to: 3, weight: 1 },
    { id: '0-3', from: 0, to: 3, weight: 4 },
    { id: '0-2', from: 0, to: 2, weight: 5 },
  ]
  const options = [2, 3, 4]
  const [answer, setAnswer] = useState<number | null>(null)
  const [wrong, setWrong] = useState<number | null>(null)
  const [done, setDone] = useState(false)

  const choose = (value: number) => {
    if (done) return
    setAnswer(value)
    if (value === 3) {
      setDone(true)
      play('ding')
      window.setTimeout(onPass, 900)
    } else {
      setWrong(value)
      play('dong')
    }
  }

  return (
    <StepShell
      progress={progress}
      onExit={onExit}
      footer={
        done ? (
          <FeedbackBanner tone="grass" title="Kruskal 排队：1、2、3。" figure={<MiniFigure kind="kruskal" />} />
        ) : wrong !== null ? (
          <FeedbackBanner
            tone="coral"
            shakeKey={wrong}
            title="先排好队：2—3（1）、0—1（2）、1—2（3）。"
            hint="前两条都不成环，第三条也还连得上。"
            figure={<MiniFigure kind="kruskal" />}
          />
        ) : (
          <div className="text-center text-lg font-black text-[#6B6B6B]">选第 3 条边的权值</div>
        )
      }
    >
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">用 Kruskal 选出的第 3 条边，权值是多少？</h2>
            <div className="flex flex-col gap-3">
              {options.map((value) => (
                <button
                  key={value}
                  onClick={() => choose(value)}
                  className={`flex h-20 items-center justify-center rounded-2xl border-2 border-b-4 text-4xl font-black transition-all active:translate-y-[2px] active:border-b-2 ${
                    answer === value
                      ? value === 3
                        ? 'border-grass-dark bg-grass text-white'
                        : 'border-[#EA2B2B] bg-coral text-white'
                      : 'border-line bg-white text-ink'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
          </>
        }
        right={
          <div className="rounded-2xl border-2 border-line bg-white p-4">
            <GraphBoard
              layout={RING5}
              vertices={[0, 1, 2, 3]}
              edges={graph}
              showWeights
              edgeColors={done ? { '2-3': '#58CC02', '0-1': '#58CC02', '1-2': '#58CC02' } : wrong !== null ? { '2-3': '#1CB0F6', '0-1': '#1CB0F6', '1-2': '#1CB0F6' } : undefined}
            />
          </div>
        }
      />
    </StepShell>
  )
}

type Props = {
  onExit: () => void
  onComplete: () => void
}

export default function Unit3MST({ onExit, onComplete }: Props) {
  const [step, setStep] = useState(0)
  const progress = (step + 1) / 5
  const next = () => setStep((current) => Math.min(4, current + 1))

  if (step === 0) return <Step1Villages progress={progress} onExit={onExit} onNext={next} />
  if (step === 1) return <Step2Prim progress={progress} onExit={onExit} onNext={next} />
  if (step === 2) return <Step3Kruskal progress={progress} onExit={onExit} onNext={next} />
  if (step === 3) return <Step4Choose progress={progress} onExit={onExit} onNext={next} />
  return <Step5Quiz progress={progress} onExit={onExit} onPass={onComplete} />
}
