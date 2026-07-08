// 标准吉他调弦，索引 0=6弦(E2)，5=1弦(E4)
const OPEN_STRINGS = ['E2', 'A2', 'D3', 'G3', 'B3', 'E4']

const NOTE_TO_SEMITONE = {
  C: 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11
}

const SEMITONE_TO_NOTE = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B'
]

export function noteToMidi(note) {
  if (typeof note !== 'string' || note.length < 2) {
    throw new Error(`Invalid note: ${note}`)
  }

  const match = note.match(/^([A-G])(#|b)?(-?\d+)$/)
  if (!match) {
    throw new Error(`Invalid note format: ${note}`)
  }

  const letter = match[1]
  const accidental = match[2] || ''
  const octave = parseInt(match[3], 10)
  const semitone = NOTE_TO_SEMITONE[letter + accidental]

  if (semitone === undefined) {
    throw new Error(`Unknown note: ${note}`)
  }

  return (octave + 1) * 12 + semitone
}

export function midiToNote(midi) {
  if (typeof midi !== 'number' || midi < 0 || midi > 127) {
    throw new Error(`Invalid midi value: ${midi}`)
  }

  const octave = Math.floor(midi / 12) - 1
  const semitone = midi % 12
  return SEMITONE_TO_NOTE[semitone] + octave
}

export function fretToNote(stringIndex, fret) {
  if (stringIndex < 0 || stringIndex >= OPEN_STRINGS.length) {
    throw new Error(`Invalid string index: ${stringIndex}`)
  }
  if (typeof fret !== 'number' || fret < 0) {
    throw new Error(`Invalid fret: ${fret}`)
  }

  const openNote = OPEN_STRINGS[stringIndex]
  const openMidi = noteToMidi(openNote)
  return midiToNote(openMidi + fret)
}

export function chordToStringNotes(chordName, chordLibrary) {
  const chord = chordLibrary.find(c => c.name === chordName)
  
  if (!chord || !chord.voicing) {
    return OPEN_STRINGS.slice()
  }

  const { frets } = chord.voicing
  
  return frets.map((fret, stringIndex) => {
    if (fret === -1) {
      return null
    }
    if (fret === 0) {
      return OPEN_STRINGS[stringIndex]
    }
    return fretToNote(stringIndex, fret)
  })
}

export { OPEN_STRINGS }
