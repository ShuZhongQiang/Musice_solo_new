<script setup>
defineProps({
  chords: {
    type: Array,
    default: () => ['C', 'G', 'Am', 'F', 'D', 'Em', 'E', 'A', 'Dm', 'G7', 'Cmaj7', 'Bm']
  },
  activeChord: {
    type: String,
    default: 'C'
  }
})

const emit = defineEmits(['select-chord'])

function selectChord(chordName) {
  emit('select-chord', chordName)
}
</script>

<template>
  <div
    class="h-full w-full grid grid-cols-3 grid-rows-4 gap-3 p-3 select-none"
    style="-webkit-touch-callout: none; touch-action: manipulation"
  >
    <button
      v-for="chord in chords"
      :key="chord"
      :class="[
        'flex items-center justify-center rounded-3xl font-bold text-2xl uppercase',
        'transition-all duration-150 active:scale-95',
        activeChord === chord
          ? 'text-emerald-500 shadow-neu-inset'
          : 'text-gray-500 shadow-neu'
      ]"
      style="-webkit-touch-callout: none; user-select: none; touch-action: manipulation"
      @click="selectChord(chord)"
    >
      {{ chord }}
    </button>
  </div>
</template>
