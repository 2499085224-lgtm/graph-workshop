import { motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import CellTrack from '../components/CellTrack'
import CodeCard from '../components/CodeCard'
import FeedbackBanner from '../components/FeedbackBanner'
import GraphBoard, { type BoardEdge } from '../components/GraphBoard'
import MiniFigure from '../components/MiniFigure'
import Split from '../components/Split'
import Stepper from '../components/Stepper'
import StepShell from '../components/StepShell'
import Button3D from '../components/ui/Button3D'
import { RING5, type Pt } from '../lib/graph'
import { C } from '../lib/palette'
import { useSteps } from '../lib/useSteps'
import { play } from '../lib/sound'

type StepProps = { progress: number; onExit: () => void; onNext: () => void }

const board = (edges: [number, number][]): BoardEdge[] => edges.map(([from, to]) => ({ id: `${from}-${to}`, from, to }))

const CYCLE = RING5
const TREE: Record<number, Pt> = {
  0: { x: 200, y: 70 },
  1: { x: 110, y: 180 },
  2: { x: 290, y: 180 },
  3: { x: 60, y: 310 },
  4: { x: 200, y: 320 },
}
const SIX: Record<number, Pt> = {
  0: { x: 200, y: 56 },
  1: { x: 74, y: 156 },
  2: { x: 326, y: 156 },
  3: { x: 44, y: 300 },
  4: { x: 170, y: 346 },
  5: { x: 306, y: 292 },
}
const QUIZ: Record<number, Pt> = {
  0: { x: 200, y: 62 },
  1: { x: 86, y: 184 },
  2: { x: 314, y: 184 },
  3: { x: 58, y: 330 },
  4: { x: 252, y: 330 },
}

const DFS_CODE = ['def DFS1(G, v):', '    G.visited[v] = 1', '    for w in G.adj[v]:', '        if not G.visited[w]:', '            DFS1(G, w)']
const BFS_CODE = [
  'from collections import deque',
  '',
  'def BFS(G, v):',
  '    q = deque([v])',
  '    G.visited[v] = 1',
  '    while q:',
  '        u = q.popleft()',
  '        for w in G.adj[u]:',
  '            if not G.visited[w]:',
  '                G.visited[w] = 1',
  '                q.append(w)',
]

type Walk = { visited: number[]; stack: number[]; current: number | null; lines: number[]; note: string }

const DFS_STEPS: Walk[] = [
  { visited: [0], stack: [0], current: 0, lines: [0, 1], note: '先给 0 挂牌。' },
  { visited: [0, 1], stack: [0, 1], current: 1, lines: [2, 3, 4], note: '1 没去过，钻进去。' },
  { visited: [0, 1, 3], stack: [0, 1, 3], current: 3, lines: [2, 3, 4], note: '3 也没去过。' },
  { visited: [0, 1, 3, 4], stack: [0, 1, 3, 4], current: 4, lines: [2, 3, 4], note: '一路走到 4。' },
  { visited: [0, 1, 3, 4, 2], stack: [0, 1, 3, 4, 2], current: 2, lines: [2, 3, 4], note: '4 只剩 2 没去过。' },
  { visited: [0, 1, 3, 4, 2], stack: [0, 1, 3, 4], current: 2, lines: [2], note: '2 没有出口，往回退。' },
  { visited: [0, 1, 3, 4, 2], stack: [0, 1, 3], current: 3, lines: [2], note: '3 也退。' },
  { visited: [0, 1, 3, 4, 2], stack: [0, 1], current: 1, lines: [2], note: '1 退。' },
  { visited: [0, 1, 3, 4, 2], stack: [], current: null, lines: [], note: '栈空了，全部走完。' },
]

const BFS_STEPS: Walk[] = [
  { visited: [0], stack: [0], current: 0, lines: [3, 4], note: '0 先进队。' },
  { visited: [0, 1, 2], stack: [1, 2], current: 0, lines: [6, 7, 8, 9, 10], note: '0 出队，两位邻居进队。' },
  { visited: [0, 1, 2, 3], stack: [2, 3], current: 1, lines: [6, 7, 8, 9, 10], note: '1 出队，带出 3。' },
  { visited: [0, 1, 2, 3, 4], stack: [3, 4], current: 2, lines: [6, 7, 8, 9, 10], note: '2 出队，带出 4。' },
  { visited: [0, 1, 2, 3, 4], stack: [4], current: 3, lines: [6, 7], note: '3 出队，没有新邻居。' },
  { visited: [0, 1, 2, 3, 4], stack: [], current: 4, lines: [6, 7], note: '4 出队，队列空了。' },
]

function Step1Loop({ progress, onExit, onNext }: StepProps) {
  const [visited, setVisited] = useState<number[]>([])
  const [tip, setTip] = useState<'seen' | null>(null)
  const done = visited.length === 5

  const click = (id: number) => {
    if (visited.includes(id)) {
      setTip('seen')
      return
    }
    setTip(null)
    setVisited((list) => [...list, id])
  }

  const edgeStyles = Object.fromEntries(
    [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]].map(([a, b]) => [
      `${a}-${b}`,
      visited.includes(a) && visited.includes(b) ? { color: C.sky, width: 5 } : {},
    ]),
  )

  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">图里可能藏着环。</h2>
            <p className="text-xl font-bold text-[#5C5C5C]">不记下走过的点，就会一直绕圈。</p>
            <CellTrack name="visited" cells={[0, 1, 2, 3, 4].map((id) => ({ v: visited.includes(id) ? 1 : 0, tone: visited.includes(id) ? 'grass' : 'muted' }))} />
            {tip === 'seen' && (
              <FeedbackBanner tone="coral" title="这个点已经亮过了。" hint="记下来，就不必再走进去。" figure={<MiniFigure kind="cycle" />} />
            )}
            {done && <FeedbackBanner tone="grass" title="五个点，一个不落。" figure={<MiniFigure kind="cycle" />} />}
            <div className="flex items-center gap-2">
              <Button3D variant="white" onClick={() => { setVisited([]); setTip(null) }}>
                <RotateCcw size={18} strokeWidth={3} className="mr-1 inline" />
                重来
              </Button3D>
            </div>
          </>
        }
        right={
          <GraphBoard
            layout={CYCLE}
            vertices={[0, 1, 2, 3, 4]}
            edges={board([[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]])}
            onVertexClick={click}
            vertexStyles={Object.fromEntries(
              [0, 1, 2, 3, 4].map((id) => [
                id,
                visited.includes(id) ? { fill: '#E8F8D8', stroke: C.grass, text: C.grassDark } : {},
              ]),
            )}
            edgeStyles={edgeStyles}
            animateIn
          />
        }
      />
    </StepShell>
  )
}

function WalkStep({ progress, onExit, onNext, kind }: StepProps & { kind: 'dfs' | 'bfs' }) {
  const steps = kind === 'dfs' ? DFS_STEPS : BFS_STEPS
  const code = kind === 'dfs' ? DFS_CODE : BFS_CODE
  const { index, next, prev, reset, togglePlay, playing } = useSteps(steps.length, 1150)
  const state = steps[index]
  const order = kind === 'dfs' ? [0, 1, 3, 4, 2] : [0, 1, 2, 3, 4]

  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext} label="继续">
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">
              {kind === 'dfs' ? '一条路走到黑。' : '一圈一圈，向外扩。'}
            </h2>
            <p className="text-xl font-bold text-[#5C5C5C]">{state.note}</p>
            <CodeCard code={code} active={state.lines} onJump={() => undefined} />
            <Stepper
              onPrev={prev}
              onNext={next}
              onReset={reset}
              onTogglePlay={togglePlay}
              playing={playing}
              canPrev={index > 0}
              canNext={index < steps.length - 1}
            />
          </>
        }
        right={
          <>
            <GraphBoard
              layout={TREE}
              vertices={[0, 1, 2, 3, 4]}
              edges={board([[0, 1], [0, 2], [1, 3], [2, 4], [3, 4]])}
              selectedVertex={state.current}
              vertexStyles={Object.fromEntries(
                [0, 1, 2, 3, 4].map((id) => [
                  id,
                  id === state.current
                    ? { fill: '#E1F4FF', stroke: C.sky, text: C.skyDark, ring: C.sky, pulse: true }
                    : state.visited.includes(id)
                      ? { fill: '#E8F8D8', stroke: C.grass, text: C.grassDark }
                      : {},
                ]),
              )}
              badges={Object.fromEntries(
                state.stack.map((id, slot) => [
                  id,
                  {
                    above: (
                      <span className="whitespace-nowrap rounded-full bg-sky-soft px-2.5 py-0.5 text-base font-black text-sky-dark">
                        {kind === 'dfs' ? `栈 ${slot + 1}` : `第 ${slot + 1} 位`}
                      </span>
                    ),
                  },
                ]),
              )}
              animateIn
            />
            <CellTrack
              name={kind === 'dfs' ? 'stack' : 'deque'}
              cells={state.stack.map((id) => ({ v: id, tone: (kind === 'dfs' && id === state.stack[state.stack.length - 1] ? 'grass' : 'sky') as 'grass' | 'sky' }))}
            />
            <CellTrack name="visited" cells={order.map((id) => ({ v: id, tone: state.visited.includes(id) ? 'grass' : 'muted' }))} />
          </>
        }
      />
    </StepShell>
  )
}

function Step4Compare({ progress, onExit, onNext }: StepProps) {
  const [mode, setMode] = useState<'dfs' | 'bfs'>('dfs')
  const seq = mode === 'dfs' ? [0, 1, 3, 4, 5, 2] : [0, 1, 2, 3, 4, 5]
  const steps = seq.length
  const { index, next, prev, reset, togglePlay, playing } = useSteps(steps, 900)
  const seen = seq.slice(0, index + 1)

  const switchMode = (nextMode: 'dfs' | 'bfs') => {
    setMode(nextMode)
    reset()
  }

  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">同一张图，两条走法。</h2>
            <div className="flex gap-2">
              {(['dfs', 'bfs'] as const).map((value) => (
                <button
                  key={value}
                  onClick={() => switchMode(value)}
                  className={`rounded-2xl border-2 border-b-4 px-5 py-2 text-lg font-black transition-all active:translate-y-[2px] active:border-b-2 ${
                    mode === value ? 'border-sky-dark bg-sky text-white' : 'border-line bg-white text-ink'
                  }`}
                >
                  {value.toUpperCase()}
                </button>
              ))}
            </div>
            <p className="text-xl font-bold text-[#5C5C5C]">
              {mode === 'dfs' ? 'DFS 一头扎到底。' : 'BFS 先扫完一层。'}
            </p>
            <CellTrack name="访问顺序" cells={seq.map((id) => ({ v: id, tone: index >= seq.indexOf(id) ? (mode === 'dfs' ? 'amber' : 'sky') : 'muted' }))} />
            <Stepper
              onPrev={prev}
              onNext={next}
              onReset={reset}
              onTogglePlay={togglePlay}
              playing={playing}
              canPrev={index > 0}
              canNext={index < steps - 1}
            />
          </>
        }
        right={
          <>
            <GraphBoard
              layout={SIX}
              vertices={[0, 1, 2, 3, 4, 5]}
              edges={board([[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [4, 5]])}
              selectedVertex={seq[index]}
              vertexStyles={Object.fromEntries(
                [0, 1, 2, 3, 4, 5].map((id) => [
                  id,
                  id === seq[index]
                    ? { fill: '#E1F4FF', stroke: C.sky, text: C.skyDark, pulse: true }
                    : seen.includes(id)
                      ? { fill: mode === 'dfs' ? '#FFF4CC' : '#DDF4FF', stroke: mode === 'dfs' ? C.amber : C.sky }
                      : {},
                ]),
              )}
              animateIn
            />
            <CellTrack name="visited" cells={[0, 1, 2, 3, 4, 5].map((id) => ({ v: id, tone: seen.includes(id) ? 'grass' : 'muted' }))} />
          </>
        }
      />
    </StepShell>
  )
}

function Step5Quiz({ progress, onExit, onPass }: { progress: number; onExit: () => void; onPass: () => void }) {
  const [picked, setPicked] = useState<number[]>([])
  const [wrong, setWrong] = useState<number | null>(null)
  const correct = picked.length === 2

  const click = (id: number) => {
    if (correct) return
    const expected = [1, 2][picked.length]
    if (id === expected) {
      setPicked((list) => [...list, id])
      setWrong(null)
      play('ding')
    } else {
      setWrong(id)
      play('dong')
    }
  }

  const reveal = wrong !== null

  return (
    <StepShell progress={progress} onExit={onExit} onNext={onPass} disabled={!correct} label="完成">
      <div className="mx-auto max-w-xl">
        <h2 className="text-center text-2xl font-black leading-snug sm:text-3xl">从 0 出发，按 BFS 点出接下来两个顶点。</h2>
        <div className="mt-4 flex justify-center gap-3">
          {[0, 1].map((slot) => (
            <div
              key={slot}
              className={`grid h-14 w-14 place-items-center rounded-2xl border-2 text-2xl font-black ${
                picked[slot] !== undefined ? 'border-sky bg-sky-soft text-sky-dark' : 'border-dashed border-line bg-white text-[#C4C4C4]'
              }`}
            >
              {picked[slot] ?? '?'}
            </div>
          ))}
        </div>

        <div className="mt-4">
          <GraphBoard
            layout={QUIZ}
            vertices={[0, 1, 2, 3, 4]}
            edges={board([[0, 1], [0, 2], [1, 3], [2, 4]])}
            selectedVertex={1}
            vertexStyles={{
              0: { fill: '#FFF4CC', stroke: '#E5B400' },
              1: { fill: picked.includes(1) ? '#E1F4FF' : '#FFFFFF', stroke: '#58CC02' },
              2: { fill: picked.includes(2) ? '#E1F4FF' : '#FFFFFF', stroke: '#58CC02' },
              3: reveal ? { fill: '#E1F4FF', stroke: '#1CB0F6' } : {},
            }}
            edgeStyles={{
              '0-1': reveal ? { color: '#1CB0F6', width: 5 } : {},
              '0-2': reveal ? { color: '#1CB0F6', width: 5 } : {},
            }}
            onVertexClick={click}
            animateIn
          />
        </div>

        {wrong !== null && (
          <div className="mt-4">
            <FeedbackBanner
              tone="coral"
              title={`${wrong} 排太后面了。`}
              hint="0 的两位邻居，要一起先进队。"
              figure={<MiniFigure kind="queue" />}
            />
          </div>
        )}
        {correct && (
          <div className="mt-4">
            <FeedbackBanner tone="grass" title="漂亮！" hint="BFS 先扫完 0 的邻居，再往下走。" figure={<MiniFigure kind="levels" />} />
          </div>
        )}
      </div>
    </StepShell>
  )
}

export default function Unit2Traverse({ onExit, onComplete }: { onExit: () => void; onComplete: () => void }) {
  const [step, setStep] = useState(0)
  const progress = [12, 36, 58, 80, 100][step]
  const next = () => setStep((current) => Math.min(4, current + 1))

  return (
    <motion.div key={step} initial={{ opacity: 0.75 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }} className="contents">
      {step === 0 && <Step1Loop progress={progress} onExit={onExit} onNext={next} />}
      {step === 1 && <WalkStep progress={progress} onExit={onExit} onNext={next} kind="dfs" />}
      {step === 2 && <WalkStep progress={progress} onExit={onExit} onNext={next} kind="bfs" />}
      {step === 3 && <Step4Compare progress={progress} onExit={onExit} onNext={next} />}
      {step === 4 && <Step5Quiz progress={progress} onExit={onExit} onPass={onComplete} />}
    </motion.div>
  )
}
