import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { arrowPoints, trimEdge, type Pt } from '../lib/graph'
import { C } from '../lib/palette'

export type BoardEdge = { id: string; from: number; to: number; weight?: number }
export type BadgeSet = { above?: ReactNode; below?: ReactNode }
export type VertexStyle = {
  fill?: string
  stroke?: string
  text?: string
  opacity?: number
  ring?: string
  pulse?: boolean
}
export type EdgeStyle = {
  color?: string
  opacity?: number
  dashed?: boolean
  width?: number
}

type Props = {
  layout: Record<number, Pt>
  vertices: number[]
  edges: BoardEdge[]
  directed?: boolean
  edgeColors?: Record<string, string>
  flowing?: string[]
  glowing?: string[]
  showWeights?: boolean
  selectedVertex?: number | null
  onVertexClick?: (id: number) => void
  badges?: Record<number, BadgeSet>
  radius?: number
  animateIn?: boolean
  revealEdges?: boolean
  pulseEdges?: boolean
  className?: string
  labels?: Record<number, string>
  labelSize?: number
  vertexStyles?: Record<number, VertexStyle>
  hiddenVertices?: number[]
  hiddenEdges?: string[]
  edgeStyles?: Record<string, EdgeStyle>
  edgeLabels?: Record<string, string>
  onEdgeClick?: (id: string) => void
  zones?: { ids: number[]; color: string }[]
  ariaLabel?: string
}

export default function GraphBoard({
  layout,
  vertices,
  edges,
  directed = false,
  edgeColors,
  flowing,
  glowing,
  showWeights = false,
  selectedVertex = null,
  onVertexClick,
  badges,
  radius = 34,
  animateIn = true,
  revealEdges = false,
  pulseEdges = false,
  className = '',
  labels,
  labelSize = 16,
  vertexStyles,
  hiddenVertices = [],
  hiddenEdges = [],
  edgeStyles,
  edgeLabels,
  onEdgeClick,
  zones,
  ariaLabel,
}: Props) {
  return (
    <div className={`relative mx-auto w-full max-w-[min(100%,38dvh)] sm:max-w-[460px] ${className}`}>
      <svg viewBox="0 0 400 400" className="block w-full overflow-visible" role="img" aria-label={ariaLabel}>
        {zones?.map((zone, index) => {
          const points = zone.ids.map((id) => layout[id]).filter(Boolean)
          if (points.length === 0) return null
          const xs = points.map((p) => p.x)
          const ys = points.map((p) => p.y)
          const cx = (Math.min(...xs) + Math.max(...xs)) / 2
          const cy = (Math.min(...ys) + Math.max(...ys)) / 2
          const rx = (Math.max(...xs) - Math.min(...xs)) / 2 + radius + 26
          const ry = (Math.max(...ys) - Math.min(...ys)) / 2 + radius + 26
          return (
            <motion.ellipse
              key={`zone-${index}`}
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              fill={zone.color}
              fillOpacity={0.07}
              stroke={zone.color}
              strokeWidth={3}
              strokeDasharray="10 10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            />
          )
        })}

        {edges.map((edge, index) => {
          const from = layout[edge.from]
          const to = layout[edge.to]
          if (!from || !to) return null
          const reverse = edges.some((other) => other.id !== edge.id && other.from === edge.to && other.to === edge.from)
          const geo = trimEdge(from, to, radius + 8)
          const dx = to.x - from.x
          const dy = to.y - from.y
          const len = Math.hypot(dx, dy) || 1
          const cx = (from.x + to.x) / 2 - (dy / len) * 64
          const cy = (from.y + to.y) / 2 + (dx / len) * 64
          const startTangent = Math.hypot(cx - from.x, cy - from.y) || 1
          const endTangent = Math.hypot(to.x - cx, to.y - cy) || 1
          const x1 = reverse ? from.x + ((cx - from.x) / startTangent) * (radius + 8) : geo.x1
          const y1 = reverse ? from.y + ((cy - from.y) / startTangent) * (radius + 8) : geo.y1
          const x2 = reverse ? to.x - ((to.x - cx) / endTangent) * (radius + 8) : geo.x2
          const y2 = reverse ? to.y - ((to.y - cy) / endTangent) * (radius + 8) : geo.y2
          const pathD = reverse ? `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}` : `M ${x1} ${y1} L ${x2} ${y2}`
          const ux = reverse ? (to.x - cx) / endTangent : geo.ux
          const uy = reverse ? (to.y - cy) / endTangent : geo.uy
          const style = edgeStyles?.[edge.id]
          const color = style?.color ?? edgeColors?.[edge.id]
          const isFlow = flowing?.includes(edge.id)
          const isGlow = glowing?.includes(edge.id)
          const gone = hiddenEdges.includes(edge.id)
          const mx = reverse ? 0.25 * from.x + 0.5 * cx + 0.25 * to.x : (geo.x1 + geo.x2) / 2
          const my = reverse ? 0.25 * from.y + 0.5 * cy + 0.25 * to.y : (geo.y1 + geo.y2) / 2
          const baseWidth = style?.width ?? 9
          return (
            <g
              key={edge.id}
              data-edge-id={edge.id}
              className="outline-none"
              onClick={onEdgeClick ? () => onEdgeClick(edge.id) : undefined}
              style={onEdgeClick ? { cursor: 'pointer' } : undefined}
            >
              <path
                d={pathD}
                fill="none"
                stroke="transparent"
                strokeWidth={Math.max(26, baseWidth + 18)}
              />
              {isGlow && (
                <path
                  d={pathD}
                  fill="none"
                  stroke={color ?? C.grass}
                  strokeWidth={26}
                  strokeLinecap="round"
                  opacity={0.18}
                />
              )}
              <motion.path
                d={pathD}
                fill="none"
                stroke={color ? C.base : C.ink}
                strokeWidth={baseWidth + 1}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={revealEdges ? 1 : undefined}
                initial={revealEdges ? { strokeDashoffset: 1, opacity: 0 } : false}
                animate={
                  revealEdges
                    ? { strokeDashoffset: 0, opacity: gone ? 0 : 1 }
                    : { opacity: gone ? 0 : style?.opacity ?? 1 }
                }
                transition={{
                  strokeDashoffset: { duration: 0.5, ease: 'easeOut', delay: index * 0.07 },
                  opacity: { duration: 0.25 },
                }}
              />
              {color && (
                <motion.path
                  d={pathD}
                  fill="none"
                  stroke={color}
                  strokeWidth={baseWidth}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={revealEdges || style?.dashed ? (style?.dashed ? '12 12' : 1) : undefined}
                  initial={revealEdges ? { strokeDashoffset: 1 } : false}
                  animate={
                    revealEdges
                      ? { strokeDashoffset: 0, opacity: gone ? 0 : 1 }
                      : { opacity: gone ? 0 : pulseEdges ? [1, 0.45, 1] : style?.opacity ?? 1 }
                  }
                  transition={{
                    strokeDashoffset: { duration: 0.5, ease: 'easeOut', delay: index * 0.07 + 0.1 },
                    opacity: pulseEdges
                      ? { repeat: Infinity, duration: 1.8, ease: 'easeInOut', delay: 0.45 }
                      : { duration: 0.2 },
                  }}
                  style={isGlow ? { filter: `drop-shadow(0 0 6px ${color})` } : undefined}
                />
              )}
              {isFlow && (
                <motion.path
                  d={pathD}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeDasharray="10 16"
                  animate={{ strokeDashoffset: [0, -52] }}
                  transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
                  opacity={0.9}
                />
              )}
              {directed && (
                <polygon
                  points={arrowPoints(x2, y2, ux, uy, 14)}
                  fill={color ?? C.arrow}
                  opacity={gone ? 0 : 1}
                />
              )}
              {showWeights && edge.weight !== undefined && (
                <g transform={`translate(${mx} ${my})`}>
                  <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 20 }}>
                    <rect x={-19} y={-15} width={38} height={30} rx={15} fill="#FFFFFF" stroke={color ?? C.line} strokeWidth={2.5} />
                    <text textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={800} fill={C.ink}>
                      {edge.weight}
                    </text>
                  </motion.g>
                </g>
              )}
              {edgeLabels?.[edge.id] && (
                <g transform={`translate(${mx} ${my + (showWeights ? -26 : 0)})`}>
                  <rect x={-24} y={-14} width={48} height={28} rx={14} fill="#FFFFFF" stroke={color ?? C.line} strokeWidth={2} opacity={0.96} />
                  <text textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={800} fill={C.ink}>
                    {edgeLabels[edge.id]}
                  </text>
                </g>
              )}
            </g>
          )
        })}

        {vertices.map((id, index) => {
          const pt = layout[id]
          if (!pt) return null
          const style = vertexStyles?.[id] ?? {}
          const selected = selectedVertex === id
          const gone = hiddenVertices.includes(id)
          const fill = style.fill ?? (selected ? C.grass : '#FFFFFF')
          const stroke = style.stroke ?? (selected ? C.grassDark : C.ink)
          const textColor = style.text ?? (selected ? '#FFFFFF' : C.ink)
          const label = labels?.[id] ?? String(id)
          return (
            <motion.g
              key={id}
              data-vertex-id={id}
              className="outline-none"
              style={{ transformOrigin: `${pt.x}px ${pt.y}px`, cursor: onVertexClick ? 'pointer' : 'default' }}
              initial={animateIn ? { scale: 0 } : false}
              animate={{ scale: gone ? 0.3 : 1, opacity: gone ? 0 : 1, y: gone ? -26 : 0 }}
              transition={{
                type: 'spring',
                stiffness: 380,
                damping: 20,
                delay: animateIn ? index * 0.07 : 0,
              }}
              whileHover={onVertexClick && !gone ? { scale: 1.07 } : undefined}
              whileTap={onVertexClick && !gone ? { scale: 0.94 } : undefined}
              onClick={() => {
                if (!onVertexClick || gone) return
                onVertexClick(id)
              }}
            >
              {style.ring && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={radius + 9}
                  fill="none"
                  stroke={style.ring}
                  strokeWidth={3}
                  strokeDasharray="6 7"
                />
              )}
              {(selected || style.pulse) && (
                <motion.circle
                  cx={pt.x}
                  cy={pt.y}
                  fill="none"
                  stroke={selected ? C.grass : style.stroke ?? C.sky}
                  strokeWidth={4}
                  style={{ transformOrigin: `${pt.x}px ${pt.y}px` }}
                  animate={{ scale: [1, 1.32], opacity: [0.55, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: 'easeOut' }}
                  r={radius}
                />
              )}
              <motion.circle
                cx={pt.x}
                cy={pt.y}
                r={radius}
                fill={fill}
                stroke={stroke}
                strokeWidth={4}
                opacity={style.opacity ?? 1}
                animate={style.pulse ? { strokeWidth: [4, 7, 4] } : { strokeWidth: 4 }}
                transition={style.pulse ? { repeat: Infinity, duration: 1.6 } : undefined}
              />
              <text
                x={pt.x}
                y={pt.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={label.length > 1 ? labelSize : 22}
                fontWeight={800}
                fill={textColor}
                opacity={style.opacity ?? 1}
              >
                {label}
              </text>
              {onVertexClick && (
                <circle cx={pt.x} cy={pt.y} r={radius + 14} fill="transparent" stroke="transparent" />
              )}
            </motion.g>
          )
        })}
      </svg>

      {badges &&
        Object.entries(badges).map(([key, set]) => {
          const pt = layout[Number(key)]
          if (!pt) return null
          return (
            <div
              key={key}
              className="pointer-events-none absolute left-0 top-0"
              style={{ left: `${(pt.x / 400) * 100}%`, top: `${(pt.y / 400) * 100}%` }}
            >
              {set.above && (
                <div className="absolute left-0 top-0" style={{ transform: 'translate(-50%, calc(-100% - 44px))' }}>
                  <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 20 }}>
                    {set.above}
                  </motion.div>
                </div>
              )}
              {set.below && (
                <div className="absolute left-0 top-0" style={{ transform: 'translate(-50%, 44px)' }}>
                  <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 20 }}>
                    {set.below}
                  </motion.div>
                </div>
              )}
            </div>
          )
        })}
    </div>
  )
}
