<script setup>
import { ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: Number,
    default: 1
  }
})

const emit = defineEmits(['change-rhythm'])

const rhythms = [1, 2, 3]

function selectRhythm(rhythmId) {
  emit('change-rhythm', rhythmId)
}
</script>

<template>
  <div class="flex items-center justify-center gap-6 p-4 select-none">
    <button
      v-for="id in rhythms"
      :key="id"
      type="button"
      class="w-20 h-20 rounded-full font-medium text-base text-gray-500 transition-all duration-150 active:scale-95"
      :class="[
        modelValue === id
          ? 'text-emerald-500 shadow-neu-inset'
          : 'shadow-neu'
      ]"
      style="-webkit-touch-callout: none; user-select: none; touch-action: manipulation"
      @click="selectRhythm(id)"
    >
      节奏型 {{ id }}
    </button>
  </div>
</template>
