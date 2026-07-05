<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  },
  frets: {
    type: Number,
    default: 12
  },
  mode: {
    type: String,
    default: 'editor' // 'editor' | 'display'
  },
  voicing: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'note-add', 'note-remove'])

const stringNotes = ['E2', 'A2', 'D3', 'G3', 'B3', 'E4']
const stringLabels = ['6', '5', '4', '3', '2', '1']
const openStrings = ['E', 'A', 'D', 'G', 'B', 'E']
const openStringOctaves = [2, 2, 3, 3, 3, 4]
const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

const selectedPositions = ref(new Map())
const isInitialized = ref(false)

const isEditor = computed(() => props.mode === 'editor')
const isDisplay = computed(() => props.mode === 'display')

const baseFret = computed(() => {
  if (isDisplay.value && props.voicing) return props.voicing.baseFret || 1
  return 1
})

const totalCols = computed(() => props.frets + 1)

const cells = computed(() => {
  const list = []
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < totalCols.value; col++) {
      list.push({ row, col, key: `${row}-${col}` })
    }
  }
  return list
})

const barres = computed(() => {
  if (!isDisplay.value || !props.voicing || !props.voicing.barre) return []
  return [props.voicing.barre]
})

function actualFretForColumn(col) {
  if (col === 0) return 0
  return baseFret.value + col - 1
}

function getNoteForPosition(stringIndex, fret) {
  const baseNote = openStrings[stringIndex]
  const baseOctave = openStringOctaves[stringIndex]
  const baseIndex = noteNames.indexOf(baseNote)
  const noteIndex = (baseIndex + fret) % 12
  let octave = baseOctave
  if (baseIndex + fret >= 12) {
    octave += Math.floor((baseIndex + fret) / 12)
  }
  return noteNames[noteIndex] + octave
}

function getPositionKey(stringIndex, fret) {
  return `${stringIndex}-${fret}`
}

function isSelected(stringIndex, fret) {
  return selectedPositions.value.has(getPositionKey(stringIndex, fret))
}

function isBarreCell(row, col) {
  if (!isDisplay.value || !props.voicing || !props.voicing.barre) return false
  const { fret, startString, endString } = props.voicing.barre
  const actual = actualFretForColumn(col)
  if (actual !== fret) return false
  const min = Math.min(startString, endString)
  const max = Math.max(startString, endString)
  return row >= min && row <= max
}

function handleClick(row, col) {
  if (!isEditor.value) return
  const fret = actualFretForColumn(col)
  const key = getPositionKey(row, fret)
  const note = getNoteForPosition(row, fret)

  if (isSelected(row, fret)) {
    selectedPositions.value.delete(key)
    emit('note-remove', note)
  } else {
    if (selectedPositions.value.size >= 6) return
    // 每根弦只保留一个品位
    for (const k of selectedPositions.value.keys()) {
      if (k.startsWith(`${row}-`)) {
        const old = selectedPositions.value.get(k)
        selectedPositions.value.delete(k)
        if (old) emit('note-remove', old.note)
      }
    }
    selectedPositions.value.set(key, { stringIndex: row, fret, note })
    emit('note-add', note)
  }
  emit('update:modelValue', sortedNotes.value)
}

const sortedNotes = computed(() => {
  const notes = []
  selectedPositions.value.forEach(pos => notes.push(pos.note))

  return notes.sort((a, b) => {
    const noteOrder = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    const aNote = a.replace(/\d/, '')
    const bNote = b.replace(/\d/, '')
    const aOctave = parseInt(a.replace(/[A-G#]/g, ''))
    const bOctave = parseInt(b.replace(/[A-G#]/g, ''))

    if (aOctave !== bOctave) return aOctave - bOctave
    return noteOrder.indexOf(aNote) - noteOrder.indexOf(bNote)
  })
})

function applyVoicing(voicing) {
  selectedPositions.value.clear()
  if (!voicing || !voicing.frets) return
  const bf = voicing.baseFret || 1
  voicing.frets.forEach((fret, stringIndex) => {
    if (fret === 0) {
      selectedPositions.value.set(getPositionKey(stringIndex, 0), {
        stringIndex,
        fret: 0,
        note: getNoteForPosition(stringIndex, 0)
      })
    } else if (fret > 0 && fret >= bf && fret < bf + props.frets) {
      selectedPositions.value.set(getPositionKey(stringIndex, fret), {
        stringIndex,
        fret,
        note: getNoteForPosition(stringIndex, fret)
      })
    }
  })
}

function applyNotes(notes) {
  selectedPositions.value.clear()
  if (!Array.isArray(notes)) return
  // 每根弦只取第一个匹配品位，避免同一音符在多个位置重复选中
  for (let stringIndex = 0; stringIndex < 6; stringIndex++) {
    for (let fret = 0; fret <= props.frets; fret++) {
      const note = getNoteForPosition(stringIndex, fret)
      if (notes.includes(note)) {
        selectedPositions.value.set(getPositionKey(stringIndex, fret), {
          stringIndex,
          fret,
          note
        })
        break
      }
    }
  }
}

watch(() => props.voicing, (newVoicing) => {
  if (newVoicing) {
    applyVoicing(newVoicing)
    isInitialized.value = true
  } else if (!isInitialized.value) {
    applyNotes(props.modelValue)
    isInitialized.value = true
  }
}, { immediate: true, deep: true })

function clearAll() {
  selectedPositions.value.clear()
  emit('update:modelValue', [])
}

function getEditorVoicing() {
  const fretsArr = Array(6).fill(-1)
  let minFret = Infinity
  let hasOpen = false
  selectedPositions.value.forEach(pos => {
    fretsArr[pos.stringIndex] = pos.fret
    if (pos.fret === 0) hasOpen = true
    else if (pos.fret < minFret) minFret = pos.fret
  })
  const base = hasOpen || minFret === Infinity || minFret <= 1 ? 1 : minFret
  return {
    baseFret: base,
    frets: fretsArr,
    fingers: Array(6).fill(0),
    barre: null
  }
}

function displayStringStatus(stringIndex) {
  if (!isDisplay.value || !props.voicing) return ''
  const fret = props.voicing.frets[stringIndex]
  if (fret === -1) return 'X'
  if (fret === 0) return 'O'
  return ''
}

function displayDotVisible(row, col) {
  if (!isDisplay.value || !props.voicing) return false
  const actual = actualFretForColumn(col)
  const fret = props.voicing.frets[row]
  return actual === fret && fret > 0 && !isBarreCell(row, col)
}

function displayFinger(row) {
  if (!isDisplay.value || !props.voicing) return ''
  return props.voicing.fingers[row] || ''
}

function editorDotVisible(row, col) {
  if (!isEditor.value) return false
  const actual = actualFretForColumn(col)
  return isSelected(row, actual)
}

const markerFrets = new Set([3, 5, 7, 9, 12])

function isMarkerFret(col) {
  if (col === 0) return false
  return markerFrets.has(actualFretForColumn(col))
}

function isDoubleMarkerFret(col) {
  return actualFretForColumn(col) === 12
}

function fretNumberForColumn(col) {
  return actualFretForColumn(col)
}

function barreStyle(barre) {
  const col = barre.fret - baseFret.value + 1
  const startRow = Math.min(barre.startString, barre.endString)
  const endRow = Math.max(barre.startString, barre.endString)
  return {
    gridColumn: col + 1,
    gridRow: `${startRow + 1} / ${endRow + 2}`
  }
}

defineExpose({
  getEditorVoicing,
  clearAll
})
</script>

<template>
  <div class="fretboard-container">
    <div v-if="isEditor" class="fretboard-header">
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium text-gray-600">六线谱选择</span>
        <button
          v-if="selectedPositions.size > 0"
          class="text-xs text-gray-400 hover:text-red-500 transition-colors"
          @click="clearAll"
        >
          清空
        </button>
      </div>
      <p class="text-xs text-gray-400 mt-1">点击品格选择音符（最多6个）</p>
    </div>

    <div class="fretboard-wrapper">
      <div class="fretboard">
        <div class="string-labels">
          <div v-for="(label, index) in stringLabels" :key="index" class="string-label-col">
            <span v-if="isDisplay" class="string-status">{{ displayStringStatus(index) }}</span>
            <span class="string-label">{{ label }}</span>
          </div>
        </div>

        <div class="grid-container" :style="{ gridTemplateColumns: `44px repeat(${frets}, 1fr)` }">
          <!-- 品记层 -->
          <div class="markers-layer" :style="{ gridTemplateColumns: `44px repeat(${frets}, 1fr)` }">
            <template v-for="col in frets" :key="col">
              <div
                v-if="isMarkerFret(col)"
                class="marker-cell"
                :style="{ gridColumn: col + 1 }"
              >
                <template v-if="isDoubleMarkerFret(col)">
                  <div class="marker-dot"></div>
                  <div class="marker-dot"></div>
                </template>
                <div v-else class="marker-dot"></div>
              </div>
            </template>
          </div>

          <!-- 琴弦层 -->
          <div class="strings-layer">
            <div
              v-for="stringIndex in 6"
              :key="stringIndex"
              class="string-line"
              :data-string="stringIndex - 1"
            ></div>
          </div>

          <!-- 横按层 -->
          <div
            v-if="isDisplay && barres.length"
            class="barres-layer"
            :style="{ gridTemplateColumns: `44px repeat(${frets}, 1fr)` }"
          >
            <div
              v-for="(barre, index) in barres"
              :key="index"
              class="barre"
              :style="barreStyle(barre)"
            >
              <span class="barre-finger">{{ barre.finger }}</span>
            </div>
          </div>

          <!-- 品格单元格 -->
          <div
            v-for="cell in cells"
            :key="cell.key"
            class="fret-cell"
            :class="{
              'nut-cell': cell.col === 0 && baseFret === 1,
              'selected-cell': isEditor && isSelected(cell.row, actualFretForColumn(cell.col)),
              'display-cell': isDisplay
            }"
            :style="{
              gridColumn: cell.col + 1,
              gridRow: cell.row + 1
            }"
            @click="handleClick(cell.row, cell.col)"
          >
            <div
              v-if="editorDotVisible(cell.row, cell.col) || displayDotVisible(cell.row, cell.col)"
              class="note-dot"
            >
              <span v-if="displayFinger(cell.row)" class="finger-number">{{ displayFinger(cell.row) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 品格编号 -->
      <div class="fret-numbers" :style="{ gridTemplateColumns: `44px repeat(${frets}, 1fr)` }">
        <span
          v-for="col in totalCols"
          :key="col"
          class="fret-number"
        >
          {{ fretNumberForColumn(col - 1) }}
        </span>
      </div>
    </div>

    <div v-if="isEditor" class="selected-notes">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-medium text-gray-600">已选音符</span>
        <span class="text-xs text-gray-400">{{ selectedPositions.size }}/6</span>
      </div>
      <div class="flex flex-wrap gap-2">
        <span
          v-for="(note, index) in sortedNotes"
          :key="index"
          class="px-3 py-1 bg-emerald-100 text-emerald-600 rounded-full text-sm font-medium"
        >
          {{ note }}
        </span>
        <span v-if="sortedNotes.length === 0" class="text-xs text-gray-400">
          点击六线谱选择音符
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fretboard-container {
  width: 100%;
}

.fretboard-header {
  margin-bottom: 12px;
}

.fretboard-wrapper {
  background:
    radial-gradient(ellipse at 20% 10%, rgba(120, 80, 50, 0.18) 0%, transparent 45%),
    radial-gradient(ellipse at 80% 30%, rgba(90, 60, 40, 0.22) 0%, transparent 40%),
    radial-gradient(ellipse at 40% 70%, rgba(120, 80, 50, 0.15) 0%, transparent 45%),
    radial-gradient(ellipse at 70% 90%, rgba(90, 60, 40, 0.2) 0%, transparent 40%),
    linear-gradient(180deg, #4a342a 0%, #3e2723 30%, #4e342e 60%, #3e2723 100%);
  border-radius: 14px;
  padding: 14px 10px 10px;
  box-shadow:
    inset 0 0 24px rgba(0, 0, 0, 0.45),
    inset 0 2px 6px rgba(255, 255, 255, 0.06),
    0 8px 20px rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(0, 0, 0, 0.25);
}

.fretboard {
  display: flex;
  align-items: stretch;
}

.string-labels {
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  padding-right: 6px;
  width: 28px;
  z-index: 5;
}

.string-label-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  line-height: 1;
}

.string-status {
  font-size: 11px;
  font-weight: 800;
  color: #f5e6d3;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.35);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

.string-label {
  font-size: 10px;
  font-weight: bold;
  color: #d7c4b0;
  text-align: center;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

.grid-container {
  flex: 1;
  display: grid;
  grid-template-rows: repeat(6, 1fr);
  position: relative;
  min-height: 200px;
  border-radius: 6px;
  overflow: hidden;
  background: transparent;
}

.fret-cell {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.12s ease;
  border-right: 1px solid rgba(180, 180, 180, 0.55);
  background: transparent;
}

.fret-cell.display-cell {
  cursor: default;
}

.nut-cell {
  border-right: 4px solid #f5e6d3;
  box-shadow: inset -2px 0 3px rgba(0, 0, 0, 0.25);
}

.fret-cell:hover {
  background-color: rgba(255, 255, 255, 0.04);
}

.selected-cell {
  background-color: rgba(16, 185, 129, 0.12);
}

.note-dot {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #ffffff 0%, #10b981 35%, #047857 100%);
  box-shadow:
    0 3px 5px rgba(0, 0, 0, 0.4),
    inset 0 -2px 4px rgba(0, 0, 0, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 6;
}

.finger-number {
  font-size: 11px;
  font-weight: 800;
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}

.strings-layer {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: 1fr;
  grid-template-rows: repeat(6, 1fr);
  pointer-events: none;
  z-index: 3;
}

.string-line {
  position: relative;
  width: 100%;
  height: 100%;
}

.string-line::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  transform: translateY(-50%);
  border-radius: 999px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
}

.string-line[data-string="0"]::before { height: 2.6px; background: linear-gradient(90deg, #6d4c33, #a07855, #6d4c33); }
.string-line[data-string="1"]::before { height: 2.3px; background: linear-gradient(90deg, #7a573c, #b08960, #7a573c); }
.string-line[data-string="2"]::before { height: 2px; background: linear-gradient(90deg, #8a664b, #c49a6c, #8a664b); }
.string-line[data-string="3"]::before { height: 1.6px; background: linear-gradient(90deg, #9e7a5d, #d4b080, #9e7a5d); }
.string-line[data-string="4"]::before { height: 1.3px; background: linear-gradient(90deg, #b08f70, #e6c8a0, #b08f70); }
.string-line[data-string="5"]::before { height: 1px; background: linear-gradient(90deg, #c4a585, #f5e6d3, #c4a585); }

.markers-layer {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: repeat(6, 1fr);
  pointer-events: none;
  z-index: 1;
}

.marker-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  grid-row: 1 / -1;
}

.marker-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #fff8e7 0%, #e8dcc0 50%, #c4b595 100%);
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.25), 0 1px 1px rgba(255, 255, 255, 0.15);
}

.barres-layer {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: repeat(6, 1fr);
  pointer-events: none;
  z-index: 4;
}

.barre {
  align-self: center;
  justify-self: center;
  width: 86%;
  height: 14px;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(20, 20, 20, 0.85), rgba(40, 40, 40, 0.9));
  box-shadow:
    0 2px 4px rgba(0, 0, 0, 0.4),
    inset 0 1px 1px rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
}

.barre-finger {
  font-size: 10px;
  font-weight: 800;
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

.fret-numbers {
  display: grid;
  margin-top: 6px;
  padding-left: 34px;
}

.fret-number {
  font-size: 10px;
  font-weight: bold;
  color: #d7c4b0;
  text-align: center;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

.selected-notes {
  margin-top: 14px;
  padding: 12px;
  background-color: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}
</style>
