import { motion } from 'framer-motion'
import { Flame } from 'lucide-react'
import { useState } from 'react'
import CellTrack from '../components/CellTrack'
import CodeCard from '../components/CodeCard'
import FeedbackBanner from '../components/FeedbackBanner'
import GraphBoard from '../components/GraphBoard'
import MiniFigure from '../components/MiniFigure'
import Split from '../components/Split'
import StepShell from '../components/StepShell'
import Stepper from '../components/Stepper'
import { useSteps } from '../lib/useSteps'
import { play } from '../lib/sound'

const AOE_LAYOUT = { 0: { x: 50, y: 200 }, 1: { x: 175, y: 92 }, 2: { x: 175, y: 308 }, 3: { x: 310, y: 200 }, 4: { x: 420, y: 200 } }

const AOE_EDGES = [
  { id: '0-1', from: 0, to: 1, w: 6 },
  { id: '0-2', from: 0, to: 2, w: 4 },
  { id: '1-3', from: 1, to: 3, w: 1 },
  { id: '2-3', from: 2, to: 3, w: 7 },
  { id: '3-4', from: 3, to: 4, w: 2 },
]

const VE = [0, 6, 4, 11, 13]
const VL = [0, 10, 4, 11, 13]
const SLACK = AOE_EDGES.map((edge) => VL[edge.to] - VE[edge.from] - edge.w)
const CRITICAL = AOE_EDGES.filter((edge) => VL[edge.to] - VE[edge.from] - edge.w === 0).map((edge) => edge.id)

const CODE = [
  'for u in topo_order:',
  '    for w in g[u]:',
  '        ve[w] = max(ve[w], ve[u] + weight)',
  '',
  'for u in reversed(topo_order):',
  '    for w in g[u]:',
  '        vl[u] = min(vl[u], vl[w] - weight)',
]

function Step1Idea({ progress, onExit, onNext }: { progress: number; onExit: () => void; onNext: () => void }) {
  const [stage, setStage] = useState(0)
  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">工程什么时候能干完，取决于最慢的那条路。</h2>
            <p className="text-xl font-bold leading-relaxed text-[#5C5C5C]">两条路同时开工，短的那条可以慢慢来。</p>
            <button
              onClick={() => setStage(1)}
              className="flex items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-[#E5B400] bg-sun px-6 py-3 text-xl font-black text-ink transition-all active:translate-y-[2px] active:border-b-2"
            >
              {stage === 0 ? '找出最慢的路' : '总工期 13 天'}
              <Flame size={22} strokeWidth={3} fill="currentColor" />
            </button>
            <CellTrack name="工期" cells={[{ v: '6+1+2=9', tone: 'muted' }, { v: '4+7+2=13', tone: 'amber' }]} />
            <div className="rounded-2xl border-2 border-line bg-white p-4 text-lg font-black leading-relaxed">
              {stage === 0 ? '两条路的耗时差别很大。' : '走 0 → 2 → 3 → 4，一天都省不下。'}
            </div>
          </>
        }
        right={
          <div className="rounded-2xl border-2 border-line bg-white p-4">
            <GraphBoard
              layout={AOE_LAYOUT}
              vertices={[0, 1, 2, 3, 4]}
              edges={AOE_EDGES}
              directed
              edgeLabels={Object.fromEntries(AOE_EDGES.map((edge) => [edge.id, String(edge.w)]))}
              edgeStyles={
                stage === 1
                  ? Object.fromEntries(CRITICAL.map((id) => [id, { color: '#FFC800', width: 10, glow: true }]))
                  : {}
              }
              flowing={stage === 1 ? CRITICAL : []}
            />
          </div>
        }
      />
    </StepShell>
  )
}

function Step2Forward({ progress, onExit, onNext }: { progress: number; onExit: () => void; onNext: () => void }) {
  const states = [
    { text: '从起点出发，最早开始时间都是 0。', ve: [0, -1, -1, -1, -1], lines: [0], active: [0] },
    { text: '1 等 6 天，2 等 4 天。', ve: [0, 6, 4, -1, -1], lines: [1, 2], active: [0, 1] },
    { text: '3 有两条路进来，取大的 11。', ve: [0, 6, 4, 11, -1], lines: [1, 2], active: [2, 3] },
    { text: '终点最早 13 天完工。', ve: [0, 6, 4, 11, 13], lines: [1, 2], active: [4] },
  ]
  const steps = useSteps(states.length, 1600)
  const state = states[steps.index]
  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">顺流推最早时间</h2>
            <p className="text-xl font-bold leading-relaxed text-[#5C5C5C]">多条边汇进一个点，取最大的那个。</p>
            <CodeCard code={CODE} active={state.lines} />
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
              layout={AOE_LAYOUT}
              vertices={[0, 1, 2, 3, 4]}
              edges={AOE_EDGES}
              directed
              edgeLabels={Object.fromEntries(AOE_EDGES.map((edge) => [edge.id, String(edge.w)]))}
              edgeStyles={Object.fromEntries(
                AOE_EDGES.filter((edge) => state.active.includes(edge.from)).map((edge) => [edge.id, { color: '#58CC02' }]),
              )}
              badges={Object.fromEntries(
                [0, 1, 2, 3, 4].map((id) => [
                  id,
                  {
                    above: (
                      <span
                        className={`rounded-full border-2 px-2.5 py-1 text-base font-black ${
                          state.ve[id] >= 0 ? 'border-grass bg-grass text-white' : 'border-line bg-white text-[#C4C4C4]'
                        }`}
                      >
                        {state.ve[id] >= 0 ? state.ve[id] : '?'}
                      </span>
                    ),
                  },
                ]),
              )}
            />
            <div className="mt-3">
              <CellTrack
                name="ve"
                cells={state.ve.map((v) => ({ v: v >= 0 ? v : '—', tone: v >= 0 ? ('grass' as const) : ('muted' as const) }))}
              />
            </div>
          </div>
        }
      />
    </StepShell>
  )
}

function Step3Backward({ progress, onExit, onNext }: { progress: number; onExit: () => void; onNext: () => void }) {
  const states = [
    { text: '终点最晚也是 13 天。', vl: [-1, -1, -1, -1, 13], lines: [4], done: [4] },
    { text: '往回倒推：3 最晚 11，1 最晚 10。', vl: [-1, 10, -1, 11, 13], lines: [4, 5, 6], done: [4, 3, 1] },
    { text: '2 最晚 4，4 步就得到。', vl: [0, 10, 4, 11, 13], lines: [4, 5, 6], done: [4, 3, 1, 2] },
    { text: '余量为 0 的活动，一天都拖不得。', vl: VL, lines: [], done: [4, 3, 2, 1, 0] },
  ]
  const steps = useSteps(states.length, 1800)
  const state = states[steps.index]
  const reveal = steps.index === states.length - 1
  return (
    <StepShell progress={progress} onExit={onExit} onNext={onNext}>
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">逆流推最晚时间</h2>
            <p className="text-xl font-bold leading-relaxed text-[#5C5C5C]">最晚 − 最早 − 耗时 = 余量。</p>
            <CodeCard code={CODE} active={state.lines} />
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
              layout={AOE_LAYOUT}
              vertices={[0, 1, 2, 3, 4]}
              edges={AOE_EDGES}
              directed
              edgeLabels={Object.fromEntries(AOE_EDGES.map((edge) => [edge.id, String(edge.w)]))}
              flowing={reveal ? CRITICAL : []}
              edgeStyles={reveal ? Object.fromEntries(CRITICAL.map((id) => [id, { color: '#FFC800', width: 11, glow: true }])) : {}}
              vertexStyles={reveal ? Object.fromEntries([0, 2, 3, 4].map((id) => [id, { fill: '#FFF4CC', stroke: '#FFC800' }])) : {}}
              badges={Object.fromEntries(
                [0, 1, 2, 3, 4].map((id) => [
                  id,
                  {
                    above: (
                      <span
                        className={`rounded-full border-2 px-2.5 py-1 text-base font-black ${
                          state.vl[id] >= 0 ? 'border-sky bg-sky text-white' : 'border-line bg-white text-[#C4C4C4]'
                        }`}
                      >
                        {state.vl[id] >= 0 ? state.vl[id] : '?'}
                      </span>
                    ),
                  },
                ]),
              )}
            />
            <div className="mt-3">
              <CellTrack
                name="余量 l − e"
                cells={AOE_EDGES.map((_, index) => ({
                  v: reveal ? SLACK[index] : '—',
                  tone: reveal ? (SLACK[index] === 0 ? ('amber' as const) : ('muted' as const)) : ('muted' as const),
                }))}
              />
            </div>
          </div>
        }
      />
    </StepShell>
  )
}

function Step4Quiz({ progress, onExit, onPass }: { progress: number; onExit: () => void; onPass: () => void }) {
  const [picked, setPicked] = useState<number | null>(null)
  const [done, setDone] = useState(false)
  const choose = (value: number) => {
    if (done) return
    setPicked(value)
    if (value === 13) {
      setDone(true)
      play('ding')
      window.setTimeout(onPass, 800)
    } else {
      play('dong')
    }
  }
  const options = [11, 13, 15]
  return (
    <StepShell
      progress={progress}
      onExit={onExit}
      footer={
        done ? (
          <FeedbackBanner tone="grass" title="对，最慢的路是 4 + 7 + 2 = 13。" figure={<MiniFigure kind="aoe" />} />
        ) : picked !== null ? (
          <FeedbackBanner
            tone="coral"
            shakeKey={picked}
            title="关键路径是 0 → 2 → 3 → 4。"
            figure={<MiniFigure kind="aoe" />}
          />
        ) : (
          <div className="text-center text-lg font-black text-[#6B6B6B]">这个工程要几天</div>
        )
      }
    >
      <Split
        left={
          <>
            <h2 className="text-2xl font-black leading-snug sm:text-3xl">最少要干多少天？</h2>
            <div className="grid grid-cols-3 gap-3">
              {options.map((value) => (
                <button
                  key={value}
                  onClick={() => choose(value)}
                  className={`rounded-2xl border-2 border-b-4 py-5 text-3xl font-black transition-all active:translate-y-[2px] active:border-b-2 ${
                    picked === value
                      ? value === 13
                        ? 'border-grass-dark bg-grass text-white'
                        : 'border-[#EA2B2B] bg-coral text-white'
                      : 'border-line bg-white text-ink'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
            <div className="rounded-2xl border-2 border-line bg-white p-4 text-lg font-black leading-relaxed">
              {done ? '关键路径上的活动余量全是 0。' : picked === null ? '把最长的那条路加起来。' : '再看看 0 → 2 → 3 → 4。'}
            </div>
          </>
        }
        right={
          <div className="rounded-2xl border-2 border-line bg-white p-4">
            <GraphBoard
              layout={AOE_LAYOUT}
              vertices={[0, 1, 2, 3, 4]}
              edges={AOE_EDGES}
              directed
              edgeLabels={Object.fromEntries(AOE_EDGES.map((edge) => [edge.id, String(edge.w)]))}
              flowing={done ? CRITICAL : []}
              edgeStyles={done ? Object.fromEntries(CRITICAL.map((id) => [id, { color: '#FFC800', width: 11, glow: true }])) : {}}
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

export default function Unit6AOE({ onExit, onComplete }: Props) {
  const [step, setStep] = useState(0)
  const progress = (step + 1) / 4
  const next = () => setStep((current) => Math.min(3, current + 1))

  if (step === 0) return <Step1Idea progress={progress} onExit={onExit} onNext={next} />
  if (step === 1) return <Step2Forward progress={progress} onExit={onExit} onNext={next} />
  if (step === 2) return <Step3Backward progress={progress} onExit={onExit} onNext={next} />
  return <Step4Quiz progress={progress} onExit={onExit} onPass={onComplete} />
}
