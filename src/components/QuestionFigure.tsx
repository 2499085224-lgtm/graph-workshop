import GraphBoard from './GraphBoard'
import type { FigureSpec } from '../lib/figure'

const cellTone = (value: string) => {
  if (value === '∞' || value === 'INF') return 'bg-[#F3F3F3] text-[#8A8A8A]'
  if (value === '0') return 'bg-canvas text-[#8A8A8A]'
  return 'bg-grass-soft text-grass-dark'
}

export default function QuestionFigure({ spec }: { spec: FigureSpec }) {
  if (spec.kind === 'graph') {
    return (
      <div className="mx-auto mt-4 w-full rounded-2xl border-2 border-line bg-white p-2">
        <GraphBoard
          layout={spec.layout}
          vertices={spec.vertices}
          edges={spec.edges}
          directed={spec.directed}
          labels={spec.labels}
          showWeights={spec.showWeights}
          edgeLabels={spec.edgeLabels}
          animateIn={false}
          ariaLabel="题目配图"
        />
      </div>
    )
  }

  if (spec.kind === 'matrix') {
    const hot = new Set((spec.highlight ?? []).map(([row, col]) => `${row}-${col}`))
    return (
      <div className="mt-4 w-full overflow-x-auto rounded-2xl border-2 border-line bg-white p-3">
        <table className="mx-auto border-separate border-spacing-1">
          <thead>
            <tr>
              <th className="h-9 w-9" />
              {spec.colLabels.map((label) => (
                <th key={label} className="h-9 min-w-9 text-lg font-black text-[#5C5C5C]">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {spec.cells.map((row, rowIndex) => (
              <tr key={spec.rowLabels[rowIndex]}>
                <th className="h-9 min-w-9 text-lg font-black text-[#5C5C5C]">{spec.rowLabels[rowIndex]}</th>
                {row.map((value, colIndex) => (
                  <td key={`${rowIndex}-${colIndex}`}>
                    <div
                      className={`grid h-9 w-9 place-items-center rounded-lg border-2 text-lg font-black ${
                        hot.has(`${rowIndex}-${colIndex}`)
                          ? 'border-sky bg-sky-soft text-sky-dark'
                          : `border-line ${cellTone(value)}`
                      }`}
                    >
                      {value}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {spec.caption && <div className="mt-2 text-center text-base font-bold text-[#5C5C5C]">{spec.caption}</div>}
      </div>
    )
  }

  return (
    <div className="mt-4 flex w-full flex-col gap-2">
      {spec.rows.map((row) => (
        <div key={row.vertex} className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-line bg-white p-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-sky-soft text-lg font-black text-sky-dark">{row.vertex}</span>
          <span className="text-xl font-black text-[#A3A3A3]">→</span>
          {row.items.length === 0 && <span className="text-lg font-black text-[#A3A3A3]">∧</span>}
          {row.items.map((item, index) => (
            <span key={`${row.vertex}-${index}`} className="flex items-center gap-2">
              {index > 0 && <span className="text-xl font-black text-[#A3A3A3]">→</span>}
              <span className="rounded-lg border-2 border-grass bg-grass-soft px-2.5 py-1 text-lg font-black text-grass-dark">{item}</span>
            </span>
          ))}
        </div>
      ))}
      {spec.caption && <div className="mt-1 text-center text-base font-bold text-[#5C5C5C]">{spec.caption}</div>}
    </div>
  )
}
