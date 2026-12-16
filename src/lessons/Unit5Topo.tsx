import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useState } from 'react'
import CellTrack from '../components/CellTrack'
import CodeCard from '../components/CodeCard'
import FeedbackBanner from '../components/FeedbackBanner'
import GraphBoard from '../components/GraphBoard'
import MiniFigure from '../components/MiniFigure'
import Split from '../components/Split'
import StepShell from '../components/StepShell'
import Stepper from '../components/Stepper'
import { COURSE5, type Pt } from '../lib/graph'
import { useSteps } from '../lib/useSteps'
import { play } from '../lib/sound'

type TopoEdge = { id: string; from: number; to: number }

const COURSE_EDGES: TopoEdge[] = [
  { id: '0-1', from: 0, to: 1 },
  { id: '0-3', from: 0, to: 3 },
  { id: '1-2', from: 1, to: 2 },
  { id: '3-2', from: 3, to: 2 },
]

const PREREQ_LAYOUT: Record<number, Pt> = {
  0: { x: 56, y: 200 },
  1: { x: 170, y: 92 },
  3: { x: 170, y: 308 },
  2: { x: 330, y: 200 },
}

const NAMES: Record<number, string> = { 0: '高数', 1: '线代', 2: '数构', 3: '离散' }

const ADJ_EDGES: TopoEdge[] = [
  { id: '0-2', from: 0, to: 2 },
  { id: '0-3', from: 0, to: 3 },
  { id: '1-3', from: 1, to: 3 },
  { id: '2-4', from: 2, to: 4 },
  { id: '3-4', from: 3, to: 4 },
]

function Step1Prereq({ progress, onExit, onNext }: { progress: number; onExit: () => void; onNext: () => void }) {
  const [taken, setTaken] = useState<number[]>([])
  const [shake, setShake] = useState<number | null>(null)

  const click = (id: number) => {
    if (taken.includes(id)) return
    const prereq = COURSE_EDGES.filter((edge) => edge.to === id).map((edge) => edge.from)
    if (prereq.every((p) => taken.includes(p))) {
      setTaken((current) => [...current, id])
    } else {
      setShake(id)
      window.setTimeout(() => setShake(null), 500)
    }
  }

  const complete = taken.length === 4

  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">没修完前置课，后面的课解锁不了。</h2>
            <p className="text-xl font-bold leading-relaxed text-[#5C5C5C]">高数不通，线代和离散都开不了。</p>
            <div className="flex flex-wrap gap-2">
              {[0, 1, 3, 2].map((id) => (
                <div
                  key={id}
                  className={`rounded-full border-2 px-5 py-2 text-lg font-black ${
                    taken.includes(id) ? 'border-grass bg-grass-soft text-grass-dark' : 'border-line bg-white text-[#A3A3A3]'
                  }`}
                >
                  {NAMES[id]}
                </div>
              ))}
            </div>
            <div className="rounded-2xl border-2 border-line bg-white p-4 text-lg font-black leading-relaxed">
              {complete ? (
                <motion.span initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-grass-dark">
                  四门课全部修完，顺序就是一条拓扑序。
                </motion.span>
              ) : shake !== null ? (
                <span className="text-coral-dark">{NAMES[shake]} 的前置课还没修。</span>
              ) : (
                <span className="text-[#5C5C5C]">先点高数，再往下解锁。</span>
              )}
            </div>
          </>
        }
        right={
          <div className="rounded-2xl border-2 border-line bg-white p-4">
            <GraphBoard
              layout={PREREQ_LAYOUT}
              vertices={[0, 1, 2, 3]}
              edges={COURSE_EDGES}
              directed
              labels={NAMES}
              labelSize={15}
              onVertexClick={click}
              vertexStyles={Object.fromEntries(
                [0, 1, 2, 3].map((id) => [
                  id,
                  taken.includes(id)
                    ? { fill: '#E9F9DC', stroke: '#58CC02' }
                    : shake === id
                      ? { fill: '#FFE9E9', stroke: '#FF4B4B' }
                      : {},
                ]),
              )}
            />
          </div>
        }
      />
    </StepShell>
  )
}

function Step2Engine({ progress, onExit, onNext }: { progress: number; onExit: () => void; onNext: () => void }) {
  const states = [
    { order: [] as number[], queue: [0, 1], ind: [0, 0, 1, 2, 2], done: [] as number[], text: '入度为 0 的 0、1，现在就能修。', lines: [0, 1] },
    { order: [0], queue: [1, 2], ind: [0, 0, 0, 1, 2], done: [0], text: '0 修完，2 的入度归零，进队。', lines: [2, 3, 4, 5, 6, 7] },
    { order: [0, 1], queue: [2, 3], ind: [0, 0, 0, 0, 2], done: [0, 1], text: '1 修完，3 也归零。', lines: [2, 3, 4, 5, 6, 7] },
    { order: [0, 1, 2], queue: [3], ind: [0, 0, 0, 0, 1], done: [0, 1, 2], text: '2 修完，4 还差一门。', lines: [2, 3, 4, 5, 6, 7] },
    { order: [0, 1, 2, 3], queue: [4], ind: [0, 0, 0, 0, 0], done: [0, 1, 2, 3], text: '3 修完，4 解锁。', lines: [2, 3, 4, 5, 6, 7] },
    { order: [0, 1, 2, 3, 4], queue: [], ind: [0, 0, 0, 0, 0], done: [0, 1, 2, 3, 4], text: '全修完，顺序 0、1、2、3、4。', lines: [8] },
  ]
  const steps = useSteps(states.length, 1500)
  const state = states[steps.index]

  const code = [
    'def TopSort(g):',
    '    q = [i for i in range(n) if ind[i] == 0]',
    '    while q:',
    '        u = q.pop()',
    '        print(u)',
    '        for w in g[u]:',
    '            ind[w] -= 1',
    '            if ind[w] == 0:',
    '                q.append(w)',
  ]

  const activeEdges = ADJ_EDGES.filter((edge) => state.done.includes(edge.from))
  const edgeStyles = Object.fromEntries(
    activeEdges.map((edge) => [edge.id, { opacity: 0.25, dashed: true }]),
  )

  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">入度归零，就飞进结果里</h2>
            <p className="text-xl font-bold leading-relaxed text-[#5C5C5C]">每修完一门，它的出边就剪断。</p>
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
              layout={COURSE5}
              vertices={[0, 1, 2, 3, 4]}
              edges={ADJ_EDGES}
              directed
              labels={{ 0: '高数', 1: '线代', 2: '数构', 3: '离散', 4: '算法' }}
              labelSize={15}
              vertexStyles={Object.fromEntries(
                [0, 1, 2, 3, 4].map((id) => [
                  id,
                  state.done.includes(id)
                    ? { fill: '#E9F9DC', stroke: '#58CC02', opacity: 0.55 }
                    : state.queue.includes(id)
                      ? { fill: '#FFF4CC', stroke: '#E5B400', pulse: true }
                      : {},
                ]),
              )}
              badges={Object.fromEntries(
                [0, 1, 2, 3, 4].map((id) => [
                  id,
                  {
                    above: (
                      <span
                        className={`rounded-full px-2.5 py-1 text-base font-black ${
                          state.ind[id] === 0 ? 'bg-grass text-white' : 'bg-canvas text-[#8A8A8A]'
                        }`}
                      >
                        {state.ind[id]}
                      </span>
                    ),
                  },
                ]),
              )}
              edgeStyles={edgeStyles}
            />
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <CellTrack name="队列" cells={state.queue.map((id) => ({ v: id, tone: 'sky' }))} />
              <CellTrack name="结果序列" cells={state.order.map((id) => ({ v: id, tone: 'grass' }))} />
            </div>
          </div>
        }
      />
    </StepShell>
  )
}

function Step3Cycle({ progress, onExit, onNext }: { progress: number; onExit: () => void; onNext: () => void }) {
  const [stage, setStage] = useState(0)
  const cycleEdges: TopoEdge[] = [
    { id: '0-1', from: 0, to: 1 },
    { id: '1-2', from: 1, to: 2 },
    { id: '2-0', from: 2, to: 0 },
  ]
  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">所有课都互相等着？</h2>
            <p className="text-xl font-bold leading-relaxed text-[#5C5C5C]">入度全是 1，队列空着，谁也修不了。</p>
            <button
              onClick={() => setStage((current) => Math.min(2, current + 1))}
              className="flex items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-[#EA2B2B] bg-coral px-6 py-3 text-xl font-black text-white transition-all active:translate-y-[2px] active:border-b-2"
            >
              {stage === 0 ? '开始拓扑排序' : stage === 1 ? '看看队列' : '再来一次'}
              <Check size={22} strokeWidth={4} className={stage === 2 ? 'opacity-100' : 'opacity-0'} />
            </button>
            <CellTrack name="ind" cells={[1, 1, 1].map((v) => ({ v, tone: 'coral' as const }))} />
            <div className="rounded-2xl border-2 border-line bg-white p-4 text-lg font-black leading-relaxed">
              {stage === 0
                ? '每门课都要先修另一门。'
                : stage === 1
                  ? '队列里一个人都没有，排序停在半路。'
                  : '拓扑排序走不完，说明图里有环。'}
            </div>
          </>
        }
        right={
          <div className="rounded-2xl border-2 border-line bg-white p-4">
            <GraphBoard
              layout={{ 0: { x: 200, y: 76 }, 1: { x: 320, y: 250 }, 2: { x: 80, y: 250 } }}
              vertices={[0, 1, 2]}
              edges={cycleEdges}
              directed
              edgeStyles={stage >= 1 ? Object.fromEntries(cycleEdges.map((edge) => [edge.id, { color: '#FF4B4B', width: 10 }])) : {}}
              flowing={stage >= 1 ? ['0-1', '1-2', '2-0'] : []}
              vertexStyles={stage >= 2 ? { 0: { fill: '#FFE9E9', stroke: '#FF4B4B' }, 1: { fill: '#FFE9E9', stroke: '#FF4B4B' }, 2: { fill: '#FFE9E9', stroke: '#FF4B4B' } } : {}}
            />
          </div>
        }
      />
    </StepShell>
  )
}

function Step4Quiz({ progress, onExit, onPass }: { progress: number; onExit: () => void; onPass: () => void }) {
  const options = [
    [0, 1, 2, 3],
    [1, 0, 3, 2],
    [2, 0, 1, 3],
  ]
  const [picked, setPicked] = useState<number | null>(null)
  const [done, setDone] = useState(false)

  const choose = (index: number) => {
    if (done) return
    setPicked(index)
    if (index === 0) {
      setDone(true)
      play('ding')
      window.setTimeout(onPass, 800)
    } else {
      play('dong')
    }
  }

  return (
    <StepShell
      progress={progress}
      onExit={onExit}
      footer={
        done ? (
          <FeedbackBanner tone="grass" title="对，0、1 都能先修。" figure={<MiniFigure kind="topo" />} />
        ) : picked !== null ? (
          <FeedbackBanner
            tone="coral"
            shakeKey={picked}
            title="2 要等 0 和 1 都修完，3 要等 2。"
            hint="别把后面才解锁的课排到前面。"
            figure={<MiniFigure kind="topo" />}
          />
        ) : (
          <div className="text-center text-lg font-black text-[#6B6B6B]">选一条合法的拓扑序</div>
        )
      }
    >
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">哪条序列排得对？</h2>
            <div className="flex flex-col gap-3">
              {options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => choose(index)}
                  className={`flex items-center gap-3 rounded-2xl border-2 border-b-4 px-4 py-4 text-2xl font-black transition-all active:translate-y-[2px] active:border-b-2 ${
                    picked === index
                      ? index === 0
                        ? 'border-grass-dark bg-grass text-white'
                        : 'border-[#EA2B2B] bg-coral text-white'
                      : 'border-line bg-white text-ink'
                  }`}
                >
                  {option.map((id) => (
                    <span key={id} className="grid h-12 w-12 place-items-center rounded-xl border-2 border-current">
                      {id}
                    </span>
                  ))}
                </button>
              ))}
            </div>
          </>
        }
        right={
          <div className="rounded-2xl border-2 border-line bg-white p-4">
            <GraphBoard
              layout={{ 0: { x: 70, y: 130 }, 1: { x: 70, y: 290 }, 2: { x: 210, y: 210 }, 3: { x: 330, y: 210 } }}
              vertices={[0, 1, 2, 3]}
              edges={[
                { id: '0-2', from: 0, to: 2 },
                { id: '1-2', from: 1, to: 2 },
                { id: '2-3', from: 2, to: 3 },
              ]}
              directed
              vertexStyles={done ? { 0: { fill: '#E9F9DC', stroke: '#58CC02' }, 1: { fill: '#E9F9DC', stroke: '#58CC02' } } : {}}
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

export default function Unit5Topo({ onExit, onComplete }: Props) {
  const [step, setStep] = useState(0)
  const progress = (step + 1) / 4
  const next = () => setStep((current) => Math.min(3, current + 1))

  if (step === 0) return <Step1Prereq progress={progress} onExit={onExit} onNext={next} />
  if (step === 1) return <Step2Engine progress={progress} onExit={onExit} onNext={next} />
  if (step === 2) return <Step3Cycle progress={progress} onExit={onExit} onNext={next} />
  return <Step4Quiz progress={progress} onExit={onExit} onPass={onComplete} />
}
