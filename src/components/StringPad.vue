<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  stringNotes: {
    type: Array,
    required: true
  },
  isEnabled: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['play-string', 'stop-string'])

const LONG_PRESS_MS = 500

const pressedStrings = ref(new Set())
const longPressTimers = ref({})
const activeNotes = ref({})

const stringLabels = computed(() => {
  const labels = []
  for (let i = 0; i < 6; i++) {
    const stringNum = i + 1
    const noteIndex = 5 - i
    const note = props.stringNotes[noteIndex]
    labels.push({
      stringNum,
      note: note || '×',
      displayNote: note ? note.replace(/\d+$/, '') : '×',
      isMute: note === null || note === undefined,
      originalIndex: noteIndex
    })
  }
  return labels
})

function startPress(originalIndex, e) {
  if (!props.isEnabled) return
  if (e.cancelable) e.preventDefault()
  
  pressedStrings.value.add(originalIndex)
  
  emit('play-string', { stringIndex: originalIndex })
  
  longPressTimers.value[originalIndex] = setTimeout(() => {
    activeNotes.value[originalIndex] = true
  }, LONG_PRESS_MS)
}

function endPress(originalIndex, e) {
  if (e.cancelable) e.preventDefault()
  
  if (longPressTimers.value[originalIndex]) {
    clearTimeout(longPressTimers.value[originalIndex])
    delete longPressTimers.value[originalIndex]
  }
  
  if (activeNotes.value[originalIndex]) {
    emit('stop-string', { stringIndex: originalIndex })
    delete activeNotes.value[originalIndex]
  }
  
  pressedStrings.value.delete(originalIndex)
}

function cancelPress(originalIndex) {
  if (longPressTimers.value[originalIndex]) {
    clearTimeout(longPressTimers.value[originalIndex])
    delete longPressTimers.value[originalIndex]
  }
  
  if (activeNotes.value[originalIndex]) {
    emit('stop-string', { stringIndex: originalIndex })
    delete activeNotes.value[originalIndex]
  }
  
  pressedStrings.value.delete(originalIndex)
}
</script>

<template>
  <div class="flex flex-col items-center justify-center h-full w-full">
    <div class="strings-container flex items-stretch w-full max-w-lg">
      <button
        v-for="(label, index) in stringLabels"
        :key="label.stringNum"
        type="button"
        :disabled="!isEnabled || label.isMute"
        class="string-key flex flex-col items-center justify-center gap-2 flex-1 h-24 transition-all duration-150 outline-none select-none"
        :class="[
          pressedStrings.has(label.originalIndex) 
            ? 'bg-gray-100 scale-95' 
            : 'bg-white hover:bg-gray-50',
          label.isMute ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
          !isEnabled ? 'opacity-50' : '',
          index < 5 ? 'border-r border-gray-200' : ''
        ]"
        @mousedown="startPress(label.originalIndex, $event)"
        @mouseup="endPress(label.originalIndex, $event)"
        @mouseleave="cancelPress(label.originalIndex)"
        @touchstart.prevent="startPress(label.originalIndex, $event)"
        @touchend.prevent="endPress(label.originalIndex, $event)"
        @touchcancel.prevent="cancelPress(label.originalIndex)"
      >
        <span 
          class="text-xl font-bold text-gray-700"
          :class="label.isMute ? 'text-gray-400' : ''"
        >{{ label.displayNote }}</span>
        <span class="text-xs text-gray-400">{{ label.stringNum }}弦</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.strings-container {
  border-radius: 16px;
  box-shadow: 4px 4px 12px rgba(0, 0, 0, 0.08), -4px -4px 12px rgba(255, 255, 255, 0.6);
  overflow: hidden;
}

.string-key {
  border-top: none;
  border-bottom: none;
  border-left: none;
}

.string-key:first-child {
  border-radius: 16px 0 0 16px;
}

.string-key:last-child {
  border-radius: 0 16px 16px 0;
}

.string-key:active:not(:disabled) {
  transform: scale(0.95);
}
</style>