export type Pt = { x: number; y: number }
export type UEdge = { a: number; b: number; weight?: number }

export const edgeKey = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`)

export const findEdge = (edges: UEdge[], a: number, b: number) =>
  edges.find((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a))

export const neighborsOf = (edges: UEdge[], v: number) =>
  edges
    .flatMap((e) => (e.a === v ? [e.b] : e.b === v ? [e.a] : []))
    .sort((x, y) => x - y)

export const adjOf = (n: number, edges: UEdge[], directed = false) => {
  const adj: number[][] = Array.from({ length: n }, () => [])
  for (const e of edges) {
    adj[e.a].push(e.b)
    if (!directed) adj[e.b].push(e.a)
  }
  return adj.map((list) => [...new Set(list)].sort((x, y) => x - y))
}

export const SQUARE: Record<number, Pt> = {
  0: { x: 100, y: 100 },
  1: { x: 300, y: 100 },
  2: { x: 300, y: 300 },
  3: { x: 100, y: 300 },
}

export const DIAMOND: Record<number, Pt> = {
  0: { x: 200, y: 66 },
  1: { x: 330, y: 200 },
  2: { x: 200, y: 334 },
  3: { x: 70, y: 200 },
}

export const ROW3: Record<number, Pt> = {
  0: { x: 70, y: 200 },
  1: { x: 200, y: 200 },
  2: { x: 330, y: 200 },
}

const ring = (ids: number[], radius: number, offset = -90): Record<number, Pt> => {
  const layout: Record<number, Pt> = {}
  ids.forEach((id, index) => {
    const angle = ((offset + (360 / ids.length) * index) * Math.PI) / 180
    layout[id] = { x: 200 + Math.cos(angle) * radius, y: 200 + Math.sin(angle) * radius }
  })
  return layout
}

export const RING5 = ring([0, 1, 2, 3, 4], 135)
export const RING6 = ring([0, 1, 2, 3, 4, 5], 138)
export const RING7 = ring([0, 1, 2, 3, 4, 5, 6], 140)

export const COURSE5: Record<number, Pt> = {
  0: { x: 62, y: 116 },
  1: { x: 62, y: 300 },
  2: { x: 200, y: 208 },
  3: { x: 340, y: 116 },
  4: { x: 340, y: 300 },
}

export const AOE: Record<number, Pt> = {
  0: { x: 46, y: 200 },
  1: { x: 158, y: 84 },
  2: { x: 158, y: 316 },
  3: { x: 282, y: 200 },
  4: { x: 360, y: 200 },
}

export const WEIGHTS: Record<string, number> = {
  '0-1': 5,
  '1-2': 8,
  '2-3': 3,
  '0-3': 6,
  '0-2': 7,
  '1-3': 4,
}

export const weightOf = (a: number, b: number) => WEIGHTS[edgeKey(a, b)] ?? 4

export const trimEdge = (from: Pt, to: Pt, trim: number) => {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  return {
    x1: from.x + ux * trim,
    y1: from.y + uy * trim,
    x2: to.x - ux * trim,
    y2: to.y - uy * trim,
    ux,
    uy,
  }
}

export const arrowPoints = (x: number, y: number, ux: number, uy: number, size = 13) => {
  const px = -uy
  const py = ux
  const bx = x - ux * size
  const by = y - uy * size
  const w = size * 0.55
  return `${x},${y} ${bx + px * w},${by + py * w} ${bx - px * w},${by - py * w}`
}

export const fmtInf = (value: number, inf = Infinity) => (value === inf ? '∞' : String(value))

export const mstEdges = (n: number, edges: { a: number; b: number; weight: number }[]) => {
  const parent = Array.from({ length: n }, (_, i) => i)
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])))
  const picked: typeof edges = []
  for (const edge of [...edges].sort((x, y) => x.weight - y.weight)) {
    const ra = find(edge.a)
    const rb = find(edge.b)
    if (ra !== rb) {
      parent[ra] = rb
      picked.push(edge)
    }
  }
  return picked
}

export const mstWeight = (n: number, edges: { a: number; b: number; weight: number }[]) =>
  mstEdges(n, edges).reduce((sum, edge) => sum + edge.weight, 0)
