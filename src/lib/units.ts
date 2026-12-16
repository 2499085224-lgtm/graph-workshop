export type Unit = { id: number; title: string }

export const UNITS: Unit[] = [
  { id: 1, title: '图与存储' },
  { id: 2, title: '遍历 DFS / BFS' },
  { id: 3, title: '最小生成树' },
  { id: 4, title: '最短路径' },
  { id: 5, title: '拓扑排序' },
  { id: 6, title: '关键路径' },
]

export const TOTAL_UNITS = UNITS.length

export type Tab = 'learn' | 'practice' | 'exam'
