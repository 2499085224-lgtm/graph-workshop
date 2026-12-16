import type { BoardEdge } from '../components/GraphBoard'
import type { Pt } from './graph'

export type GraphFigure = {
  kind: 'graph'
  vertices: number[]
  edges: BoardEdge[]
  directed?: boolean
  layout: Record<number, Pt>
  labels?: Record<number, string>
  showWeights?: boolean
  edgeLabels?: Record<string, string>
}

export type MatrixFigure = {
  kind: 'matrix'
  rowLabels: string[]
  colLabels: string[]
  cells: string[][]
  caption?: string
  highlight?: [number, number][]
}

export type ListFigure = {
  kind: 'list'
  rows: { vertex: string; items: string[] }[]
  caption?: string
}

export type FigureSpec = GraphFigure | MatrixFigure | ListFigure
