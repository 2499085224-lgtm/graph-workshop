import { AnimatePresence, motion } from 'framer-motion'
import GraphBoard, { type BoardEdge } from '../../components/GraphBoard'
import { SQUARE } from '../../lib/graph'
import { C } from '../../lib/palette'

const SQUARE_EDGES: BoardEdge[] = [
  { id: '0-1', from: 0, to: 1 },
  { id: '1-2', from: 1, to: 2 },
  { id: '2-3', from: 2, to: 3 },
  { id: '3-0', from: 3, to: 0 },
]

const COLORS = Object.fromEntries(SQUARE_EDGES.map((edge) => [edge.id, C.grass]))

export default function Step01Points({ beat }: { beat: number }) {
  const revealed = beat >= 1
  return (
    <div className="grid items-center gap-4 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
      <div className="order-2 lg:order-1">
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-3xl font-black leading-snug sm:text-4xl"
        >
          把点连成<span className="text-grass">网</span>，就是图。
        </motion.h2>
        <AnimatePresence initial={false}>
          {revealed && (
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="mt-7 text-2xl font-black leading-snug sm:text-3xl"
            >
              点叫<span className="text-grass">顶点</span>，线叫<span className="text-sky">边</span>。
            </motion.h2>
          )}
        </AnimatePresence>
      </div>

      <div className="order-1 rounded-[28px] border-2 border-line bg-white p-2 sm:rounded-[32px] sm:p-6 lg:order-2">
        <GraphBoard
          layout={SQUARE}
          vertices={[0, 1, 2, 3]}
          edges={revealed ? SQUARE_EDGES : []}
          edgeColors={revealed ? COLORS : undefined}
          revealEdges={revealed}
          pulseEdges={revealed}
        />
      </div>
    </div>
  )
}
