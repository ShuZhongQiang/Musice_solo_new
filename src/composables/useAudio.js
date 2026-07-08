import { ref } from 'vue'
import Soundfont from 'soundfont-player'
import { useRhythmEngine, RHYTHM_PATTERNS, addPattern, removePattern, isDefaultPattern, DEFAULT_PATTERNS } from './useRhythmEngine.js'

const CHORD_TYPE = {
  MAJOR: 'major',
  MINOR: 'minor',
  SEVENTH: 'seventh',
  MAJOR_SEVENTH: 'major_seventh',
  MINOR_SEVENTH: 'minor_seventh',
  DIMINISHED: 'diminished',
  AUGMENTED: 'augmented',
  SUSPENDED: 'suspended'
}

/**
 * 内置和弦库。
 * - notes: 用于 soundfont 播放的音符列表。
 * - voicing: 用于六线谱图示的真实按法。
 *   数组顺序均为 6弦 -> 1弦（索引 0 = 六弦 E2，索引 5 = 一弦 E4）。
 *   frets: -1 闷音，0 空弦，>0 按品。
 *   fingers: 0 无/空/闷，1-4 手指编号。
 *   barre: { fret, startString, endString, finger }，startString/endString 同样按 6->1 索引。
 */
const CHORD_LIBRARY = [
  {
    name: 'C',
    displayName: 'C',
    type: CHORD_TYPE.MAJOR,
    typeLabel: '大三和弦',
    intervals: ['根音', '大三度', '纯五度'],
    notes: ['C3', 'E3', 'G3', 'C4', 'E4'],
    voicing: {
      baseFret: 1,
      frets: [-1, 3, 2, 0, 1, 0],
      fingers: [0, 3, 2, 0, 1, 0],
      barre: null
    },
    range: { min: 'C2', max: 'E5' },
    description: '明亮、稳定的和弦，常用于流行音乐的主和弦',
    color: '#10b981'
  },
  {
    name: 'G',
    displayName: 'G',
    type: CHORD_TYPE.MAJOR,
    typeLabel: '大三和弦',
    intervals: ['根音', '大三度', '纯五度'],
    notes: ['G2', 'B2', 'D3', 'G3', 'B3', 'G4'],
    voicing: {
      baseFret: 1,
      frets: [3, 2, 0, 0, 0, 3],
      fingers: [2, 1, 0, 0, 0, 3],
      barre: null
    },
    range: { min: 'G2', max: 'B4' },
    description: '开放、宽广的和弦，常用作属和弦',
    color: '#10b981'
  },
  {
    name: 'Am',
    displayName: 'Am',
    type: CHORD_TYPE.MINOR,
    typeLabel: '小三和弦',
    intervals: ['根音', '小三度', '纯五度'],
    notes: ['A2', 'E3', 'A3', 'C4', 'E4'],
    voicing: {
      baseFret: 1,
      frets: [-1, 0, 2, 2, 1, 0],
      fingers: [0, 0, 2, 3, 1, 0],
      barre: null
    },
    range: { min: 'A2', max: 'E5' },
    description: '忧伤、柔和的和弦，常用于表达情感',
    color: '#f59e0b'
  },
  {
    name: 'F',
    displayName: 'F',
    type: CHORD_TYPE.MAJOR,
    typeLabel: '大三和弦',
    intervals: ['根音', '大三度', '纯五度'],
    notes: ['F2', 'C3', 'F3', 'A3', 'C4', 'F4'],
    voicing: {
      baseFret: 1,
      frets: [1, 3, 3, 2, 1, 1],
      fingers: [1, 3, 4, 2, 1, 1],
      barre: { fret: 1, startString: 0, endString: 5, finger: 1 }
    },
    range: { min: 'F2', max: 'C5' },
    description: '温暖、柔和的和弦，常用作下属和弦',
    color: '#10b981'
  },
  {
    name: 'D',
    displayName: 'D',
    type: CHORD_TYPE.MAJOR,
    typeLabel: '大三和弦',
    intervals: ['根音', '大三度', '纯五度'],
    notes: ['D3', 'A3', 'D4', 'F#4'],
    voicing: {
      baseFret: 1,
      frets: [-1, -1, 0, 2, 3, 2],
      fingers: [0, 0, 0, 1, 3, 2],
      barre: null
    },
    range: { min: 'D2', max: 'A5' },
    description: '明亮、有力的和弦，常用于摇滚和流行音乐',
    color: '#10b981'
  },
  {
    name: 'Em',
    displayName: 'Em',
    type: CHORD_TYPE.MINOR,
    typeLabel: '小三和弦',
    intervals: ['根音', '小三度', '纯五度'],
    notes: ['E2', 'B2', 'E3', 'G3', 'B3', 'E4'],
    voicing: {
      baseFret: 1,
      frets: [0, 2, 2, 0, 0, 0],
      fingers: [0, 2, 3, 0, 0, 0],
      barre: null
    },
    range: { min: 'E2', max: 'B4' },
    description: '深沉、忧郁的和弦，常用作副和弦',
    color: '#f59e0b'
  },
  {
    name: 'Em7',
    displayName: 'Em7',
    type: CHORD_TYPE.MINOR_SEVENTH,
    typeLabel: '小七和弦',
    intervals: ['根音', '小三度', '纯五度', '小七度'],
    notes: ['E2', 'B2', 'E3', 'G3', 'D4', 'E4'],
    voicing: {
      baseFret: 1,
      frets: [0, 2, 2, 0, 3, 0],
      fingers: [0, 1, 2, 0, 3, 0],
      barre: null
    },
    range: { min: 'E2', max: 'D5' },
    description: '柔和、爵士感的和弦，常用于流行和爵士音乐',
    color: '#8b5cf6'
  },
  {
    name: 'E',
    displayName: 'E',
    type: CHORD_TYPE.MAJOR,
    typeLabel: '大三和弦',
    intervals: ['根音', '大三度', '纯五度'],
    notes: ['E2', 'B2', 'E3', 'G#3', 'B3', 'E4'],
    voicing: {
      baseFret: 1,
      frets: [0, 2, 2, 1, 0, 0],
      fingers: [0, 2, 3, 1, 0, 0],
      barre: null
    },
    range: { min: 'E2', max: 'B4' },
    description: '强烈、有力的和弦，常用于摇滚音乐',
    color: '#10b981'
  },
  {
    name: 'A',
    displayName: 'A',
    type: CHORD_TYPE.MAJOR,
    typeLabel: '大三和弦',
    intervals: ['根音', '大三度', '纯五度'],
    notes: ['A2', 'E3', 'A3', 'C#4', 'E4'],
    voicing: {
      baseFret: 1,
      frets: [-1, 0, 2, 2, 2, 0],
      fingers: [0, 0, 1, 2, 3, 0],
      barre: null
    },
    range: { min: 'A2', max: 'E5' },
    description: '明亮、开朗的和弦，常用于流行音乐',
    color: '#10b981'
  },
  {
    name: 'Dm',
    displayName: 'Dm',
    type: CHORD_TYPE.MINOR,
    typeLabel: '小三和弦',
    intervals: ['根音', '小三度', '纯五度'],
    notes: ['D3', 'A3', 'D4', 'F4'],
    voicing: {
      baseFret: 1,
      frets: [-1, -1, 0, 2, 3, 1],
      fingers: [0, 0, 0, 2, 3, 1],
      barre: null
    },
    range: { min: 'D2', max: 'A5' },
    description: '柔和、忧郁的和弦，常用于民谣和流行音乐',
    color: '#f59e0b'
  },
  {
    name: 'G7',
    displayName: 'G7',
    type: CHORD_TYPE.SEVENTH,
    typeLabel: '属七和弦',
    intervals: ['根音', '大三度', '纯五度', '小七度'],
    notes: ['G2', 'B2', 'D3', 'G3', 'B3', 'F4'],
    voicing: {
      baseFret: 1,
      frets: [3, 2, 0, 0, 0, 1],
      fingers: [3, 2, 0, 0, 0, 1],
      barre: null
    },
    range: { min: 'G2', max: 'D5' },
    description: '紧张、有张力的和弦，常用于解决到主和弦',
    color: '#ef4444'
  },
  {
    name: 'Cmaj7',
    displayName: 'Cmaj7',
    type: CHORD_TYPE.MAJOR_SEVENTH,
    typeLabel: '大七和弦',
    intervals: ['根音', '大三度', '纯五度', '大七度'],
    notes: ['C3', 'E3', 'G3', 'B3', 'E4'],
    voicing: {
      baseFret: 1,
      frets: [-1, 3, 2, 0, 0, 0],
      fingers: [0, 3, 2, 0, 0, 0],
      barre: null
    },
    range: { min: 'C2', max: 'B4' },
    description: '梦幻、柔和的和弦，常用于爵士和流行音乐',
    color: '#3b82f6'
  },
  {
    name: 'Bm',
    displayName: 'Bm',
    type: CHORD_TYPE.MINOR,
    typeLabel: '小三和弦',
    intervals: ['根音', '小三度', '纯五度'],
    notes: ['B2', 'F#3', 'B3', 'D4', 'F#4'],
    voicing: {
      baseFret: 2,
      frets: [-1, 2, 4, 4, 3, 2],
      fingers: [0, 1, 3, 4, 2, 1],
      barre: { fret: 2, startString: 1, endString: 5, finger: 1 }
    },
    range: { min: 'B2', max: 'F#5' },
    description: '忧伤、深沉的和弦，常用于摇滚和流行音乐',
    color: '#f59e0b'
  },
  {
    name: 'D/#F',
    displayName: 'D/F#',
    type: CHORD_TYPE.MAJOR,
    typeLabel: '大三和弦（转位）',
    intervals: ['根音', '大三度', '纯五度'],
    notes: ['F#2', 'D3', 'A3', 'D4', 'F#4'],
    voicing: {
      baseFret: 1,
      frets: [2, -1, 0, 2, 3, 2],
      fingers: [1, 0, 0, 2, 4, 3],
      barre: null
    },
    range: { min: 'F#2', max: 'A5' },
    description: 'D和弦的第一转位，常用于和弦进行中的低音连接',
    color: '#10b981'
  },
  {
    name: 'Cadd9',
    displayName: 'Cadd9',
    type: CHORD_TYPE.MAJOR,
    typeLabel: '加九和弦',
    intervals: ['根音', '大三度', '纯五度', '九度'],
    notes: ['C3', 'E3', 'G3', 'D4', 'E4'],
    voicing: {
      baseFret: 1,
      frets: [-1, 3, 2, 0, 3, 0],
      fingers: [0, 3, 2, 0, 4, 0],
      barre: null
    },
    range: { min: 'C2', max: 'D5' },
    description: '明亮、现代感的加九和弦，常用于流行音乐',
    color: '#10b981'
  },
  {
    name: 'Dadd9',
    displayName: 'Dadd9',
    type: CHORD_TYPE.MAJOR,
    typeLabel: '加九和弦',
    intervals: ['根音', '大三度', '纯五度', '九度'],
    notes: ['D3', 'A3', 'D4', 'E4', 'F#4'],
    voicing: {
      baseFret: 1,
      frets: [-1, -1, 0, 2, 0, 2],
      fingers: [0, 0, 0, 1, 0, 2],
      barre: null
    },
    range: { min: 'D2', max: 'A5' },
    description: '温暖、柔和的加九和弦',
    color: '#10b981'
  },
  {
    name: 'Fmaj7',
    displayName: 'Fmaj7',
    type: CHORD_TYPE.MAJOR_SEVENTH,
    typeLabel: '大七和弦',
    intervals: ['根音', '大三度', '纯五度', '大七度'],
    notes: ['F2', 'C3', 'F3', 'A3', 'E4'],
    voicing: {
      baseFret: 1,
      frets: [1, 3, 3, 2, 1, 0],
      fingers: [1, 3, 4, 2, 1, 0],
      barre: { fret: 1, startString: 0, endString: 4, finger: 1 }
    },
    range: { min: 'F2', max: 'C5' },
    description: '梦幻、爵士感的大七和弦',
    color: '#3b82f6'
  },
  {
    name: 'Gmaj7',
    displayName: 'Gmaj7',
    type: CHORD_TYPE.MAJOR_SEVENTH,
    typeLabel: '大七和弦',
    intervals: ['根音', '大三度', '纯五度', '大七度'],
    notes: ['G2', 'B2', 'D3', 'G3', 'F#4'],
    voicing: {
      baseFret: 1,
      frets: [3, 2, 0, 0, 0, 2],
      fingers: [3, 2, 0, 0, 0, 1],
      barre: null
    },
    range: { min: 'G2', max: 'B4' },
    description: '开放、梦幻的大七和弦',
    color: '#3b82f6'
  },
  {
    name: 'Am7',
    displayName: 'Am7',
    type: CHORD_TYPE.MINOR_SEVENTH,
    typeLabel: '小七和弦',
    intervals: ['根音', '小三度', '纯五度', '小七度'],
    notes: ['A2', 'E3', 'A3', 'C4', 'G4'],
    voicing: {
      baseFret: 1,
      frets: [-1, 0, 2, 0, 1, 0],
      fingers: [0, 0, 2, 0, 1, 0],
      barre: null
    },
    range: { min: 'A2', max: 'E5' },
    description: '柔和、爵士感的小七和弦',
    color: '#8b5cf6'
  },
  {
    name: 'B7',
    displayName: 'B7',
    type: CHORD_TYPE.SEVENTH,
    typeLabel: '属七和弦',
    intervals: ['根音', '大三度', '纯五度', '小七度'],
    notes: ['B2', 'F#3', 'B3', 'D4', 'A4'],
    voicing: {
      baseFret: 2,
      frets: [-1, 2, 1, 2, 0, 2],
      fingers: [0, 2, 1, 3, 0, 4],
      barre: null
    },
    range: { min: 'B2', max: 'F#5' },
    description: '紧张、有张力的属七和弦',
    color: '#ef4444'
  },
  {
    name: 'Fsus4',
    displayName: 'Fsus4',
    type: CHORD_TYPE.SUSPENDED,
    typeLabel: '挂四和弦',
    intervals: ['根音', '纯四度', '纯五度'],
    notes: ['F2', 'A3', 'C4', 'F4'],
    voicing: {
      baseFret: 1,
      frets: [1, 3, 3, 3, 1, 1],
      fingers: [1, 3, 4, 2, 1, 1],
      barre: { fret: 1, startString: 0, endString: 5, finger: 1 }
    },
    range: { min: 'F2', max: 'C5' },
    description: '悬挂、不稳定的挂四和弦',
    color: '#6366f1'
  },
  {
    name: 'Gsus4',
    displayName: 'Gsus4',
    type: CHORD_TYPE.SUSPENDED,
    typeLabel: '挂四和弦',
    intervals: ['根音', '纯四度', '纯五度'],
    notes: ['G2', 'C3', 'D3', 'G3', 'C4'],
    voicing: {
      baseFret: 1,
      frets: [3, 0, 0, 0, 1, 3],
      fingers: [3, 0, 0, 0, 1, 4],
      barre: null
    },
    range: { min: 'G2', max: 'B4' },
    description: '悬挂、不稳定的挂四和弦',
    color: '#6366f1'
  },
  {
    name: 'A7',
    displayName: 'A7',
    type: CHORD_TYPE.SEVENTH,
    typeLabel: '属七和弦',
    intervals: ['根音', '大三度', '纯五度', '小七度'],
    notes: ['A2', 'E3', 'A3', 'C#4', 'G4'],
    voicing: {
      baseFret: 1,
      frets: [-1, 0, 2, 0, 1, 0],
      fingers: [0, 0, 2, 0, 1, 0],
      barre: null
    },
    range: { min: 'A2', max: 'E5' },
    description: '紧张、有张力的属七和弦',
    color: '#ef4444'
  },
  {
    name: 'D7',
    displayName: 'D7',
    type: CHORD_TYPE.SEVENTH,
    typeLabel: '属七和弦',
    intervals: ['根音', '大三度', '纯五度', '小七度'],
    notes: ['D3', 'A3', 'D4', 'F#4', 'C5'],
    voicing: {
      baseFret: 1,
      frets: [-1, -1, 0, 2, 1, 2],
      fingers: [0, 0, 0, 2, 1, 3],
      barre: null
    },
    range: { min: 'D2', max: 'A5' },
    description: '紧张、有张力的属七和弦',
    color: '#ef4444'
  },
  {
    name: 'E7',
    displayName: 'E7',
    type: CHORD_TYPE.SEVENTH,
    typeLabel: '属七和弦',
    intervals: ['根音', '大三度', '纯五度', '小七度'],
    notes: ['E2', 'B2', 'E3', 'G#3', 'D4'],
    voicing: {
      baseFret: 1,
      frets: [0, 2, 0, 1, 0, 0],
      fingers: [0, 2, 0, 1, 0, 0],
      barre: null
    },
    range: { min: 'E2', max: 'B4' },
    description: '紧张、有张力的属七和弦',
    color: '#ef4444'
  },
  {
    name: 'Cm',
    displayName: 'Cm',
    type: CHORD_TYPE.MINOR,
    typeLabel: '小三和弦',
    intervals: ['根音', '小三度', '纯五度'],
    notes: ['C3', 'Eb3', 'G3', 'C4', 'Eb4'],
    voicing: {
      baseFret: 3,
      frets: [-1, 3, 5, 5, 4, 3],
      fingers: [0, 1, 3, 4, 2, 1],
      barre: { fret: 3, startString: 1, endString: 5, finger: 1 }
    },
    range: { min: 'C2', max: 'Eb5' },
    description: '忧伤、柔和的小三和弦',
    color: '#f59e0b'
  },
  {
    name: 'Fm',
    displayName: 'Fm',
    type: CHORD_TYPE.MINOR,
    typeLabel: '小三和弦',
    intervals: ['根音', '小三度', '纯五度'],
    notes: ['F3', 'Ab3', 'C4', 'F4', 'Ab4'],
    voicing: {
      baseFret: 1,
      frets: [1, 3, 3, 3, 1, 1],
      fingers: [1, 3, 4, 2, 1, 1],
      barre: { fret: 1, startString: 0, endString: 5, finger: 1 }
    },
    range: { min: 'F2', max: 'C5' },
    description: '忧伤、柔和的小三和弦',
    color: '#f59e0b'
  },
  {
    name: 'Gm',
    displayName: 'Gm',
    type: CHORD_TYPE.MINOR,
    typeLabel: '小三和弦',
    intervals: ['根音', '小三度', '纯五度'],
    notes: ['G3', 'Bb3', 'D4', 'G4', 'Bb4'],
    voicing: {
      baseFret: 3,
      frets: [3, 5, 5, 3, 3, 3],
      fingers: [1, 3, 4, 1, 1, 1],
      barre: { fret: 3, startString: 0, endString: 5, finger: 1 }
    },
    range: { min: 'G2', max: 'D5' },
    description: '忧伤、柔和的小三和弦',
    color: '#f59e0b'
  },
  {
    name: 'Ab',
    displayName: 'Ab',
    type: CHORD_TYPE.MAJOR,
    typeLabel: '大三和弦',
    intervals: ['根音', '大三度', '纯五度'],
    notes: ['Ab3', 'C4', 'Eb4', 'Ab4', 'C5'],
    voicing: {
      baseFret: 4,
      frets: [4, 6, 6, 5, 4, 4],
      fingers: [1, 3, 4, 2, 1, 1],
      barre: { fret: 4, startString: 0, endString: 5, finger: 1 }
    },
    range: { min: 'Ab2', max: 'Eb5' },
    description: '明亮、稳定的大三和弦',
    color: '#10b981'
  },
  {
    name: 'Bb',
    displayName: 'Bb',
    type: CHORD_TYPE.MAJOR,
    typeLabel: '大三和弦',
    intervals: ['根音', '大三度', '纯五度'],
    notes: ['Bb3', 'D4', 'F4', 'Bb4', 'D5'],
    voicing: {
      baseFret: 1,
      frets: [1, 3, 3, 2, 1, 1],
      fingers: [1, 3, 4, 2, 1, 1],
      barre: { fret: 1, startString: 0, endString: 5, finger: 1 }
    },
    range: { min: 'Bb2', max: 'F5' },
    description: '明亮、稳定的大三和弦',
    color: '#10b981'
  },
  {
    name: 'Eb',
    displayName: 'Eb',
    type: CHORD_TYPE.MAJOR,
    typeLabel: '大三和弦',
    intervals: ['根音', '大三度', '纯五度'],
    notes: ['Eb3', 'G3', 'Bb3', 'Eb4', 'G4'],
    voicing: {
      baseFret: 6,
      frets: [6, 8, 8, 7, 6, 6],
      fingers: [1, 3, 4, 2, 1, 1],
      barre: { fret: 6, startString: 0, endString: 5, finger: 1 }
    },
    range: { min: 'Eb2', max: 'Bb4' },
    description: '明亮、稳定的大三和弦',
    color: '#10b981'
  },
  {
    name: 'Db',
    displayName: 'Db',
    type: CHORD_TYPE.MAJOR,
    typeLabel: '大三和弦',
    intervals: ['根音', '大三度', '纯五度'],
    notes: ['Db3', 'F3', 'Ab3', 'Db4', 'F4'],
    voicing: {
      baseFret: 4,
      frets: [4, 6, 6, 5, 4, 4],
      fingers: [1, 3, 4, 2, 1, 1],
      barre: { fret: 4, startString: 0, endString: 5, finger: 1 }
    },
    range: { min: 'Db2', max: 'Ab4' },
    description: '明亮、稳定的大三和弦',
    color: '#10b981'
  },
  {
    name: 'Eb7',
    displayName: 'Eb7',
    type: CHORD_TYPE.SEVENTH,
    typeLabel: '属七和弦',
    intervals: ['根音', '大三度', '纯五度', '小七度'],
    notes: ['Eb3', 'G3', 'Bb3', 'Eb4', 'Db5'],
    voicing: {
      baseFret: 6,
      frets: [6, 8, 8, 7, 6, 1],
      fingers: [1, 3, 4, 2, 1, 0],
      barre: { fret: 6, startString: 0, endString: 4, finger: 1 }
    },
    range: { min: 'Eb2', max: 'Bb4' },
    description: '紧张、有张力的属七和弦',
    color: '#ef4444'
  },
  {
    name: 'Bbm',
    displayName: 'Bbm',
    type: CHORD_TYPE.MINOR,
    typeLabel: '小三和弦',
    intervals: ['根音', '小三度', '纯五度'],
    notes: ['Bb3', 'Db4', 'F4', 'Bb4', 'Db5'],
    voicing: {
      baseFret: 1,
      frets: [1, 3, 3, 3, 1, 1],
      fingers: [1, 3, 4, 2, 1, 1],
      barre: { fret: 1, startString: 0, endString: 5, finger: 1 }
    },
    range: { min: 'Bb2', max: 'F5' },
    description: '忧伤、柔和的小三和弦',
    color: '#f59e0b'
  }
]

const CHORD_MAP = {}
CHORD_LIBRARY.forEach(chord => {
  CHORD_MAP[chord.name] = chord.notes
})

export { CHORD_LIBRARY, CHORD_TYPE }

export function getVoicing(name) {
  const chord = CHORD_LIBRARY.find(c => c.name === name)
  return chord ? chord.voicing : null
}

export function useAudio() {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)()
  const isLoading = ref(false)
  const isReady = ref(false)
  const currentInstrument = ref(null)

  function registerChord(name, notes, voicing = null) {
    if (name && notes && Array.isArray(notes) && notes.length > 0) {
      CHORD_MAP[name] = notes
    }
    if (name && voicing) {
      rhythmEngine.registerVoicing(name, voicing)
    }
  }

  function registerChordVoicing(name, voicing) {
    if (name && voicing) {
      rhythmEngine.registerVoicing(name, voicing)
    }
  }

  const masterGain = audioContext.createGain()
  masterGain.gain.value = 2.0
  masterGain.connect(audioContext.destination)

  const rhythmEngine = useRhythmEngine(audioContext, currentInstrument, {
    customVoicings: {}
  })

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

  const activeStringSources = ref(new Map())

  async function playStringNote(note, duration = 3.0) {
    await ensureContext()
    const instrument = currentInstrument.value
    if (!instrument) return null

    if (!note) {
      return null
    }

    const now = audioContext.currentTime
    const source = instrument.play(note, now, { duration: duration, gain: 1.0 })
    
    const noteKey = `${note}-${Date.now()}`
    activeStringSources.value.set(noteKey, source)
    
    return { source, noteKey }
  }

  function stopStringNote(noteKey) {
    const source = activeStringSources.value.get(noteKey)
    if (source) {
      try {
        source.stop()
      } catch (e) {
        console.warn('停止音符失败:', e)
      }
      activeStringSources.value.delete(noteKey)
    }
  }

  function stopAllStringNotes() {
    activeStringSources.value.forEach((source, key) => {
      try {
        source.stop()
      } catch (e) {
        console.warn('停止音符失败:', e)
      }
    })
    activeStringSources.value.clear()
  }

  async function playRhythm(chordName, patternId, bpm = 80) {
    await ensureContext()
    if (!currentInstrument.value) {
      console.warn('节奏型引擎：乐器未加载')
      return
    }
    rhythmEngine.playPattern(chordName, patternId, bpm)
  }

  async function startRhythmLoop(chordName, patternId, bpm = 80) {
    await ensureContext()
    if (!currentInstrument.value) {
      console.warn('节奏型引擎：乐器未加载')
      return
    }
    return rhythmEngine.startLoop(chordName, patternId, bpm)
  }

  function stopRhythmLoop() {
    rhythmEngine.stopLoop()
  }

  function setRhythmChord(chordName) {
    rhythmEngine.setChord(chordName)
  }

  function setRhythmPattern(patternId) {
    rhythmEngine.setPattern(patternId)
  }

  function setRhythmBpm(bpm) {
    rhythmEngine.setBpm(bpm)
  }

  return {
    isLoading,
    isReady,
    currentInstrument,
    loadInstrument,
    playChord,
    playStringNote,
    stopStringNote,
    stopAllStringNotes,
    playRhythm,
    startRhythmLoop,
    stopRhythmLoop,
    setRhythmChord,
    setRhythmPattern,
    setRhythmBpm,
    registerChord,
    registerChordVoicing,
    RHYTHM_PATTERNS,
    addPattern,
    removePattern,
    isDefaultPattern,
    DEFAULT_PATTERNS
  }
}
