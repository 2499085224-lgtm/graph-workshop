import { motion } from 'framer-motion'
import { useState } from 'react'
import CellTrack from '../components/CellTrack'
import CodeCard from '../components/CodeCard'
import FeedbackBanner from '../components/FeedbackBanner'
import GraphBoard from '../components/GraphBoard'
import MiniFigure from '../components/MiniFigure'
import Split from '../components/Split'
import StepShell from '../components/StepShell'
import Stepper from '../components/Stepper'
import { fmtInf, SQUARE } from '../lib/graph'
import { useSteps } from '../lib/useSteps'
import { play } from '../lib/sound'

type DEdge = { id: string; from: number; to: number; weight: number }

const SHORT_GRAPH: DEdge[] = [
  { id: '0-1', from: 0, to: 1, weight: 6 },
  { id: '1-2', from: 1, to: 2, weight: 3 },
  { id: '0-2', from: 0, to: 2, weight: 10 },
]

const QUAD_GRAPH: DEdge[] = [
  { id: '0-1', from: 0, to: 1, weight: 2 },
  { id: '0-2', from: 0, to: 2, weight: 6 },
  { id: '1-2', from: 1, to: 2, weight: 3 },
  { id: '1-3', from: 1, to: 3, weight: 7 },
  { id: '2-3', from: 2, to: 3, weight: 1 },
]

const NEG_GRAPH: DEdge[] = [
  { id: '0-1', from: 0, to: 1, weight: 2 },
  { id: '0-2', from: 0, to: 2, weight: 3 },
  { id: '2-1', from: 2, to: 1, weight: -5 },
]

const FLOYD_GRAPH: DEdge[] = [
  { id: '0-1', from: 0, to: 1, weight: 5 },
  { id: '0-3', from: 0, to: 3, weight: 10 },
  { id: '1-2', from: 1, to: 2, weight: 3 },
  { id: '2-3', from: 2, to: 3, weight: 1 },
]

function Step1Lookahead({ progress, onExit, onNext }: { progress: number; onExit: () => void; onNext: () => void }) {
  const states = [
    { direct: false, text: '0 到 2，眼前有一条直达的路。', lines: [0] },
    { direct: true, text: '直达要 10。', lines: [1] },
    { direct: false, text: '绕一下：6 + 3 = 9，更省。', lines: [2] },
  ]
  const steps = useSteps(states.length, 1500)
  const state = states[steps.index]

  const edgeStyles: Record<string, { color: string; width?: number; dashed?: boolean }> = {}
  if (state.direct) edgeStyles['0-2'] = { color: '#FFC800', width: 10 }
  if (steps.index === 2) {
    edgeStyles['0-1'] = { color: '#58CC02', width: 10 }
    edgeStyles['1-2'] = { color: '#58CC02', width: 10 }
    edgeStyles['0-2'] = { color: '#FF4B4B', dashed: true }
  }

  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">直接走最近的路，有时不如绕一下更省。</h2>
            <p className="text-xl font-bold leading-relaxed text-[#5C5C5C]">一条边看着近，可它贵。</p>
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
            <GraphBoard layout={SQUARE} vertices={[0, 1, 2]} edges={SHORT_GRAPH} directed showWeights edgeStyles={edgeStyles} />
          </div>
        }
      />
    </StepShell>
  )
}

function Step2Dijkstra({ progress, onExit, onNext }: { progress: number; onExit: () => void; onNext: () => void }) {
  const inf = Infinity
  const states = [
    { dist: [0, inf, inf, inf], path: [-1, -1, -1, -1], locked: [0], current: 0, changed: [] as number[], text: '从 0 出发，其余先算无穷远。' },
    { dist: [0, 2, 6, inf], path: [-1, 0, 0, -1], locked: [0], current: 1, changed: [1, 2], text: '0 松开了两条路。' },
    { dist: [0, 2, 5, 9], path: [-1, 0, 1, 1], locked: [0, 1], current: 2, changed: [2, 3], text: '走 1 转 2 只要 5，比原来 6 更近。' },
    { dist: [0, 2, 5, 6], path: [-1, 0, 1, 2], locked: [0, 1, 2], current: 3, changed: [3], text: '再经 2 到 3，9 又压到 6。' },
    { dist: [0, 2, 5, 6], path: [-1, 0, 1, 2], locked: [0, 1, 2, 3], text: '全部锁定：0、2、5、6。', changed: [] as number[] },
  ]
  const steps = useSteps(states.length, 1600)
  const state = states[steps.index]

  const code = [
    'def Dijkstra1(g, v):',
    '    dist[v] = 0',
    '    while True:',
    '        u = min_unknown(dist)',
    '        if u is None: break',
    '        S.add(u)',
    '        for w in g[u]:',
    '            if dist[u] + g[u][w] < dist[w]:',
    '                dist[w] = dist[u] + g[u][w]',
  ]

  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">Dijkstra：每次锁定最近的</h2>
            <p className="text-xl font-bold leading-relaxed text-[#5C5C5C]">发现更近的路，就把旧数字划掉换新的。</p>
            <CodeCard code={code} active={steps.index === 0 ? [0, 1, 2] : state.changed.length ? [3, 4, 5, 7, 8] : [3, 4, 5]} />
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
              layout={SQUARE}
              vertices={[0, 1, 2, 3]}
              edges={QUAD_GRAPH}
              directed
              showWeights
              vertexStyles={Object.fromEntries(
                state.locked.map((id) => [id, { fill: id === state.current ? '#FFF4CC' : '#E9F9DC', stroke: id === state.current ? '#E5B400' : '#58CC02' }]),
              )}
              selectedVertex={state.current}
              edgeStyles={Object.fromEntries(
                state.changed
                  .filter((id) => state.path[id] >= 0)
                  .map((id) => [`${state.path[id]}-${id}`, { color: '#58CC02' }]),
              )}
            />
            <div className="mt-3 grid gap-3">
              <CellTrack
                name="dist"
                cells={state.dist.map((value, index) => ({
                  v: fmtInf(value),
                  tone: state.locked.includes(index) ? 'grass' : state.changed.includes(index) ? 'amber' : undefined,
                }))}
              />
              <CellTrack
                name="path"
                cells={state.path.map((value) => ({ v: value < 0 ? '—' : value, tone: value < 0 ? 'muted' : 'sky' }))}
              />
            </div>
          </div>
        }
      />
    </StepShell>
  )
}

function Step3Negative({ progress, onExit, onNext }: { progress: number; onExit: () => void; onNext: () => void }) {
  const states = [
    { dist: [0, '∞', '∞'], locked: [] as number[], text: '0 出发，两条边：到 1 是 2，到 2 是 3。', lines: [0, 1] },
    { dist: [0, 2, 3], locked: [0], text: '1 更近，Dijkstra 先锁定 1。', lines: [2, 3, 4, 5] },
    { dist: [0, 2, 3], locked: [0, 1], text: '接着锁定 2。', lines: [2, 3, 4, 5] },
    { dist: [0, '−2', 3], locked: [0, 1], text: '2 到 1 是 −5：1 其实只要 −2。锁早了！', lines: [6, 7, 8] },
  ]
  const steps = useSteps(states.length, 1500)
  const state = states[steps.index]

  const code = [
    'def Dijkstra1(g, v):',
    '    dist[v] = 0',
    '    while True:',
    '        u = min_unknown(dist)',
    '        S.add(u)',
    '        for w in g[u]:',
    '            if dist[u] + g[u][w] < dist[w]:',
    '                dist[w] = dist[u] + g[u][w]',
  ]

  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">负权边会骗过 Dijkstra</h2>
            <p className="text-xl font-bold leading-relaxed text-[#5C5C5C]">节点一旦锁定，就再也不会回头。</p>
            <CellTrack name="dist" cells={state.dist.map((value, index) => ({ v: value, tone: index === 1 && steps.index === 3 ? 'coral' : state.locked.includes(index) ? 'grass' : undefined }))} />
            <CodeCard code={code} active={state.lines} />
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
              layout={SQUARE}
              vertices={[0, 1, 2]}
              edges={NEG_GRAPH}
              directed
              showWeights
              vertexStyles={Object.fromEntries(state.locked.map((id) => [id, { fill: '#E9F9DC', stroke: '#58CC02' }]))}
              edgeStyles={steps.index === 3 ? { '2-1': { color: '#FF4B4B', width: 11 } } : {}}
              flowing={steps.index === 3 ? ['2-1'] : []}
            />
          </div>
        }
      />
    </StepShell>
  )
}

function Step4Floyd({ progress, onExit, onNext }: { progress: number; onExit: () => void; onNext: () => void }) {
  const inf = Infinity
  const base = [
    [0, 5, inf, 10],
    [inf, 0, 3, inf],
    [inf, inf, 0, 1],
    [inf, inf, inf, 0],
  ]
  const matrices = [
    base.map((row) => [...row]),
    base.map((row) => [...row]),
    base.map((row) => [...row]),
    base.map((row) => [...row]),
  ]
  const changes = [
    [] as [number, number, number, number][],
    [[0, 2, inf, 8]] as [number, number, number, number][],
    [[0, 3, 10, 9], [1, 3, inf, 4]] as [number, number, number, number][],
    [] as [number, number, number, number][],
  ]
  matrices[1][0][2] = 8
  matrices[2][0][3] = 9
  matrices[2][1][3] = 4
  matrices[3] = matrices[2].map((row) => [...row])

  const [k, setK] = useState(0)
  const matrix = matrices[k]
  const changed = changes[k]
  const isChanged = (i: number, j: number) => changed.some(([ci, cj]) => ci === i && cj === j)

  const code = [
    'def Floyd(g):',
    '    for k in range(n):',
    '        for i in range(n):',
    '            for j in range(n):',
    '                if d[i][k] + d[k][j] < d[i][j]:',
    '                    d[i][j] = d[i][k] + d[k][j]',
  ]

  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">Floyd：借一个中转点试试</h2>
            <div className="flex items-center gap-2">
              {[0, 1, 2, 3].map((value) => (
                <button
                  key={value}
                  onClick={() => setK(value)}
                  className={`grid h-12 w-12 place-items-center rounded-2xl border-2 border-b-4 text-2xl font-black transition-all active:translate-y-[2px] active:border-b-2 sm:h-14 sm:w-14 ${
                    k === value ? 'border-[#A568CC] bg-purple text-white' : 'border-line bg-white text-ink'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
            <div className="rounded-2xl border-2 border-line bg-white p-3">
              <div className="grid grid-cols-4 gap-1 sm:gap-1.5">
                {matrix.map((row, i) =>
                  row.map((value, j) => (
                    <motion.div
                      key={`${i}-${j}`}
                      animate={isChanged(i, j) ? { scale: [0.9, 1.06, 1] } : { scale: 1 }}
                      className={`grid h-11 place-items-center rounded-xl border-2 text-lg font-black sm:h-12 ${
                        isChanged(i, j)
                          ? 'border-amber bg-amber-soft text-amber-dark'
                          : i === j
                            ? 'border-line bg-canvas text-[#B5B5B5]'
                            : 'border-line bg-white text-ink'
                      }`}
                    >
                      {fmtInf(value)}
                    </motion.div>
                  )),
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {changed.length === 0 ? (
                <span className="text-lg font-black text-[#8A8A8A]">这一轮没有更近的路。</span>
              ) : (
                changed.map(([i, j, before, after]) => (
                  <motion.span
                    key={`${i}-${j}`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex items-center gap-1.5 rounded-full border-2 border-amber bg-amber-soft px-3 py-1.5 text-base font-black text-amber-dark"
                  >
                    <span className="line-through">{fmtInf(before)}</span>
                    <span>→</span>
                    <span>{after}</span>
                  </motion.span>
                ))
              )}
            </div>
          </>
        }
        right={
          <div className="rounded-2xl border-2 border-line bg-white p-4">
            <GraphBoard
              layout={SQUARE}
              vertices={[0, 1, 2, 3]}
              edges={FLOYD_GRAPH}
              directed
              showWeights
              vertexStyles={{ [k]: { fill: '#F4E4FF', stroke: '#CE82FF', ring: '#CE82FF', pulse: true } }}
            />
            <div className="mt-3">
              <CodeCard code={code} active={changed.length ? [4, 5] : [1, 2, 3]} />
            </div>
          </div>
        }
      />
    </StepShell>
  )
}

function Step5Quiz({ progress, onExit, onPass }: { progress: number; onExit: () => void; onPass: () => void }) {
  const inf = Infinity
  const [wrong, setWrong] = useState<number | null>(null)
  const [done, setDone] = useState(false)

  const pick = (id: number) => {
    if (done) return
    if (id === 1) {
      setDone(true)
      play('ding')
      window.setTimeout(onPass, 900)
    } else {
      setWrong(id)
      play('dong')
    }
  }

  return (
    <StepShell
      progress={progress}
      onExit={onExit}
      footer={
        done ? (
          <FeedbackBanner tone="grass" title="对，dist 最小的是 1。" figure={<MiniFigure kind="dijkstra" />} />
        ) : wrong !== null ? (
          <FeedbackBanner
            tone="coral"
            shakeKey={wrong}
            title="挑 dist 最小、还没锁定的那个。"
            hint="1 的 2 比 2 的 6 和 3 的 ∞ 都小。"
            figure={<MiniFigure kind="dijkstra" />}
          />
        ) : (
          <div className="text-center text-lg font-black text-[#6B6B6B]">点一个顶点</div>
        )
      }
    >
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">下一步该锁定哪个顶点？</h2>
            <CellTrack name="dist" cells={[0, 2, 6, inf].map((value, index) => ({ v: fmtInf(value), tone: index === 0 ? 'grass' : index === 1 ? 'amber' : undefined }))} />
            <div className="rounded-2xl border-2 border-line bg-white p-4 text-lg font-black leading-relaxed">
              已锁定 <span className="text-grass-dark">0</span>，剩下三个里挑一个最近的。
            </div>
          </>
        }
        right={
          <div className="rounded-2xl border-2 border-line bg-white p-4">
            <GraphBoard
              layout={SQUARE}
              vertices={[0, 1, 2, 3]}
              edges={QUAD_GRAPH}
              directed
              showWeights
              selectedVertex={0}
              vertexStyles={Object.fromEntries(
                [0, 1, 2, 3].map((id) => [
                  id,
                  id === 0
                    ? { fill: '#E9F9DC', stroke: '#58CC02' }
                    : done && id === 1
                      ? { fill: '#E9F9DC', stroke: '#58CC02' }
                      : wrong === id
                        ? { fill: '#FFE9E9', stroke: '#FF4B4B' }
                        : {},
                ]),
              )}
              onVertexClick={pick}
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

export default function Unit4Shortest({ onExit, onComplete }: Props) {
  const [step, setStep] = useState(0)
  const progress = (step + 1) / 5
  const next = () => setStep((current) => Math.min(4, current + 1))

  if (step === 0) return <Step1Lookahead progress={progress} onExit={onExit} onNext={next} />
  if (step === 1) return <Step2Dijkstra progress={progress} onExit={onExit} onNext={next} />
  if (step === 2) return <Step3Negative progress={progress} onExit={onExit} onNext={next} />
  if (step === 3) return <Step4Floyd progress={progress} onExit={onExit} onNext={next} />
  return <Step5Quiz progress={progress} onExit={onExit} onPass={onComplete} />
}
