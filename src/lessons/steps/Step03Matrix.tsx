import { AnimatePresence, motion } from 'framer-motion'
import { Fragment, useState, type ReactNode } from 'react'
import GraphBoard from '../../components/GraphBoard'
import { C } from '../../lib/palette'
import { SQUARE, edgeKey, findEdge, weightOf, type UEdge } from '../../lib/graph'

const INITIAL_EDGES: UEdge[] = [
  { a: 0, b: 1, weight: 5 },
  { a: 1, b: 2, weight: 8 },
  { a: 2, b: 3, weight: 3 },
  { a: 3, b: 0, weight: 6 },
]

function CodeRow({ children, flash, seq }: { children: ReactNode; flash: boolean; seq: number }) {
  return (
    <div className="relative rounded-lg px-2 py-1.5">
      {flash && (
        <motion.span
          key={seq}
          className="absolute inset-0 rounded-lg bg-grass/40"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 1 }}
        />
      )}
      <code className="relative whitespace-pre">{children}</code>
    </div>
  )
}

function WeightSwitch({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`flex items-center gap-3 rounded-full border-2 border-b-4 px-5 py-2 text-lg font-black transition-all active:translate-y-[2px] active:border-b-2 ${
        on ? 'border-sky-dark bg-sky-soft text-sky-dark' : 'border-line bg-white text-ink'
      }`}
    >
      <span>带权网 (INF)</span>
      <span className={`relative h-7 w-12 rounded-full transition-colors ${on ? 'bg-sky' : 'bg-line'}`}>
        <motion.span
          className="absolute top-1 h-5 w-5 rounded-full bg-white"
          animate={{ left: on ? 24 : 4 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </span>
    </button>
  )
}

export default function Step03Matrix() {
  const [edges, setEdges] = useState<UEdge[]>(INITIAL_EDGES)
  const [weighted, setWeighted] = useState(false)
  const [picked, setPicked] = useState<number | null>(null)
  const [focus, setFocus] = useState<{ i: number; j: number } | null>(null)
  const [flashCells, setFlashCells] = useState<string[]>([])
  const [flashSeq, setFlashSeq] = useState(0)
  const [codeSeq, setCodeSeq] = useState(0)
  const [codeTarget, setCodeTarget] = useState<'edge' | 'weight'>('edge')

  const toggleEdge = (i: number, j: number) => {
    setEdges((prev) => {
      const existing = findEdge(prev, i, j)
      if (existing) return prev.filter((edge) => edge !== existing)
      return [...prev, { a: i, b: j, weight: weightOf(i, j) }]
    })
    setFlashCells([`${i}-${j}`, `${j}-${i}`])
    setFlashSeq((n) => n + 1)
    setCodeTarget('edge')
    setCodeSeq((n) => n + 1)
  }

  const handleVertex = (id: number) => {
    if (picked === null) {
      setPicked(id)
      return
    }
    if (picked === id) {
      setPicked(null)
      return
    }
    toggleEdge(picked, id)
    setPicked(null)
  }

  const handleWeighted = () => {
    setWeighted((prev) => !prev)
    setCodeTarget('weight')
    setCodeSeq((n) => n + 1)
  }

  const cellText = (i: number, j: number) => {
    const edge = findEdge(edges, i, j)
    if (!edge) return weighted ? '∞' : '0'
    return weighted ? String(edge.weight ?? weightOf(i, j)) : '1'
  }

  const cellTone = (i: number, j: number) => {
    const edge = findEdge(edges, i, j)
    if (!edge) return weighted ? 'text-sky' : 'text-[#C4C4C4]'
    return weighted ? 'text-grass-dark' : 'text-ink'
  }

  const focusId = focus ? edgeKey(focus.i, focus.j) : null
  const focusExists = focus ? Boolean(findEdge(edges, focus.i, focus.j)) : false

  const boardEdges = edges.map((edge) => ({
    id: edgeKey(edge.a, edge.b),
    from: edge.a,
    to: edge.b,
    weight: edge.weight,
  }))

  return (
    <div>
      <h2 className="text-2xl font-black leading-snug sm:text-3xl">
        把连接关系填进<span className="text-sky">表格</span>，就是邻接矩阵。
      </h2>

      <div className="mt-4 grid gap-5 lg:grid-cols-[440px_1fr] lg:items-start lg:gap-8">
        <div className="order-2 w-full lg:order-1">
          <div className="grid w-full max-w-[300px] grid-cols-5 gap-1.5 sm:max-w-[420px] sm:gap-2">
            <div />
            {[0, 1, 2, 3].map((j) => (
              <div key={`head-${j}`} className="grid aspect-square place-items-center text-xl font-black">
                {j}
              </div>
            ))}
            {[0, 1, 2, 3].map((i) => (
              <Fragment key={`row-${i}`}>
                <div className="grid aspect-square place-items-center text-xl font-black">{i}</div>
                {[0, 1, 2, 3].map((j) => {
                  const isFocus = focus?.i === i && focus?.j === j
                  const flashed = flashCells.includes(`${i}-${j}`)
                  return (
                    <motion.button
                      key={`${i}-${j}`}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => {
                        if (i === j) return
                        setFocus(findEdge(edges, i, j) ? null : { i, j })
                        toggleEdge(i, j)
                      }}
                      className={`relative grid aspect-square place-items-center overflow-hidden rounded-xl border-2 text-xl font-black transition-colors sm:rounded-2xl sm:text-2xl ${
                        isFocus ? 'border-grass bg-grass-soft' : 'border-line bg-white'
                      }`}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={cellText(i, j)}
                          className={cellTone(i, j)}
                          initial={{ y: 14, opacity: 0, scale: 0.6 }}
                          animate={{ y: 0, opacity: 1, scale: 1 }}
                          exit={{ y: -14, opacity: 0, scale: 0.6 }}
                          transition={{ duration: 0.18 }}
                        >
                          {cellText(i, j)}
                        </motion.span>
                      </AnimatePresence>
                      {flashed && (
                        <motion.span
                          key={flashSeq}
                          className="pointer-events-none absolute inset-0 rounded-2xl border-4 border-grass"
                          initial={{ opacity: 1, scale: 1.06 }}
                          animate={{ opacity: 0, scale: 0.94 }}
                          transition={{ duration: 0.7 }}
                        />
                      )}
                    </motion.button>
                  )
                })}
              </Fragment>
            ))}
          </div>

          <div className="mt-5 w-full max-w-[420px] rounded-2xl bg-[#2B2B2B] p-3 font-mono text-[17px] leading-relaxed text-white">
            <CodeRow flash={codeTarget === 'edge'} seq={codeSeq}>
              <span className="text-sky">a[i][j]</span> = <span className="text-amber">1</span>
            </CodeRow>
            <CodeRow flash={codeTarget === 'edge'} seq={codeSeq}>
              <span className="text-sky">a[j][i]</span> = <span className="text-amber">1</span>  <span className="text-[#7BC96F]"># 无向图对称</span>
            </CodeRow>
            <AnimatePresence initial={false}>
              {weighted && (
                <motion.div
                  key="weight-line"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <CodeRow flash={codeTarget === 'weight'} seq={codeSeq}>
                    <span className="text-sky">a[i][j]</span> = <span className="text-amber">w</span>  <span className="text-[#7BC96F]"># 带权网</span>
                  </CodeRow>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="order-1 rounded-[28px] border-2 border-line bg-white p-2 sm:rounded-[32px] sm:p-6 lg:order-2">
          <div className="mb-3 flex justify-center sm:mb-4">
            <WeightSwitch on={weighted} onToggle={handleWeighted} />
          </div>
          <GraphBoard
            layout={SQUARE}
            vertices={[0, 1, 2, 3]}
            edges={boardEdges}
            showWeights={weighted}
            selectedVertex={picked}
            onVertexClick={handleVertex}
            edgeColors={focusExists && focusId ? { [focusId]: C.grass } : {}}
            glowing={focusExists && focusId ? [focusId] : []}
            flowing={focusExists && focusId ? [focusId] : []}
          />
        </div>
      </div>
    </div>
  )
}
