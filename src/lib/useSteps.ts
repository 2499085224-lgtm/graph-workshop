import { useEffect, useState } from 'react'

export function useSteps(total: number, interval = 1100) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    if (index >= total - 1) {
      setPlaying(false)
      return
    }
    const timer = window.setTimeout(() => setIndex((current) => Math.min(total - 1, current + 1)), interval)
    return () => window.clearTimeout(timer)
  }, [playing, index, total, interval])

  const reset = () => {
    setPlaying(false)
    setIndex(0)
  }

  return {
    index,
    setIndex,
    playing,
    setPlaying,
    next: () => {
      setPlaying(false)
      setIndex((current) => Math.min(total - 1, current + 1))
    },
    prev: () => {
      setPlaying(false)
      setIndex((current) => Math.max(0, current - 1))
    },
    reset,
    togglePlay: () => {
      if (index >= total - 1) setIndex(0)
      setPlaying((value) => !value)
    },
  }
}
