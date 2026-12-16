import { useState, type ReactNode } from 'react'
import GraphBoard, { type BoardEdge } from '../../components/GraphBoard'
import Segmented from '../../components/ui/Segmented'
import { SQUARE } from '../../lib/graph'
import { C } from '../../lib/palette'

type Mode = 'undirected' | 'directed'

const UNDIRECTED: BoardEdge[] = [
  { id: '0-1', from: 0, to: 1 },
  { id: '1-2', from: 1, to: 2 },
  { id: '2-3', from: 2, to: 3 },
  { id: '3-0', from: 3, to: 0 },
  { id: '0-2', from: 0, to: 2 },
]

const DIRECTED: BoardEdge[] = [
  { id: '0-1', from: 0, to: 1 },
  { id: '1-2', from: 1, to: 2 },
  { id: '2-3', from: 2, to: 3 },
  { id: '3-0', from: 3, to: 0 },
  { id: '2-0', from: 2, to: 0 },
]

function Badge({ tone, children }: { tone: 'grass' | 'sky' | 'amber'; children: ReactNode }) {
  const palette =
    tone === 'grass'
      ? 'bg-grass text-white'
      : tone === 'sky'
        ? 'bg-sky text-white'
        : 'bg-amber text-ink'
  return <div className={`whitespace-nowrap rounded-full px-4 py-1.5 text-lg font-black ${palette}`}>{children}</div>
}

export default function Step02Degree() {
  const [mode, setMode] = useState<Mode>('undirected')
  const [selected, setSelected] = useState<number | null>(null)

  const edges = mode === 'undirected' ? UNDIRECTED : DIRECTED
  const degree = (v: number) => edges.filter((e) => e.from === v || e.to === v).length
  const inDegree = (v: number) => edges.filter((e) => e.to === v).length
  const outDegree = (v: number) => edges.filter((e) => e.from === v).length

  const edgeColors: Record<string, string> = {}
  if (selected !== null) {
    for (const edge of edges) {
      if (mode === 'undirected') {
        if (edge.from === selected || edge.to === selected) edgeColors[edge.id] = C.grass
      } else {
        if (edge.to === selected) edgeColors[edge.id] = C.sky
        if (edge.from === selected) edgeColors[edge.id] = C.amber
      }
    }
  }

  const badges =
    selected === null
      ? undefined
      : mode === 'undirected'
        ? { [selected]: { above: <Badge tone="grass">度 = {degree(selected)}</Badge> } }
        : {
            [selected]: {
              above: <Badge tone="sky">入度 = {inDegree(selected)}</Badge>,
              below: <Badge tone="amber">出度 = {outDegree(selected)}</Badge>,
            },
          }

  return (
    <div className="grid items-center gap-4 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
      <div className="order-2 lg:order-1">
        <Segmented
          options={[
            { value: 'undirected', label: '无向图' },
            { value: 'directed', label: '有向图' },
          ]}
          value={mode}
          onChange={(next) => {
            setMode(next)
            setSelected(null)
          }}
        />
        <h2 className="mt-7 text-2xl font-black leading-snug sm:text-3xl">
          点击任意顶点，数一数连着几条线。
        </h2>
      </div>

      <div className="order-1 rounded-[28px] border-2 border-line bg-white p-2 sm:rounded-[32px] sm:p-6 lg:order-2">
        <GraphBoard
          layout={SQUARE}
          vertices={[0, 1, 2, 3]}
          edges={edges}
          directed={mode === 'directed'}
          edgeColors={edgeColors}
          selectedVertex={selected}
          onVertexClick={(id) => setSelected((prev) => (prev === id ? null : id))}
          badges={badges}
        />
      </div>
    </div>
  )
}
