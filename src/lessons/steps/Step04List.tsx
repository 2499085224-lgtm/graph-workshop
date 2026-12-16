import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Fragment, useEffect, useRef, useState } from 'react'
import GraphBoard from '../../components/GraphBoard'
import Button3D from '../../components/ui/Button3D'
import { SQUARE, edgeKey, findEdge, neighborsOf, type UEdge } from '../../lib/graph'
import { C } from '../../lib/palette'

const EDGES: UEdge[] = [
  { a: 0, b: 1 },
  { a: 1, b: 2 },
  { a: 2, b: 3 },
  { a: 3, b: 0 },
]

type Phase = 'grid' | 'fading' | 'list'

export default function Step04List() {
  const [phase, setPhase] = useState<Phase>('grid')
  const [focus, setFocus] = useState<string | null>(null)
  const timer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  const compress = () => {
    if (phase !== 'grid') return
    setPhase('fading')
    timer.current = window.setTimeout(() => setPhase('list'), 380)
  }

  const boardEdges = EDGES.map((edge) => ({
    id: edgeKey(edge.a, edge.b),
    from: edge.a,
    to: edge.b,
  }))

  return (
    <div>
      <h2 className="text-2xl font-black leading-relaxed sm:text-[28px]">
        边很少时，矩阵里全是 <span className="text-sky">0</span> 太占地方。
        <br />
        只把真正相连的点串成<span className="text-grass">链表</span>。
      </h2>

      <div className="mt-4 grid gap-5 lg:grid-cols-[440px_1fr] lg:items-start lg:gap-8">
        <div className="order-2 lg:order-1">
          {phase === 'list' ? (
            <div className="flex w-full max-w-[420px] flex-col gap-2.5">
              {[0, 1, 2, 3].map((from) => (
                <div
                  key={from}
                  className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-line bg-white px-3 py-2"
                >
                  <motion.div
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: from * 0.06, type: 'spring', stiffness: 400, damping: 20 }}
                    className="grid h-11 w-11 place-items-center rounded-xl bg-grass text-xl font-black text-white"
                  >
                    {from}
                  </motion.div>
                  {neighborsOf(EDGES, from).map((to) => {
                    const id = edgeKey(from, to)
                    const active = focus === id
                    return (
                      <Fragment key={to}>
                        <ArrowRight size={20} strokeWidth={3} className="text-[#C4C4C4]" />
                        <motion.button
                          layoutId={`chip-${from}-${to}`}
                          onClick={() => setFocus((prev) => (prev === id ? null : id))}
                          className={`grid h-11 w-11 place-items-center rounded-xl border-2 text-lg font-black ${
                            active
                              ? 'border-grass bg-grass text-white'
                              : 'border-line bg-white text-ink'
                          }`}
                        >
                          {to}
                        </motion.button>
                      </Fragment>
                    )
                  })}
                </div>
              ))}
            </div>
          ) : (
            <div className="grid w-full max-w-[420px] grid-cols-5 gap-2">
              <div />
              {[0, 1, 2, 3].map((j) => (
                <div key={`head-${j}`} className="grid aspect-square place-items-center text-lg font-black">
                  {j}
                </div>
              ))}
              {[0, 1, 2, 3].map((i) => (
                <Fragment key={`row-${i}`}>
                  <div className="grid aspect-square place-items-center text-lg font-black">{i}</div>
                  {[0, 1, 2, 3].map((j) => {
                    const linked = Boolean(findEdge(EDGES, i, j))
                    return (
                      <div
                        key={`${i}-${j}`}
                        className="grid aspect-square place-items-center rounded-xl border-2 border-line bg-white"
                      >
                        {linked ? (
                          <motion.div
                            layoutId={`chip-${i}-${j}`}
                            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                            className="grid h-8 w-8 place-items-center rounded-lg bg-sky-soft text-lg font-black text-sky-dark"
                          >
                            1
                          </motion.div>
                        ) : (
                          <motion.span
                            animate={{ opacity: phase === 'grid' ? 1 : 0 }}
                            transition={{ duration: 0.3 }}
                            className="text-lg font-black text-[#C4C4C4]"
                          >
                            0
                          </motion.span>
                        )}
                      </div>
                    )
                  })}
                </Fragment>
              ))}
            </div>
          )}

          {phase !== 'list' && (
            <Button3D
              variant="sky"
              size="lg"
              onClick={compress}
              disabled={phase === 'fading'}
              className="mt-4 w-full max-w-[420px]"
            >
              <span className="flex items-center justify-center gap-2">
                <Sparkles size={22} />
                压缩成邻接表
              </span>
            </Button3D>
          )}
        </div>

        <div className="order-1 rounded-[28px] border-2 border-line bg-white p-2 sm:rounded-[32px] sm:p-6 lg:order-2">
          <GraphBoard
            layout={SQUARE}
            vertices={[0, 1, 2, 3]}
            edges={boardEdges}
            edgeColors={focus ? { [focus]: C.grass } : {}}
            glowing={focus ? [focus] : []}
            flowing={focus ? [focus] : []}
          />
        </div>
      </div>
    </div>
  )
}
