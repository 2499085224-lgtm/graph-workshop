type Kind = 'ding' | 'dong' | 'pop' | 'win' | 'heart'

let context: AudioContext | null = null
let muted = false

const KEY = 'graph-workshop.muted'

if (typeof window !== 'undefined') {
  muted = window.localStorage.getItem(KEY) === '1'
}

const ensure = () => {
  if (!context) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    context = new Ctor()
  }
  if (context.state === 'suspended') void context.resume()
  return context
}

const blip = (ctx: AudioContext, freq: number, start: number, length: number, type: OscillatorType, volume: number) => {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  osc.connect(gain).connect(ctx.destination)
  osc.start(start)
  osc.stop(start + length + 0.02)
}

export function play(kind: Kind) {
  if (muted) return
  try {
    const ctx = ensure()
    const t = ctx.currentTime
    if (kind === 'ding') {
      blip(ctx, 1180, t, 0.16, 'sine', 0.05)
      blip(ctx, 1560, t + 0.05, 0.14, 'sine', 0.03)
    } else if (kind === 'dong') {
      blip(ctx, 260, t, 0.2, 'triangle', 0.06)
      blip(ctx, 190, t + 0.07, 0.2, 'triangle', 0.04)
    } else if (kind === 'pop') {
      blip(ctx, 700, t, 0.09, 'sine', 0.035)
    } else if (kind === 'heart') {
      blip(ctx, 420, t, 0.14, 'square', 0.02)
    } else {
      ;[523, 659, 784, 1046].forEach((freq, index) => blip(ctx, freq, t + index * 0.09, 0.22, 'sine', 0.045))
    }
  } catch {
    /* audio unavailable */
  }
}

export const isMuted = () => muted

export function setMuted(next: boolean) {
  muted = next
  try {
    window.localStorage.setItem(KEY, next ? '1' : '0')
  } catch {
    /* storage unavailable */
  }
}
