<script setup>
import { RHYTHM_PATTERNS, DEFAULT_PATTERNS } from '../composables/useRhythmEngine.js'
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Number,
    default: 1
  },
  patterns: {
    type: Array,
    default: () => []
  }
})

const displayPatterns = computed(() => {
  return props.patterns.length > 0 ? props.patterns : (RHYTHM_PATTERNS.value || DEFAULT_PATTERNS)
})

const emit = defineEmits(['change-rhythm', 'edit-rhythm', 'add-rhythm'])

function selectRhythm(rhythmId) {
  emit('change-rhythm', rhythmId)
}

function handleEdit(pattern) {
  emit('edit-rhythm', pattern)
}

function handleAdd() {
  emit('add-rhythm')
}
</script>

<template>
  <div class="flex items-center justify-center gap-4 p-4 select-none">
    <button v-for="pattern in displayPatterns" :key="pattern.id" type="button"
      class="relative w-20 h-20 rounded-full font-medium text-sm text-gray-500 transition-all duration-150 active:scale-95 flex flex-col items-center justify-center leading-tight"
      :class="[
        modelValue === pattern.id
          ? 'text-emerald-500 shadow-neu-inset'
          : 'shadow-neu'
      ]" style="-webkit-touch-callout: none; user-select: none; touch-action: manipulation"
      @click="selectRhythm(pattern.id)">
      <span class="text-xs opacity-70 mb-0.5">节奏型</span>
      <span>{{ pattern.name }}</span>
      <button v-if="modelValue === pattern.id" type="button"
        class="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center hover:bg-emerald-600 transition-colors shadow-lg"
        @click.stop="handleEdit(pattern)" title="编辑节奏型">
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      </button>
    </button>

    <button type="button"
      class="w-20 h-20 rounded-full font-medium text-sm text-gray-400 transition-all duration-150 active:scale-95 flex flex-col items-center justify-center leading-tight shadow-neu hover:text-emerald-500 hover:shadow-neu-inset"
      style="-webkit-touch-callout: none; user-select: none; touch-action: manipulation" @click="handleAdd"
      title="添加节奏型">
      <span class="text-xs opacity-70 mb-0.5">节奏型</span>
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
      </svg>
    </button>
  </div>
</template>
