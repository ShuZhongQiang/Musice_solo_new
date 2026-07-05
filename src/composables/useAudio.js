import { ref } from 'vue'
import Soundfont from 'soundfont-player'

const CHORD_MAP = {
  C: ['C3', 'E3', 'G3', 'C4', 'E4'],
  G: ['G2', 'B2', 'D3', 'G3', 'B3'],
  Am: ['A2', 'E3', 'A3', 'C4', 'E4'],
  F: ['F2', 'C3', 'F3', 'A3', 'C4'],
  D: ['D3', 'A3', 'D4', 'F#4'],
  Em: ['E2', 'B2', 'E3', 'G3', 'B3'],
  Em7: ['E2', 'G2', 'B2', 'E3', 'G3', 'B3', 'D4'],
  E: ['E2', 'B2', 'E3', 'G#3', 'B3'],
  A: ['A2', 'E3', 'A3', 'C#4', 'E4'],
  Dm: ['D3', 'A3', 'D4', 'F4'],
  G7: ['G2', 'B2', 'D3', 'F3', 'G3'],
  Cmaj7: ['C3', 'E3', 'G3', 'B3', 'C4'],
  Bm: ['B2', 'F#3', 'B3', 'D4', 'F#4'],
  'D/#F': ['F#2', 'D3', 'A3', 'D4', 'F#4']
}

export function useAudio() {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)()
  const isLoading = ref(false)
  const isReady = ref(false)
  const currentInstrument = ref(null)

  let loopId = null
  let loopChordName = null
  let loopBpm = 80

  const masterGain = audioContext.createGain()
  masterGain.gain.value = 2.0
  masterGain.connect(audioContext.destination)

  async function loadInstrument() {
    if (isLoading.value || isReady.value) return
    isLoading.value = true

    try {
      const instrument = await Soundfont.instrument(
        audioContext,
        'acoustic_guitar_steel',
        {
          soundfont: 'FluidR3_GM'
        }
      )
      instrument.connect(masterGain)
      currentInstrument.value = instrument
      isReady.value = true
    } catch (err) {
      console.error('加载吉他音色失败:', err)
    } finally {
      isLoading.value = false
    }
  }

  async function ensureContext() {
    if (audioContext.state === 'suspended') {
      await audioContext.resume()
    }
    if (!isReady.value && !isLoading.value) {
      await loadInstrument()
    }
  }

  async function playChord(chordName, duration = 1.5) {
    await ensureContext()
    const instrument = currentInstrument.value
    if (!instrument) return

    const notes = CHORD_MAP[chordName]
    if (!notes) {
      console.warn('未知和弦:', chordName)
      return
    }

    const now = audioContext.currentTime
    const strumDelay = 0.03

    notes.forEach((note, index) => {
      const delay = index * strumDelay
      const gain = 0.9 + (notes.length - index) * 0.05
      instrument.play(note, now + delay, { duration, gain: Math.min(gain, 1.2) })
    })
  }

  function startLoop(chordName, bpm = 80) {
    stopLoop()
    loopChordName = chordName
    loopBpm = bpm

    const intervalMs = (60 / bpm) * 1000

    const tick = async () => {
      await playChord(loopChordName, 1.0)
      loopId = setTimeout(tick, intervalMs)
    }

    tick()

    return {
      stop: stopLoop
    }
  }

  function stopLoop() {
    if (loopId) {
      clearTimeout(loopId)
      loopId = null
    }
    loopChordName = null
  }

  return {
    isLoading,
    isReady,
    currentInstrument,
    loadInstrument,
    playChord,
    startLoop,
    stopLoop
  }
}
