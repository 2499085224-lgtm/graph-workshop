const INK = '#3C3C3C'
const LINE = '#D9D9D9'
const GRASS = '#58CC02'
const SKY = '#1CB0F6'
const AMBER = '#FFC800'
const CORAL = '#FF4B4B'
const PURPLE = '#CE82FF'

export type FigureKind =
  | 'handshake'
  | 'matrix'
  | 'list'
  | 'stack'
  | 'queue'
  | 'levels'
  | 'prim'
  | 'kruskal'
  | 'dijkstra'
  | 'negative'
  | 'floyd'
  | 'topo'
  | 'cycle'
  | 'aoe'

function Node({ x, y, r = 9, label, fill = '#FFFFFF', stroke = INK }: { x: number; y: number; r?: number; label?: string; fill?: string; stroke?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth={2.5} />
      {label && (
        <text x={x} y={y + 0.5} textAnchor="middle" dominantBaseline="central" fontSize={10} fontWeight={800} fill={INK}>
          {label}
        </text>
      )}
    </g>
  )
}

function Edge({ x1, y1, x2, y2, color = LINE, width = 3, arrow = false }: { x1: number; y1: number; x2: number; y2: number; color?: string; width?: number; arrow?: boolean }) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeLinecap="round" />
      {arrow && <circle cx={x2} cy={y2} r={2.6} fill={color} />}
    </g>
  )
}

export default function MiniFigure({ kind }: { kind: FigureKind }) {
  return (
    <svg viewBox="0 0 170 92" className="h-[86px] w-[158px]" aria-hidden>
      {(kind === 'handshake' || kind === 'matrix' || kind === 'list') && (
        <>
          <Node x={28} y={46} label="0" />
          <Node x={86} y={28} label="1" />
          <Node x={86} y={66} label="2" />
          <Edge x1={36} y1={42} x2={78} y2={31} color={GRASS} width={4} />
          <Edge x1={78} y1={63} x2={36} y2={50} color={GRASS} width={4} />
          {kind === 'matrix' && (
            <text x={132} y={52} textAnchor="middle" fontSize={17} fontWeight={800} fill={SKY}>
              4×4
            </text>
          )}
          {kind === 'list' && (
            <g>
              <rect x={110} y={32} width={24} height={22} rx={8} fill="#E9F9DC" stroke={GRASS} strokeWidth={2} />
              <text x={122} y={43.5} textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={800} fill={INK}>
                1
              </text>
              <rect x={140} y={32} width={24} height={22} rx={8} fill="#E9F9DC" stroke={GRASS} strokeWidth={2} />
              <text x={152} y={43.5} textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={800} fill={INK}>
                2
              </text>
            </g>
          )}
          {kind === 'handshake' && (
            <text x={132} y={52} textAnchor="middle" fontSize={13} fontWeight={800} fill={GRASS}>
              2e=Σd
            </text>
          )}
        </>
      )}

      {kind === 'stack' && (
        <>
          {[0, 1, 2].map((index) => (
            <rect key={index} x={62} y={64 - index * 22} width={46} height={20} rx={7} fill="#E7F6FF" stroke={SKY} strokeWidth={2.5} />
          ))}
          {[0, 1, 2].map((index) => (
            <text key={index} x={85} y={74 - index * 22} textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={800} fill={INK}>
              {[0, 2, 3][index]}
            </text>
          ))}
          <text x={132} y={48} textAnchor="middle" fontSize={12} fontWeight={800} fill={SKY}>
            后进先出
          </text>
        </>
      )}

      {kind === 'queue' && (
        <>
          {[0, 1, 2].map((index) => (
            <rect key={index} x={26 + index * 36} y={36} width={32} height={24} rx={8} fill="#E7F6FF" stroke={SKY} strokeWidth={2.5} />
          ))}
          {[1, 2, 3].map((label, index) => (
            <text key={label} x={42 + index * 36} y={49} textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={800} fill={INK}>
              {label}
            </text>
          ))}
          <text x={85} y={78} textAnchor="middle" fontSize={12} fontWeight={800} fill={SKY}>
            先进先出
          </text>
        </>
      )}

      {kind === 'levels' && (
        <>
          <circle cx={85} cy={46} r={38} fill="none" stroke={LINE} strokeWidth={2} strokeDasharray="4 5" />
          <circle cx={85} cy={46} r={22} fill="none" stroke={SKY} strokeWidth={3} />
          <Node x={85} y={46} r={10} label="0" fill={SKY} stroke={SKY} />
          {[[63, 46], [107, 46], [85, 24]].map(([x, y], index) => (
            <Node key={index} x={x} y={y} r={8} label={String(index + 1)} />
          ))}
          <Node x={85} y={84} r={7} label="3" />
        </>
      )}

      {kind === 'prim' && (
        <>
          <ellipse cx={52} cy={48} rx={40} ry={34} fill={GRASS} fillOpacity={0.1} stroke={GRASS} strokeWidth={2} strokeDasharray="5 5" />
          <Node x={30} y={38} label="0" fill={GRASS} stroke={GRASS} />
          <Node x={64} y={64} label="1" fill={GRASS} stroke={GRASS} />
          <Node x={118} y={32} label="2" />
          <Node x={136} y={68} label="3" />
          <Edge x1={38} y1={41} x2={58} y2={58} color={GRASS} width={4} />
          <Edge x1={71} y1={61} x2={112} y2={36} color={AMBER} width={5} />
          <Edge x1={124} y1={38} x2={132} y2={62} />
        </>
      )}

      {kind === 'kruskal' && (
        <>
          <Node x={34} y={68} label="0" />
          <Node x={78} y={22} label="1" />
          <Node x={132} y={62} label="2" />
          <Edge x1={40} y1={64} x2={72} y2={30} color={GRASS} width={4} />
          <Edge x1={86} y1={28} x2={126} y2={56} color={GRASS} width={4} />
          <Edge x1={38} y1={70} x2={128} y2={64} color={CORAL} width={4} arrow />
          <text x={85} y={84} textAnchor="middle" fontSize={12} fontWeight={800} fill={CORAL}>
            ✕
          </text>
        </>
      )}

      {kind === 'dijkstra' && (
        <>
          <Node x={26} y={46} label="0" fill={GRASS} stroke={GRASS} />
          <Node x={85} y={26} label="1" />
          <Node x={85} y={68} label="2" />
          <Node x={144} y={46} label="3" />
          <Edge x1={34} y1={42} x2={78} y2={29} color={GRASS} width={4} />
          <Edge x1={92} y1={30} x2={137} y2={43} color={AMBER} width={4} />
          <Edge x1={92} y1={64} x2={137} y2={49} color={LINE} width={3} />
          <text x={56} y={20} textAnchor="middle" fontSize={11} fontWeight={800} fill={GRASS}>
            2
          </text>
          <text x={116} y={24} textAnchor="middle" fontSize={11} fontWeight={800} fill={AMBER}>
            3
          </text>
        </>
      )}

      {kind === 'negative' && (
        <>
          <Node x={26} y={46} label="0" fill={GRASS} stroke={GRASS} />
          <Node x={85} y={26} label="1" />
          <Node x={144} y={46} label="2" />
          <Edge x1={34} y1={42} x2={78} y2={29} color={SKY} width={4} arrow />
          <Edge x1={34} y1={50} x2={136} y2={46} color={LINE} width={3} arrow />
          <Edge x1={92} y1={30} x2={137} y2={43} color={CORAL} width={4} arrow />
          <text x={56} y={18} textAnchor="middle" fontSize={11} fontWeight={800} fill={SKY}>
            1
          </text>
          <text x={85} y={44} textAnchor="middle" fontSize={11} fontWeight={800} fill="#A3A3A3">
            6
          </text>
          <text x={116} y={22} textAnchor="middle" fontSize={11} fontWeight={800} fill={CORAL}>
            −5
          </text>
        </>
      )}

      {kind === 'floyd' && (
        <>
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((col) => {
              const hot = row === 1 && col === 2
              return (
                <g key={`${row}-${col}`}>
                  <rect
                    x={48 + col * 26}
                    y={14 + row * 24}
                    width={24}
                    height={22}
                    rx={6}
                    fill={hot ? '#FFF4CC' : '#FFFFFF'}
                    stroke={hot ? AMBER : LINE}
                    strokeWidth={2}
                  />
                  <text x={60 + col * 26} y={26 + row * 24} textAnchor="middle" dominantBaseline="central" fontSize={9} fontWeight={800} fill={INK}>
                    {row === col ? 0 : hot ? 5 : '∞'}
                  </text>
                </g>
              )
            }),
          )}
          <text x={24} y={46} textAnchor="middle" fontSize={17} fontWeight={800} fill={PURPLE}>
            k
          </text>
        </>
      )}

      {kind === 'topo' && (
        <>
          <Node x={28} y={46} label="0" fill={GRASS} stroke={GRASS} />
          <Node x={85} y={46} label="1" />
          <Node x={142} y={46} label="2" />
          <Edge x1={37} y1={46} x2={76} y2={46} color={GRASS} width={4} arrow />
          <Edge x1={94} y1={46} x2={133} y2={46} color={LINE} width={3} arrow />
          <text x={85} y={22} textAnchor="middle" fontSize={12} fontWeight={800} fill={SKY}>
            ind=0
          </text>
        </>
      )}

      {kind === 'cycle' && (
        <>
          <Node x={62} y={26} label="0" />
          <Node x={108} y={62} label="1" />
          <Node x={56} y={72} label="2" />
          <Edge x1={67} y1={33} x2={102} y2={56} color={CORAL} width={4} arrow />
          <Edge x1={101} y1={68} x2={64} y2={74} color={CORAL} width={4} arrow />
          <Edge x1={58} y1={64} x2={60} y2={35} color={CORAL} width={4} arrow />
          <text x={85} y={16} textAnchor="middle" fontSize={13} fontWeight={800} fill={CORAL}>
            ⟳
          </text>
        </>
      )}

      {kind === 'aoe' && (
        <>
          <Node x={22} y={46} label="v0" r={11} fill={GRASS} stroke={GRASS} />
          <Node x={66} y={24} label="v1" r={10} />
          <Node x={66} y={70} label="v2" r={10} />
          <Node x={112} y={46} label="v3" r={10} />
          <Node x={150} y={46} label="v4" r={10} />
          <Edge x1={31} y1={42} x2={58} y2={28} color={AMBER} width={5} arrow />
          <Edge x1={31} y1={50} x2={58} y2={66} color={LINE} width={3} arrow />
          <Edge x1={74} y1={29} x2={105} y2={42} color={AMBER} width={5} arrow />
          <Edge x1={74} y1={65} x2={105} y2={50} color={LINE} width={3} arrow />
          <Edge x1={121} y1={46} x2={141} y2={46} color={AMBER} width={5} arrow />
        </>
      )}
    </svg>
  )
}
