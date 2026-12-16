import type { BoardEdge } from '../components/GraphBoard'
import type { FigureKind } from '../components/MiniFigure'
import type { FigureSpec } from '../lib/figure'
import type { Pt } from '../lib/graph'
import type { Topic } from '../practice/questions'

export type ExamBase = {
  id: string
  topic: Topic
  unit: number
  source: string
  prompt: string
  points: number
  figure: FigureKind
  figureSpec?: FigureSpec
  explanation: string[]
}

export type SingleQuestion = ExamBase & {
  kind: 'single'
  options: string[]
  answer: number
}

export type FillQuestion = ExamBase & {
  kind: 'fill'
  layout?: Record<number, Pt>
  vertices?: number[]
  edges?: BoardEdge[]
  directed?: boolean
  edgeLabels?: Record<string, string>
  blanks: { label: string; answer: string }[]
  nodes?: { id: number; label: string }[]
}

export type CriticalQuestion = ExamBase & {
  kind: 'critical'
  layout: Record<number, Pt>
  vertices: number[]
  edges: BoardEdge[]
  edgeLabels: Record<string, string>
  criticalEdges: string[]
  blanks: { label: string; answer: string }[]
}

export type OrderQuestion = ExamBase & {
  kind: 'order'
  layout: Record<number, Pt>
  vertices: number[]
  edges: BoardEdge[]
  directed?: boolean
  edgeLabels?: Record<string, string>
  showWeights?: boolean
  pick: 'edge' | 'vertex'
  answer: string[]
}

export type TableQuestion = ExamBase & {
  kind: 'table'
  layout: Record<number, Pt>
  vertices: number[]
  edges: BoardEdge[]
  directed?: boolean
  edgeLabels?: Record<string, string>
  rows: string[]
  cols: string[]
  answers: string[][]
}

export type ExamQuestion = SingleQuestion | FillQuestion | CriticalQuestion | OrderQuestion | TableQuestion

export const EXAM_SECONDS = 20 * 60

export const UNIT_NAMES: Record<number, string> = {
  0: '图与存储',
  1: '遍历 DFS / BFS',
  2: '最小生成树',
  3: '最短路径',
  4: '拓扑排序',
  5: '关键路径',
}

const edge = (from: number, to: number, weight?: number): BoardEdge =>
  weight === undefined ? { id: `${from}-${to}`, from, to } : { id: `${from}-${to}`, from, to, weight }

const graph18Layout: Record<number, Pt> = {
  1: { x: 28, y: 200 },
  2: { x: 104, y: 64 },
  3: { x: 104, y: 304 },
  4: { x: 224, y: 64 },
  5: { x: 224, y: 304 },
  6: { x: 330, y: 200 },
}

const graph18: FigureSpec = {
  kind: 'graph',
  vertices: [1, 2, 3, 4, 5, 6],
  edges: [
    edge(1, 2, 2),
    edge(1, 3, 5),
    edge(2, 3, 1),
    edge(2, 4, 3),
    edge(3, 4, 3),
    edge(3, 5, 4),
    edge(3, 6, 1),
    edge(4, 5, 1),
    edge(4, 6, 4),
    edge(5, 6, 1),
  ],
  directed: true,
  layout: graph18Layout,
  labels: { 1: 'a', 2: 'b', 3: 'c', 4: 'd', 5: 'e', 6: 'f' },
  showWeights: true,
}

const adjacencyList: FigureSpec = {
  kind: 'list',
  rows: [
    { vertex: '0', items: ['1', '2', '3'] },
    { vertex: '1', items: ['2', '4'] },
    { vertex: '2', items: ['4'] },
    { vertex: '3', items: [] },
    { vertex: '4', items: ['3'] },
  ],
  caption: '图 8.16 有向图 G 的邻接表',
}

const mstLayout: Record<number, Pt> = {
  0: { x: 40, y: 200 },
  1: { x: 150, y: 90 },
  2: { x: 270, y: 80 },
  3: { x: 150, y: 320 },
  4: { x: 280, y: 300 },
  5: { x: 370, y: 200 },
}

const mstEdges: BoardEdge[] = [
  edge(0, 1, 9),
  edge(1, 2, 7),
  edge(1, 3, 5),
  edge(2, 4, 6),
  edge(2, 5, 7),
  edge(3, 4, 11),
  edge(4, 5, 8),
]

const dijkstraLayout: Record<number, Pt> = {
  1: { x: 338, y: 232 },
  2: { x: 232, y: 72 },
  3: { x: 232, y: 338 },
  4: { x: 128, y: 248 },
  5: { x: 48, y: 72 },
  6: { x: 44, y: 350 },
}

const dijkstraEdges: BoardEdge[] = [
  edge(1, 2, 20),
  edge(2, 1, 2),
  edge(1, 3, 15),
  edge(3, 2, 4),
  edge(3, 6, 10),
  edge(6, 4, 4),
  edge(4, 6, 30),
  edge(6, 5, 10),
  edge(2, 5, 10),
  edge(5, 4, 15),
]

const aoeLayout: Record<number, Pt> = {
  1: { x: 36, y: 215 },
  2: { x: 112, y: 78 },
  3: { x: 112, y: 334 },
  4: { x: 198, y: 78 },
  5: { x: 198, y: 334 },
  6: { x: 282, y: 78 },
  7: { x: 282, y: 215 },
  8: { x: 282, y: 334 },
  9: { x: 354, y: 300 },
  10: { x: 354, y: 150 },
}

const aoeEdges: BoardEdge[] = [
  edge(1, 2, 5),
  edge(1, 3, 6),
  edge(2, 4, 3),
  edge(3, 4, 6),
  edge(3, 5, 3),
  edge(4, 5, 3),
  edge(4, 6, 4),
  edge(5, 7, 1),
  edge(5, 8, 4),
  edge(6, 10, 4),
  edge(7, 9, 5),
  edge(8, 9, 2),
  edge(9, 10, 2),
]

export const EXAM_QUESTIONS: ExamQuestion[] = [
  {
    id: 'e01',
    kind: 'single',
    topic: '遍历',
    unit: 1,
    source: '补充习题 8.3.1 · 第 14 题',
    prompt: '一个有向图 G 的邻接表存储如图 8.16 所示，现按深度优先搜索遍历，从顶点 0 出发，所得到的顶点序列是？',
    options: ['0,1,2,3,4', '0,1,2,4,3', '0,1,3,4,2', '0,1,4,2,3'],
    answer: 1,
    points: 10,
    figure: 'list',
    figureSpec: adjacencyList,
    explanation: [
      '0 的链表为 1→2→3，先访问 1。',
      '1 的链表为 2→4，访问 2，再沿 2 的链表访问 4。',
      '4 的链表为 3，访问 3；回到 0 时其余邻接点都已访问。',
      '深度优先序列为 0,1,2,4,3。',
    ],
  },
  {
    id: 'e02',
    kind: 'single',
    topic: 'MST',
    unit: 2,
    source: '补充习题 8.3.1 · 第 26 题',
    prompt: '对某个带权连通图构造最小生成树，以下说法中正确的是？Ⅰ．所有最小生成树的总代价唯一　Ⅱ．权值最小的边一定出现在所有最小生成树中　Ⅲ．Prim 从不同顶点开始得到的最小生成树一定相同　Ⅳ．Prim 和 Kruskal 得到的最小生成树总不相同',
    options: ['仅Ⅰ', '仅Ⅱ', '仅Ⅰ、Ⅲ', '仅Ⅱ、Ⅳ'],
    answer: 0,
    points: 10,
    figure: 'kruskal',
    explanation: [
      '所有最小生成树的权值之和相同，Ⅰ正确。',
      '最小权边若与已选边成环，可能被舍弃，Ⅱ错误。',
      '起点不同可能得到不同的最小生成树，Ⅲ错误。',
      '两种算法可能得到同一棵树，Ⅳ错误。',
    ],
  },
  {
    id: 'e03',
    kind: 'single',
    topic: '最短路径',
    unit: 3,
    source: '补充习题 8.3.1 · 第 36 题',
    prompt: '对图 8.18 所示的有向带权图，采用 Dijkstra 算法求源点 a 到其他各顶点的最短路径。第一条目标是 b，第二条目标是 c，后续各最短路径的目标顶点依次是？',
    options: ['d,e,f', 'e,d,f', 'f,d,e', 'f,e,d'],
    answer: 2,
    points: 10,
    figure: 'dijkstra',
    figureSpec: graph18,
    explanation: [
      'dist(b)=min(20,15+4)=19，dist(c)=15。',
      '选 c 后，dist(f)=15+10=25。',
      '选 b 后，dist(e)=19+10=29；选 f 后，dist(d)=25+4=29。',
      '依次为 f,d,e。',
    ],
  },
  {
    id: 'e04',
    kind: 'single',
    topic: '拓扑',
    unit: 4,
    source: '补充习题 8.3.1 · 第 38 题',
    prompt: '若一个有向图中的顶点不能排成一个拓扑序列，则可断定该有向图？',
    options: ['是个有根有向图', '是个强连通图', '含有多个入度为 0 的顶点', '含有顶点数目大于 1 的强连通分量'],
    answer: 3,
    points: 10,
    figure: 'topo',
    explanation: [
      '拓扑排序无法输出全部顶点，说明剩余子图中没有入度为 0 的顶点。',
      '剩余部分必含回路，回路构成顶点数大于 1 的强连通分量。',
    ],
  },
  {
    id: 'e05',
    kind: 'single',
    topic: '关键路径',
    unit: 5,
    source: '补充习题 8.3.1 · 第 40 题',
    prompt: '对于 AOE 网的关键路径，以下叙述中正确的是？',
    options: [
      '任何一个关键活动提前完成，则整个工程也会提前完成',
      '完成工程的最短时间是从源点到汇点的最短路径长度',
      '一个 AOE 网的关键路径是唯一的',
      '任何一个活动持续时间的改变可能会影响关键路径的改变',
    ],
    answer: 3,
    points: 10,
    figure: 'aoe',
    explanation: [
      '存在多条关键路径时，只缩短其中一条不能缩短总工期，A 错。',
      '工程最短时间对应最长路径，B 错。',
      '关键路径可能不唯一，C 错。',
      '活动时间变化可能让关键路径转移，D 对。',
    ],
  },
  {
    id: 'e06',
    kind: 'single',
    topic: '最短路径',
    unit: 3,
    source: '补充习题 8.3.1 · 第 35 题',
    prompt: '用 Floyd 算法求任意两点最短路径，已考虑顶点 0～2，现考虑顶点 3，以下叙述正确的是？',
    options: [
      '只可能修改从顶点 0～2 到顶点 3 的最短路径',
      '只可能修改从顶点 3 到顶点 0～2 的最短路径',
      '只可能修改从顶点 0～2 到顶点 4 的最短路径',
      '所有两个顶点之间的路径都可能被修改',
    ],
    answer: 3,
    points: 10,
    figure: 'floyd',
    explanation: [
      'Floyd 第 k 轮把顶点 k 作为中间点。',
      '任意 i→j 的路径都可以尝试改走 i→3→j。',
      '所以所有顶点对都可能被更新。',
    ],
  },
  {
    id: 'e07',
    kind: 'order',
    topic: 'MST',
    unit: 2,
    source: '补充习题 8.3.4 · 第 8 题（Prim）',
    prompt: '对图 8.29，采用 Prim 算法从顶点 0 开始构造最小生成树，按选择顺序依次点击 5 条边。',
    points: 10,
    figure: 'prim',
    layout: mstLayout,
    vertices: [0, 1, 2, 3, 4, 5],
    edges: mstEdges,
    showWeights: true,
    pick: 'edge',
    answer: ['0-1', '1-3', '1-2', '2-4', '2-5'],
    explanation: [
      '从 0 出发，唯一候选 0-1=9，选 0-1。',
      'U={0,1}，候选 1-3=5、1-2=7，选 1-3=5。',
      'U={0,1,3}，选 1-2=7。',
      'U 加入 2 后，候选 2-4=6、2-5=7，选 2-4=6，再选 2-5=7。',
      '总代价 9+5+7+6+7=34。',
    ],
  },
  {
    id: 'e08',
    kind: 'order',
    topic: 'MST',
    unit: 2,
    source: '补充习题 8.3.4 · 第 8 题（Kruskal）',
    prompt: '对图 8.29，采用 Kruskal 算法构造最小生成树，按加入顺序依次点击 5 条边。',
    points: 10,
    figure: 'kruskal',
    layout: mstLayout,
    vertices: [0, 1, 2, 3, 4, 5],
    edges: mstEdges,
    showWeights: true,
    pick: 'edge',
    answer: ['1-3', '2-4', '1-2', '2-5', '0-1'],
    explanation: [
      '按权值排序：5(1-3)、6(2-4)、7(1-2)、7(2-5)、8(4-5)、9(0-1)、11(3-4)。',
      '依次加入 1-3、2-4、1-2、2-5。',
      '4-5=8 会与 2-4、2-5 成环，跳过。',
      '加入 0-1=9；3-4=11 成环，跳过。',
      '总代价 5+6+7+7+9=34。',
    ],
  },
  {
    id: 'e09',
    kind: 'table',
    topic: '最短路径',
    unit: 3,
    source: '补充习题 8.3.4 · 第 9 题',
    prompt: '对图 8.32，用 Dijkstra 算法求顶点 1 到其余顶点的最短路径，填写每轮确定顶点后的 dist 值（不可达填 ∞）。',
    points: 10,
    figure: 'dijkstra',
    layout: dijkstraLayout,
    vertices: [1, 2, 3, 4, 5, 6],
    edges: dijkstraEdges,
    directed: true,
    rows: ['S={1}', 'S={1,3}', 'S={1,2,3}', 'S={1,2,3,6}', 'S={1,2,3,5,6}', 'S={1,2,3,4,5,6}'],
    cols: ['v2', 'v3', 'v4', 'v5', 'v6'],
    answers: [
      ['20', '15', '∞', '∞', '∞'],
      ['19', '15', '∞', '∞', '25'],
      ['19', '15', '∞', '29', '25'],
      ['19', '15', '29', '29', '25'],
      ['19', '15', '29', '29', '25'],
      ['19', '15', '29', '29', '25'],
    ],
    explanation: [
      '初始 dist：v2=20，v3=15，其余 ∞。',
      '选 v3：v2=15+4=19，v6=15+10=25。',
      '选 v2：v5=19+10=29。',
      '选 v6：v4=25+4=29。',
      '最终：v2=19，v3=15，v4=29，v5=29，v6=25。',
    ],
  },
  {
    id: 'e14',
    kind: 'fill',
    topic: '存储',
    unit: 0,
    source: '教材 8.2 · 邻接矩阵',
    prompt: '含 6 个顶点、9 条边的无向图，其邻接矩阵中非零元素共有 ____ 个。',
    points: 10,
    figure: 'matrix',
    blanks: [{ label: '非零元素', answer: '18' }],
    explanation: [
      '无向图的每条边 (i,j) 在矩阵中对应 a[i][j]=1 与 a[j][i]=1 两个位置。',
      '所以非零元素个数是边数的两倍：2×9=18。',
    ],
  },
  {
    id: 'e11',
    kind: 'single',
    topic: '存储',
    unit: 0,
    source: '教材第 8 章 · 判断题',
    prompt: '无向图的邻接矩阵一定是对称矩阵。',
    options: ['对', '错'],
    answer: 0,
    points: 10,
    figure: 'matrix',
    explanation: [
      '无向边 (i,j) 与 (j,i) 是同一条边。',
      '所以 a[i][j]=a[j][i]，矩阵沿主对角线对称。',
    ],
  },
  {
    id: 'e12',
    kind: 'single',
    topic: '关键路径',
    unit: 5,
    source: '教材第 8 章 · 判断题',
    prompt: 'AOE 网中，关键路径上所有活动的时间余量都为 0。',
    options: ['对', '错'],
    answer: 0,
    points: 10,
    figure: 'aoe',
    explanation: [
      '关键活动满足 e(a)=l(a)，时间余量 d=l−e=0。',
      '关键路径由关键活动组成，所以路上活动余量全为 0。',
    ],
  },
  {
    id: 'e13',
    kind: 'single',
    topic: '存储',
    unit: 0,
    source: '教材 8.2.2 · 邻接表接口',
    prompt: '邻接表存储的有向图中，把边 <i,j> 插入顶点 i 的表头，正确的语句组是？',
    options: [
      'p->adjvex=j; p->nextarc=adjlist[i].firstarc; adjlist[i].firstarc=p;',
      'adjlist[i].firstarc=p; p->nextarc=adjlist[j].firstarc; p->adjvex=j;',
      'p->adjvex=i; p->nextarc=adjlist[j].firstarc; adjlist[j].firstarc=p;',
      'adjlist[j].firstarc=p; p->nextarc=adjlist[i].firstarc; p->adjvex=i;',
    ],
    answer: 0,
    points: 10,
    figure: 'list',
    explanation: [
      '边 <i,j> 应挂在顶点 i 的出边链上，邻接点写 j。',
      '先让新结点指向原表头，再让表头指向新结点。',
      '顺序反过来会丢掉原链表。',
    ],
  },
  {
    id: 'e10',
    kind: 'critical',
    topic: '关键路径',
    unit: 5,
    source: '补充习题 8.3.4 · 第 16 题',
    prompt: '对图 8.39 所示的 AOE 网，点击全部关键活动，并填写工期与活动 2→4 的时间余量。',
    points: 10,
    figure: 'aoe',
    layout: aoeLayout,
    vertices: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    edges: aoeEdges,
    edgeLabels: {},
    criticalEdges: ['1-3', '3-4', '4-5', '5-7', '5-8', '7-9', '8-9', '9-10'],
    blanks: [
      { label: '工期（天）', answer: '23' },
      { label: '2→4 时间余量', answer: '4' },
    ],
    explanation: [
      've(2)=5，ve(3)=6，ve(4)=12，ve(5)=15，ve(6)=16，ve(7)=16，ve(8)=19，ve(9)=21，ve(10)=23。',
      '两条关键路径：1→3→4→5→7→9→10 与 1→3→4→5→8→9→10。',
      '关键活动为 a2、a4、a6、a8、a9、a10、a11、a13。',
      'a3 的 e=5、l=vl(4)−3=9，d=l−e=4；工期 23 天。',
    ],
  },
]
