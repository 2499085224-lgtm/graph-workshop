import type { ReactNode } from 'react'

type Props = {
  left: ReactNode
  right: ReactNode
  wide?: boolean
}

export default function Split({ left, right, wide = false }: Props) {
  return (
    <div
      className={`grid min-w-0 grid-cols-[minmax(0,1fr)] items-start gap-5 lg:gap-10 ${
        wide ? 'lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]' : 'lg:grid-cols-2'
      }`}
    >
      <div className="order-2 flex min-w-0 flex-col gap-4 lg:order-1 lg:gap-5">{left}</div>
      <div className="order-1 flex min-w-0 flex-col gap-3 lg:order-2 lg:gap-4">{right}</div>
    </div>
  )
}
