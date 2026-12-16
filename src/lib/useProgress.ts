import { useCallback, useEffect, useState } from 'react'

export type GameKey = 'road' | 'schedule'

export type ExamRecord = { at: string; score: number; total: number; seconds: number }

export type Progress = {
  completed: number[]
  streakDays: number
  lastActive: string | null
  combo: number
  bestCombo: number
  wrong: string[]
  stars: Record<GameKey, number>
  exams: ExamRecord[]
  muted: boolean
  preview: boolean
}

const KEY = 'graph-workshop.progress.v2'
const LEGACY = 'graph-workshop.progress.v1'

const dayString = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

const today = () => dayString(new Date())

const yesterday = () => {
  const date = new Date()
  date.setDate(date.getDate() - 1)
  return dayString(date)
}

const EMPTY: Progress = {
  completed: [],
  streakDays: 0,
  lastActive: null,
  combo: 0,
  bestCombo: 0,
  wrong: [],
  stars: { road: 0, schedule: 0 },
  exams: [],
  muted: false,
  preview: false,
}

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Progress>
      const stored = typeof parsed.streakDays === 'number' ? parsed.streakDays : 0
      const lastActive = typeof parsed.lastActive === 'string' ? parsed.lastActive : null
      const streakDays = lastActive === today() || lastActive === yesterday() ? stored : 0
      return {
        ...EMPTY,
        ...parsed,
        streakDays,
        completed: Array.isArray(parsed.completed) ? parsed.completed.filter((v): v is number => typeof v === 'number') : [],
        wrong: Array.isArray(parsed.wrong) ? parsed.wrong.filter((v): v is string => typeof v === 'string') : [],
        exams: Array.isArray(parsed.exams) ? parsed.exams.slice(-8) : [],
        stars: {
          road: typeof parsed.stars?.road === 'number' ? parsed.stars.road : 0,
          schedule: typeof parsed.stars?.schedule === 'number' ? parsed.stars.schedule : 0,
        },
      }
    }
    const legacy = localStorage.getItem(LEGACY)
    if (legacy) {
      const parsed = JSON.parse(legacy) as { completed?: number[]; streak?: number; lastActive?: string | null }
      const lastActive = typeof parsed.lastActive === 'string' ? parsed.lastActive : null
      const streakDays =
        lastActive === today() || lastActive === yesterday()
          ? typeof parsed.streak === 'number'
            ? parsed.streak
            : 0
          : 0
      return {
        ...EMPTY,
        completed: Array.isArray(parsed.completed) ? parsed.completed : [],
        streakDays,
        lastActive,
      }
    }
    return EMPTY
  } catch {
    return EMPTY
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(progress))
    } catch {
      /* storage unavailable: keep state in memory */
    }
  }, [progress])

  const completeUnit = useCallback((id: number) => {
    setProgress((prev) => {
      const completed = prev.completed.includes(id)
        ? prev.completed
        : [...prev.completed, id].sort((a, b) => a - b)
      const now = today()
      let streakDays = prev.streakDays
      if (prev.lastActive !== now) {
        streakDays = prev.lastActive === yesterday() ? prev.streakDays + 1 : 1
      }
      return { ...prev, completed, streakDays: Math.max(streakDays, 1), lastActive: now }
    })
  }, [])

  const answer = useCallback((correct: boolean) => {
    setProgress((prev) => {
      const combo = correct ? prev.combo + 1 : 0
      return { ...prev, combo, bestCombo: Math.max(prev.bestCombo, combo) }
    })
  }, [])

  const addWrong = useCallback((id: string) => {
    setProgress((prev) => (prev.wrong.includes(id) ? prev : { ...prev, wrong: [...prev.wrong, id] }))
  }, [])

  const resolveWrong = useCallback((id: string) => {
    setProgress((prev) => ({ ...prev, wrong: prev.wrong.filter((item) => item !== id) }))
  }, [])

  const clearWrong = useCallback(() => {
    setProgress((prev) => ({ ...prev, wrong: [] }))
  }, [])

  const recordStars = useCallback((game: GameKey, stars: number) => {
    setProgress((prev) => ({
      ...prev,
      stars: { ...prev.stars, [game]: Math.max(prev.stars[game], stars) },
    }))
  }, [])

  const addExam = useCallback((record: ExamRecord) => {
    setProgress((prev) => ({ ...prev, exams: [...prev.exams, record].slice(-8) }))
  }, [])

  const setMuted = useCallback((muted: boolean) => {
    setProgress((prev) => ({ ...prev, muted }))
  }, [])

  const setPreview = useCallback((preview: boolean) => {
    setProgress((prev) => ({ ...prev, preview }))
  }, [])

  return {
    progress,
    completeUnit,
    answer,
    addWrong,
    resolveWrong,
    clearWrong,
    recordStars,
    addExam,
    setMuted,
    setPreview,
  }
}
