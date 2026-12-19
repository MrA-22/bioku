/**
 * Lightweight zero-dependency procedural Web Audio sci-fi feedback synthesizer.
 * Only activates after explicit user toggle; never auto-plays.
 */
export function createSynthAudio() {
  let ctx = null
  let enabled = false

  const ensureContext = () => {
    if (ctx) return ctx
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    ctx = new AudioCtx()
    return ctx
  }

  const playTone = (freqStart, freqEnd, duration, type = "sine", gainPeak = 0.08, delay = 0) => {
    if (!enabled) return
    const ac = ensureContext()
    if (!ac) return
    if (ac.state === "suspended") ac.resume().catch(() => undefined)

    const now = ac.currentTime + delay
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freqStart, now)
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration)
    }
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.02, duration * 0.25))
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    osc.connect(gain)
    gain.connect(ac.destination)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  }

  return {
    setEnabled(next) {
      enabled = Boolean(next)
      if (enabled) {
        ensureContext()?.resume?.().catch(() => undefined)
        playTone(520, 780, 0.14, "triangle", 0.05)
      }
    },
    playPoke() {
      playTone(340, 620, 0.16, "triangle", 0.06)
      playTone(680, 980, 0.14, "sine", 0.04, 0.04)
    },
    playSkill() {
      playTone(560, 840, 0.12, "sine", 0.05)
    },
    playMode() {
      playTone(260, 420, 0.14, "sine", 0.045)
    },
    playOverdrive() {
      // Deep futuristic bass surge + shimmering harmonic chord sweep
      playTone(75, 220, 0.85, "sawtooth", 0.05)
      playTone(220, 660, 0.9, "triangle", 0.045, 0.05)
      playTone(330, 880, 0.95, "sine", 0.035, 0.1)
      playTone(495, 1320, 1.0, "sine", 0.025, 0.16)
    },
    dispose() {
      enabled = false
      if (ctx) {
        ctx.close().catch(() => undefined)
        ctx = null
      }
    },
  }
}
