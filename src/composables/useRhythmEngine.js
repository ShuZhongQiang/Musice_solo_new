import { ref, computed } from 'vue'
import { getVoicing, CHORD_LIBRARY } from './useAudio.js'
import { fretToNote } from '../utils/noteUtils.js'

function stringNumberToVoicingIndex(stringNumber) {
  return 6 - stringNumber
}

export const DEFAULT_PATTERNS = [
  {
    id: 1,
    name: '分解',
    beatsPerLoop: 4,
    steps: [
      { time: 0, strings: [5], velocity: 0.9, duration: 0.4, isMute: false, direction: 'pluck' },
      { time: 0.5, strings: [3], velocity: 0.75, duration: 0.4, isMute: false, direction: 'pluck' },
      { time: 1.0, strings: [2], velocity: 0.8, duration: 0.4, isMute: false, direction: 'pluck' },
      { time: 1.5, strings: [3], velocity: 0.75, duration: 0.4, isMute: false, direction: 'pluck' },
      { time: 2.0, strings: [1], velocity: 0.9, duration: 0.4, isMute: false, direction: 'pluck' },
      { time: 2.5, strings: [3], velocity: 0.75, duration: 0.4, isMute: false, direction: 'pluck' },
      { time: 3.0, strings: [2], velocity: 0.8, duration: 0.4, isMute: false, direction: 'pluck' },
      { time: 3.5, strings: [3], velocity: 0.75, duration: 0.4, isMute: false, direction: 'pluck' }
    ]
  },
  {
    id: 2,
    name: '扫弦',
    beatsPerLoop: 1,
    steps: [
      { time: 0, strings: [1, 2, 3, 4, 5, 6], velocity: 0.9, duration: 0.8, isMute: false, direction: 'down' },
    ]
  },
  {
    id: 3,
    name: '切音',
    beatsPerLoop: 4,
    steps: [
      { time: 0, strings: [1, 2, 3, 4, 5, 6], velocity: 0.85, duration: 0.15, isMute: true, direction: 'down' },
      { time: 0.5, strings: [1, 2, 3, 4, 5, 6], velocity: 0.7, duration: 0.15, isMute: true, direction: 'up' },
      { time: 1, strings: [1, 2, 3, 4, 5, 6], velocity: 0.85, duration: 0.15, isMute: true, direction: 'down' },
      { time: 1.5, strings: [1, 2, 3, 4, 5, 6], velocity: 0.7, duration: 0.15, isMute: true, direction: 'up' },
      { time: 2, strings: [1, 2, 3, 4, 5, 6], velocity: 0.9, duration: 0.6, isMute: false, direction: 'down' },
      { time: 2.5, strings: [1, 2, 3, 4, 5, 6], velocity: 0.7, duration: 0.15, isMute: true, direction: 'up' },
      { time: 3, strings: [1, 2, 3, 4, 5, 6], velocity: 0.85, duration: 0.15, isMute: true, direction: 'down' },
      { time: 3.5, strings: [1, 2, 3, 4, 5, 6], velocity: 0.7, duration: 0.15, isMute: true, direction: 'up' }
    ]
  }
]

const customPatterns = ref([])

export const RHYTHM_PATTERNS = computed(() => {
  const map = {}
  DEFAULT_PATTERNS.forEach(p => { map[p.id] = p })
  customPatterns.value.forEach(p => { map[p.id] = p })
  return Object.values(map)
})

function buildPatternMap() {
  const map = {}
  DEFAULT_PATTERNS.forEach(p => { map[p.id] = p })
  customPatterns.value.forEach(p => { map[p.id] = p })
  return map
}

export function getPatternById(id) {
  const map = buildPatternMap()
  return map[id] || DEFAULT_PATTERNS[0]
}

export function addPattern(pattern) {
  const existingIndex = customPatterns.value.findIndex(p => p.id === pattern.id)
  if (existingIndex >= 0) {
    customPatterns.value[existingIndex] = pattern
  } else {
    customPatterns.value.push(pattern)
  }
}

export function removePattern(id) {
  if (id <= 3) return
  const index = customPatterns.value.findIndex(p => p.id === id)
  if (index >= 0) {
    customPatterns.value.splice(index, 1)
  }
}

export function isDefaultPattern(id) {
  return id <= 3
}

function findChordData(name, customVoicings = {}) {
  if (customVoicings[name]) {
    return { notes: customVoicings[name].notes, voicing: customVoicings[name].voicing }
  }
  const chord = CHORD_LIBRARY.find(c => c.name === name)
  return chord ? { notes: chord.notes, voicing: chord.voicing } : null
}

function getNotesForStep(step, chordData) {
  const notes = []

  if (chordData.voicing && chordData.voicing.frets) {
    const frets = chordData.voicing.frets
    step.strings.forEach((stringNumber, index) => {
      const voicingIndex = stringNumberToVoicingIndex(stringNumber)
      const fret = frets[voicingIndex]
      if (fret >= 0) {
        notes.push({
          note: fretToNote(voicingIndex, fret),
          order: step.direction === 'up' ? index : step.strings.length - 1 - index
        })
      }
    })
  } else if (chordData.notes && chordData.notes.length > 0) {
    // 无 voicing 时回退：每个 step 演奏整个和弦
    chordData.notes.forEach((note, index) => {
      notes.push({
        note,
        order: step.direction === 'up' ? index : chordData.notes.length - 1 - index
      })
    })
  }

  if (step.direction === 'up') {
    notes.sort((a, b) => a.order - b.order)
  } else if (step.direction === 'down') {
    notes.sort((a, b) => b.order - a.order)
  }

  return notes.map(n => n.note)
}

export function useRhythmEngine(audioContext, instrumentRef, options = {}) {
  const isLooping = ref(false)
  const currentChordName = ref(null)
  const currentPatternId = ref(DEFAULT_PATTERNS[0].id)
  const currentBpm = ref(80)

  let nextLoopStart = 0
  let schedulerId = null
  let pendingChordName = null
  let pendingPatternId = null
  let pendingBpm = null

  const customVoicings = options.customVoicings || {}
  const onBeat = options.onBeat || null

  // 单次拨弦产生的活跃 player，再次拨弦时会被打断
  let activeSinglePlayers = []

  function stopActiveSinglePlayers() {
    const now = audioContext.currentTime
    activeSinglePlayers.forEach(player => {
      if (player && typeof player.stop === 'function') {
        try {
          player.stop(now)
        } catch (e) {
          // player 可能已经自然结束
        }
      }
    })
    activeSinglePlayers = []
  }

  function ensureContext() {
    if (audioContext.state === 'suspended') {
      audioContext.resume()
    }
  }

  function scheduleStep(step, chordData, startTime, secondsPerBeat, collectPlayers = false) {
    const instrument = instrumentRef.value
    if (!instrument) return

    const stepTime = startTime + step.time * secondsPerBeat
    const notes = getNotesForStep(step, chordData)
    if (notes.length === 0) return

    const strumDelay = step.direction === 'pluck' ? 0 : 0.01
    const duration = step.isMute
      ? Math.min(step.duration * secondsPerBeat, 0.1)
      : step.duration * secondsPerBeat
    const gain = step.isMute ? step.velocity * 0.7 : step.velocity

    notes.forEach((note, index) => {
      const when = stepTime + index * strumDelay
      const player = instrument.play(note, when, { duration, gain })
      if (collectPlayers && player) {
        activeSinglePlayers.push(player)
      }
    })
  }

  function scheduleOneLoop(chordName, patternId, bpm, startTime, collectPlayers = false) {
    const pattern = getPatternById(patternId)
    const chordData = findChordData(chordName, customVoicings)
    if (!chordData) {
      console.warn('节奏型引擎：未知和弦', chordName)
      return
    }

    const secondsPerBeat = 60 / bpm

    pattern.steps.forEach(step => {
      scheduleStep(step, chordData, startTime, secondsPerBeat, collectPlayers)
    })

    if (onBeat && typeof onBeat === 'function') {
      try {
        onBeat({ chordName, patternId, bpm, startTime })
      } catch (e) {
        console.error('onBeat callback error:', e)
      }
    }
  }

  function applyPendingChanges() {
    if (pendingChordName !== null) {
      currentChordName.value = pendingChordName
      pendingChordName = null
    }
    if (pendingPatternId !== null) {
      currentPatternId.value = pendingPatternId
      pendingPatternId = null
    }
    if (pendingBpm !== null) {
      currentBpm.value = pendingBpm
      pendingBpm = null
    }
  }

  function schedulerTick() {
    if (!isLooping.value) return

    const now = audioContext.currentTime
    const pattern = getPatternById(currentPatternId.value)
    const secondsPerBeat = 60 / currentBpm.value
    const loopDuration = pattern.beatsPerLoop * secondsPerBeat

    // 提前调度未来最多 0.2s + 1 个小节
    while (nextLoopStart < now + 0.2 + loopDuration) {
      applyPendingChanges()
      scheduleOneLoop(
        currentChordName.value,
        currentPatternId.value,
        currentBpm.value,
        nextLoopStart,
        false
      )
      nextLoopStart += loopDuration
    }

    schedulerId = requestAnimationFrame(schedulerTick)
  }

  function playPattern(chordName, patternId, bpm) {
    ensureContext()
    const instrument = instrumentRef.value
    if (!instrument) {
      console.warn('节奏型引擎：乐器未加载')
      return
    }

    // 再次拨弦时打断上次单次播放
    stopActiveSinglePlayers()

    scheduleOneLoop(chordName, patternId, bpm, audioContext.currentTime, true)
  }

  function startLoop(chordName, patternId, bpm) {
    stopLoop()
    stopActiveSinglePlayers()
    ensureContext()

    currentChordName.value = chordName
    currentPatternId.value = patternId
    currentBpm.value = bpm
    pendingChordName = null
    pendingPatternId = null
    pendingBpm = null

    nextLoopStart = audioContext.currentTime + 0.05
    isLooping.value = true

    schedulerTick()

    return { stop: stopLoop }
  }

  function stopLoop() {
    isLooping.value = false
    if (schedulerId !== null) {
      cancelAnimationFrame(schedulerId)
      schedulerId = null
    }
  }

  function setChord(name) {
    if (isLooping.value) {
      pendingChordName = name
    } else {
      currentChordName.value = name
    }
  }

  function setPattern(id) {
    if (isLooping.value) {
      pendingPatternId = id
    } else {
      currentPatternId.value = id
    }
  }

  function setBpm(bpm) {
    if (isLooping.value) {
      pendingBpm = bpm
    } else {
      currentBpm.value = bpm
    }
  }

  function registerVoicing(name, voicing) {
    if (name && voicing) {
      customVoicings[name] = { ...customVoicings[name], voicing }
    }
  }

  function registerNotes(name, notes) {
    if (name && notes) {
      customVoicings[name] = { ...customVoicings[name], notes }
    }
  }

  return {
    isLooping,
    currentChordName,
    currentPatternId,
    currentBpm,
    RHYTHM_PATTERNS,
    playPattern,
    startLoop,
    stopLoop,
    setChord,
    setPattern,
    setBpm,
    registerVoicing,
    registerNotes
  }
}
