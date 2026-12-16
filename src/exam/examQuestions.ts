import type { BoardEdge } from '../components/GraphBoard'
import { AOE } from '../lib/graph'
import type { FigureKind } from '../components/MiniFigure'
import type { Topic } from '../practice/questions'

export type ExamBase = {
  id: string
  topic: Topic
  unit: number
  prompt: string
  points: number
  figure: FigureKind
  explanation: string[]
}

export type SingleQuestion = ExamBase & {
  kind: 'single'
  options: string[]
  answer: number
}

export type FillQuestion = ExamBase & {
  kind: 'fill'
  layout: Record<number, { x: number; y: number }>
  vertices: number[]
  edges: BoardEdge[]
  directed?: boolean
  edgeLabels?: Record<string, string>
  blanks: { label: string; answer: string }[]
  nodes?: { id: number; label: string }[]
}

export type CriticalQuestion = ExamBase & {
  kind: 'critical'
  layout: Record<number, { x: number; y: number }>
  vertices: number[]
  edges: BoardEdge[]
  edgeLabels: Record<string, string>
  blank: { label: string; answer: string }
}

export type ExamQuestion = SingleQuestion | FillQuestion | CriticalQuestion

export const EXAM_QUESTIONS: ExamQuestion[] = [
  {
    id: 'e1',
    kind: 'single',
    topic: '基础',
    unit: 0,
    figure: 'list',
    points: 10,
    prompt: 'n 个顶点、e 条边的无向图，用邻接表存储，空间复杂度是？',
    options: ['O(n²)', 'O(n + e)', 'O(e log e)', 'O(n)'],
    answer: 1,
    explanation: ['每个顶点一根链头，占 n 份。', '每条边挂一个结点，无向图两边各挂一次，共 2e 份。', '合计 O(n + e)，稀疏图优势明显。'],
  },
  {
    id: 'e2',
    kind: 'single',
    topic: '存储',
    unit: 0,
    figure: 'matrix',
    points: 10,
    prompt: '有向图邻接矩阵第 j 列的元素之和，表示什么？',
    options: ['顶点 j 的出度', '顶点 j 的入度', '图的总边数', '顶点数'],
    answer: 1,
    explanation: ['a[i][j] = 1 表示有一条边从 i 指向 j。', '固定 j 扫一列，统计的是所有指向 j 的边。', '所以列和就是入度，行和才是出度。'],
  },
  {
    id: 'e3',
    kind: 'single',
    topic: '遍历',
    unit: 1,
    figure: 'queue',
    points: 10,
    prompt: '邻接表存储的图，BFS 的时间复杂度是？',
    options: ['O(n²)', 'O(e)', 'O(n + e)', 'O(n·e)'],
    answer: 2,
    explanation: ['每个顶点入队出队一次，O(n)。', '每条边沿链表扫一次，O(e)。', '合计 O(n + e)。'],
  },
  {
    id: 'e4',
    kind: 'single',
    topic: 'MST',
    unit: 2,
    figure: 'prim',
    points: 10,
    prompt: '点很多、边也很多的稠密图，求最小生成树通常选？',
    options: ['Kruskal', 'Prim', 'Dijkstra', 'Floyd'],
    answer: 1,
    explanation: ['稠密图 e 接近 n²，边排序要 O(e log e)。', 'Prim 用邻接矩阵是 O(n²)，不随边数爆炸。', '所以稠密图更适合 Prim。'],
  },
  {
    id: 'e5',
    kind: 'single',
    topic: '最短路径',
    unit: 3,
    figure: 'negative',
    points: 10,
    prompt: 'Dijkstra 一旦锁定顶点就不再修改 dist，前提是什么？',
    options: ['图必须连通', '边权非负', '图必须无环', '边权全为 1'],
    answer: 1,
    explanation: ['它赌“眼下最近的点，以后不可能更近”。', '负权边会让这个赌局失效。', '所以 Dijkstra 要求边权非负。'],
  },
  {
    id: 'e6',
    kind: 'single',
    topic: '拓扑',
    unit: 4,
    figure: 'topo',
    points: 10,
    prompt: '有向图存在拓扑序列，则它的拓扑序列？',
    options: ['唯一', '可能不唯一', '一定按编号递增', '一定以最大编号结尾'],
    answer: 1,
    explanation: ['同一时刻可能有多个入度为 0 的顶点。', '选谁先出队，会得到不同但都合法的序列。', '拓扑序不唯一。'],
  },
  {
    id: 'e7',
    kind: 'single',
    topic: '关键路径',
    unit: 5,
    figure: 'aoe',
    points: 10,
    prompt: '关于关键活动，下面哪句正确？',
    options: ['最早开始时间等于最晚开始时间', '总时差最大', '一定在最短路径上', '可以随便拖延'],
    answer: 0,
    explanation: ['关键活动满足 l − e = 0。', '它一天都拖不得，拖了整个工期就延长。', '关键路径是 AOE 网里最长的路径。'],
  },
  {
    id: 'e8',
    kind: 'fill',
    topic: '最短路径',
    unit: 3,
    figure: 'dijkstra',
    points: 10,
    prompt: '从 0 出发跑 Dijkstra，各点的最短距离是多少？',
    layout: { 0: { x: 70, y: 200 }, 1: { x: 300, y: 76 }, 2: { x: 200, y: 300 }, 3: { x: 380, y: 220 } },
    vertices: [0, 1, 2, 3],
    directed: true,
    edges: [
      { id: '0-1', from: 0, to: 1, weight: 4 },
      { id: '0-2', from: 0, to: 2, weight: 1 },
      { id: '2-1', from: 2, to: 1, weight: 2 },
      { id: '1-3', from: 1, to: 3, weight: 1 },
      { id: '2-3', from: 2, to: 3, weight: 5 },
    ],
    edgeLabels: { '0-1': '4', '0-2': '1', '2-1': '2', '1-3': '1', '2-3': '5' },
    blanks: [
      { label: 'dist[1]', answer: '3' },
      { label: 'dist[2]', answer: '1' },
      { label: 'dist[3]', answer: '4' },
    ],
    explanation: ['先锁定 0，dist[2] = 1 最小。', '从 2 出发把 1 松弛成 1 + 2 = 3，3 松弛成 6。', '锁定 1 后，3 变成 3 + 1 = 4。'],
  },
  {
    id: 'e9',
    kind: 'critical',
    topic: '关键路径',
    unit: 5,
    figure: 'aoe',
    points: 10,
    prompt: '点出关键路径上的活动，并填出总工期。',
    layout: AOE,
    vertices: [0, 1, 2, 3, 4],
    edges: [
      { id: '0-1', from: 0, to: 1, weight: 6 },
      { id: '0-2', from: 0, to: 2, weight: 4 },
      { id: '1-3', from: 1, to: 3, weight: 1 },
      { id: '2-3', from: 2, to: 3, weight: 7 },
      { id: '3-4', from: 3, to: 4, weight: 2 },
    ],
    edgeLabels: { '0-1': '6', '0-2': '4', '1-3': '1', '2-3': '7', '3-4': '2' },
    blank: { label: '总工期', answer: '13' },
    explanation: ['顺推 ve：0、6、4、11、13。', '逆推 vl：0、10、4、11、13。', '余量 l − e = 0 的是 0→2、2→3、3→4。'],
  },
  {
    id: 'e10',
    kind: 'fill',
    topic: '存储',
    unit: 0,
    figure: 'matrix',
    points: 10,
    prompt: '这张无向图的顶点 2 有几个邻居？整张图分成几个连通块？',
    layout: { 0: { x: 100, y: 110 }, 1: { x: 240, y: 110 }, 2: { x: 170, y: 250 }, 3: { x: 300, y: 300 }, 4: { x: 365, y: 300 } },
    vertices: [0, 1, 2, 3, 4],
    edges: [
      { id: '0-1', from: 0, to: 1 },
      { id: '1-2', from: 1, to: 2 },
      { id: '0-2', from: 0, to: 2 },
      { id: '3-4', from: 3, to: 4 },
    ],
    blanks: [
      { label: '度(2)', answer: '2' },
      { label: '连通块', answer: '2' },
    ],
    explanation: ['顶点 2 连着 0 和 1，度是 2。', '0、1、2 互相连通成一块。', '3 和 4 单独成一块，所以共有 2 个连通块。'],
  },
]

export const EXAM_SECONDS = 20 * 60

export const UNIT_NAMES = ['图与存储', 'DFS 与 BFS', '最小生成树', '最短路径', '拓扑排序', '关键路径']
