<script setup>
import { computed } from 'vue'
import GuitarFretboard from './GuitarFretboard.vue'
import { getVoicing, CHORD_LIBRARY } from '../composables/useAudio.js'

const props = defineProps({
  chordName: {
    type: String,
    default: 'C'
  },
  customChords: {
    type: Object,
    default: () => ({})
  }
})

const chordData = computed(() => {
  if (props.customChords[props.chordName]) {
    return props.customChords[props.chordName]
  }
  return CHORD_LIBRARY.find(c => c.name === props.chordName) || null
})

const voicing = computed(() => {
  if (!chordData.value) return null
  return chordData.value.voicing || null
})

const fretCount = computed(() => {
  if (!voicing.value) return 5
  const { baseFret, frets } = voicing.value
  const maxFret = Math.max(...frets.filter(f => f > 0))
  const span = maxFret - baseFret + 1
  return Math.min(Math.max(span, 5), 8)
})
</script>

<template>
  <div class="chord-diagram-container">
    <div v-if="chordData" class="chord-header">
      <div class="chord-info">
        <span class="chord-name">{{ chordData.displayName }}</span>
        <span class="chord-type">{{ chordData.typeLabel }}</span>
      </div>
    </div>
    
    <div v-if="voicing" class="fretboard-wrapper">
      <GuitarFretboard
        mode="display"
        :voicing="voicing"
        :frets="fretCount"
      />
    </div>
    
    <div v-else-if="chordData && chordData.notes" class="notes-fallback">
      <div class="notes-label">组成音符</div>
      <div class="notes-list">
        <span
          v-for="(note, index) in chordData.notes"
          :key="index"
          class="note-tag"
        >
          {{ note }}
        </span>
      </div>
    </div>
    
    <div v-else class="empty-state">
      <span>暂无和弦数据</span>
    </div>
  </div>
</template>

<style scoped>
.chord-diagram-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 16px;
}

.chord-header {
  margin-bottom: 16px;
}

.chord-info {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.chord-name {
  font-size: 32px;
  font-weight: 800;
  color: #1f2937;
  letter-spacing: -1px;
}

.chord-type {
  font-size: 14px;
  color: #6b7280;
  padding: 2px 8px;
  background-color: #f3f4f6;
  border-radius: 12px;
}

.fretboard-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notes-fallback {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.notes-label {
  font-size: 12px;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.notes-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.note-tag {
  padding: 6px 14px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  font-size: 14px;
  font-weight: 600;
  border-radius: 20px;
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
}

.empty-state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
  font-size: 14px;
}
</style>