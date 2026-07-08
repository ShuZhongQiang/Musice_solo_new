<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  chords: {
    type: Array,
    default: () => [['Am', 'Em', 'C'], ['F', 'Em7', 'G'], ['Bm', 'D/#F', 'D']]
  },
  activeChord: {
    type: String,
    default: 'C'
  },
  availableChords: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['select-chord', 'edit-chord'])

const flatChords = computed(() => props.chords.flat().filter(c => c))
const longPressTimer = ref(null)
const longPressChord = ref(null)

function selectChord(chordName) {
  emit('select-chord', chordName)
}

function editChord(chordName) {
  emit('edit-chord', chordName)
}

function onChordMouseDown(chordName) {
  longPressChord.value = chordName
  longPressTimer.value = setTimeout(() => {
    editChord(chordName)
    longPressChord.value = null
  }, 500)
}

function onChordMouseUp() {
  if (longPressTimer.value) {
    clearTimeout(longPressTimer.value)
    longPressTimer.value = null
  }
  if (longPressChord.value) {
    selectChord(longPressChord.value)
    longPressChord.value = null
  }
}

function onChordMouseLeave() {
  if (longPressTimer.value) {
    clearTimeout(longPressTimer.value)
    longPressTimer.value = null
  }
  longPressChord.value = null
}

function getChordByIndex(index) {
  return flatChords.value[index]
}

defineExpose({
  getChordByIndex,
  flatChords
})
</script>

<template>
  <div class="chord-grid-container w-full h-full flex flex-col">
    <div class="flex-1 chord-grid">
      <template v-for="(row, rowIndex) in chords" :key="rowIndex">
        <div class="chord-row">
          <template v-for="(chord, colIndex) in row" :key="colIndex">
            <div v-if="chord" :class="[
                'chord-cell flex items-center justify-center cursor-pointer transition-all duration-150',
                colIndex > 0 ? 'border-l border-gray-300' : '',
                activeChord === chord ? 'chord-active' : '',
                longPressChord === chord ? 'chord-long-press' : ''
              ]" 
              @click="selectChord(chord)"
              @mousedown="onChordMouseDown(chord)"
              @mouseup="onChordMouseUp"
              @mouseleave="onChordMouseLeave"
              @touchstart.prevent="onChordMouseDown(chord)"
              @touchend="onChordMouseUp"
              @touchcancel="onChordMouseLeave">
              <span class="text-gray-500 font-bold">{{ chord }}</span>
              <div v-if="activeChord === chord" class="chord-highlight"></div>
            </div>
            <div v-else :class="['chord-cell-empty flex-1', colIndex > 0 ? 'border-l border-gray-300' : '']"></div>
          </template>
          <div v-for="i in (3 - row.length)" :key="'empty-' + i" :class="['chord-cell-empty flex-1', (row.length + i) > 1 ? 'border-l border-gray-300' : '']"></div>
        </div>
        <div v-if="rowIndex < chords.length - 1" class="grid-divider-h"></div>
      </template>
    </div>

    <div class="flex items-center justify-center gap-8 mt-4 px-2">
      <button class="control-btn">
        <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.333 4zM4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z">
          </path>
        </svg>
      </button>
      <button class="control-btn">
        <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z">
          </path>
        </svg>
      </button>
      <button class="control-btn">
        <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M11.933 12.8a1 1 0 000-1.6L6.6 7.2A1 1 0 005 8v8a1 1 0 001.6.8l5.333-4zM19.933 12.8a1 1 0 000-1.6l-5.333-4A1 1 0 0013 8v8a1 1 0 001.6.8l5.333-4z">
          </path>
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.chord-grid-container {
  padding: 12px;
}

.chord-grid {
  display: flex;
  flex-direction: column;
}

.chord-row {
  display: flex;
  flex: 1;
}

.chord-cell {
  flex: 1;
  position: relative;
  font-size: 16px;
  user-select: none;
}

.chord-cell:hover {
  background-color: rgba(0, 0, 0, 0.02);
}

.chord-cell-empty {
  flex: 1;
  user-select: none;
}

.chord-highlight {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 4px;
  background-color: #10b981;
  border-radius: 2px;
}

.chord-long-press {
  background-color: rgba(16, 185, 129, 0.1);
}

.grid-divider-h {
  height: 1px;
  background-color: rgba(0, 0, 0, 0.1);
  margin: 8px 0;
}

.control-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background-color: #e0e5ec;
  box-shadow: 4px 4px 8px #bebebe, -4px -4px 8px #ffffff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}

.control-btn:hover {
  transform: scale(1.05);
}

.control-btn:active {
  box-shadow: inset 2px 2px 4px #bebebe, inset -2px -2px 4px #ffffff;
  transform: scale(0.95);
}
</style>