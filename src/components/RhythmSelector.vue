<script setup>
import { RHYTHM_PATTERNS } from '../composables/useRhythmEngine.js'

const props = defineProps({
  modelValue: {
    type: Number,
    default: 1
  },
  patterns: {
    type: Array,
    default: () => RHYTHM_PATTERNS
  }
})

const emit = defineEmits(['change-rhythm'])

function selectRhythm(rhythmId) {
  emit('change-rhythm', rhythmId)
}
</script>

<template>
  <div class="flex items-center justify-center gap-6 p-4 select-none">
    <button
      v-for="pattern in patterns"
      :key="pattern.id"
      type="button"
      class="w-20 h-20 rounded-full font-medium text-sm text-gray-500 transition-all duration-150 active:scale-95 flex flex-col items-center justify-center leading-tight"
      :class="[
        modelValue === pattern.id
          ? 'text-emerald-500 shadow-neu-inset'
          : 'shadow-neu'
      ]"
      style="-webkit-touch-callout: none; user-select: none; touch-action: manipulation"
      @click="selectRhythm(pattern.id)"
    >
      <span class="text-xs opacity-70 mb-0.5">节奏型</span>
      <span>{{ pattern.name }}</span>
    </button>
  </div>
</template>
