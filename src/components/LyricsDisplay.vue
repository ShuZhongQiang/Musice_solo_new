<script setup>
import { ref, watch, nextTick, computed, onMounted } from 'vue'

const props = defineProps({
  lyrics: {
    type: Array,
    default: () => []
  },
  currentIndex: {
    type: Number,
    default: 0
  },
  isError: {
    type: Boolean,
    default: false
  }
})

const lyricsContainer = ref(null)
const lineRefs = ref({})
const isAnimating = ref(false)

const progressStates = computed(() => {
  return props.lyrics.map((_, index) => {
    if (index < props.currentIndex) return 'completed'
    if (index === props.currentIndex) return 'current'
    return 'pending'
  })
})

function setLineRef(el, index) {
  if (el) {
    lineRefs.value[index] = el
  }
}

function scrollToCurrent() {
  const currentLine = lineRefs.value[props.currentIndex]
  if (currentLine && lyricsContainer.value) {
    const containerRect = lyricsContainer.value.getBoundingClientRect()
    const lineRect = currentLine.getBoundingClientRect()
    const containerTop = lyricsContainer.value.scrollTop
    const scrollTarget = lineRect.top - containerRect.top + containerTop - containerRect.height / 2 + lineRect.height / 2
    
    lyricsContainer.value.scrollTo({
      top: scrollTarget,
      behavior: 'smooth'
    })
  }
}

watch(() => props.currentIndex, async () => {
  await nextTick()
  scrollToCurrent()
})

watch(() => props.lyrics, async () => {
  await nextTick()
  scrollToCurrent()
}, { deep: true })

onMounted(async () => {
  await nextTick()
  scrollToCurrent()
})

watch(() => props.isError, (newVal) => {
  if (newVal) {
    isAnimating.value = true
    setTimeout(() => {
      isAnimating.value = false
    }, 500)
  }
})

function getLineClass(index) {
  const state = progressStates.value[index]
  const classes = ['lyrics-line']
  
  if (state === 'completed') {
    classes.push('lyrics-completed')
  } else if (state === 'current') {
    classes.push('lyrics-current')
    if (isAnimating.value) {
      classes.push('lyrics-error')
    }
  } else {
    classes.push('lyrics-pending')
  }
  
  return classes.join(' ')
}
</script>

<template>
  <div ref="lyricsContainer" class="lyrics-container w-full h-full overflow-y-auto overflow-x-hidden">
    <div class="lyrics-content py-8">
      <div v-for="(line, index) in lyrics" :key="index"
        :ref="(el) => setLineRef(el, index)"
        :class="getLineClass(index)"
        class="relative px-6 py-4 flex flex-col items-center justify-center min-h-[60px]">
        
        <div v-if="line.chord" class="chord-badge mb-2">
          <span class="chord-text">{{ line.chord }}</span>
        </div>
        
        <div class="text-wrapper">
          <span class="lyrics-text">{{ line.text }}</span>
        </div>
        
        <div v-if="index === currentIndex" class="progress-indicator">
          <div class="indicator-bar"></div>
        </div>
      </div>
      
      <div v-if="currentIndex >= lyrics.length && lyrics.length > 0" class="text-center py-12 text-gray-400">
        <svg class="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
        <p class="text-lg">演奏完成</p>
        <p class="text-sm mt-1">恭喜你完成了整首歌曲</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.lyrics-container {
  scrollbar-width: thin;
  scrollbar-color: rgba(0, 0, 0, 0.1) transparent;
  overflow-x: hidden;
}

.lyrics-container::-webkit-scrollbar {
  width: 4px;
}

.lyrics-container::-webkit-scrollbar-track {
  background: transparent;
}

.lyrics-container::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.1);
  border-radius: 2px;
}

.lyrics-content {
  min-height: 100%;
}

.lyrics-line {
  transition: all 0.3s ease;
}

.lyrics-completed .chord-badge .chord-text {
  color: #9ca3af;
  background-color: rgba(156, 163, 175, 0.1);
}

.lyrics-completed .lyrics-text {
  color: #9ca3af;
}

.lyrics-current {
  transform: scale(1.05);
}

.lyrics-current .chord-badge .chord-text {
  color: #10b981;
  background-color: rgba(16, 185, 129, 0.15);
  border-color: #10b981;
}

.lyrics-current .lyrics-text {
  color: #10b981;
  font-weight: 600;
}

.lyrics-current .progress-indicator {
  opacity: 1;
}

.lyrics-pending .chord-badge .chord-text {
  color: #6b7280;
  background-color: rgba(107, 114, 128, 0.05);
}

.lyrics-pending .lyrics-text {
  color: #6b7280;
}

.lyrics-error {
  animation: shake 0.5s ease-in-out;
}

.lyrics-error .chord-badge .chord-text {
  color: #ef4444 !important;
  background-color: rgba(239, 68, 68, 0.15) !important;
  border-color: #ef4444 !important;
}

.lyrics-error .lyrics-text {
  color: #ef4444 !important;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
  20%, 40%, 60%, 80% { transform: translateX(5px); }
}

.chord-badge {
  transition: all 0.3s ease;
}

.chord-text {
  display: inline-block;
  padding: 4px 16px;
  font-size: 18px;
  font-weight: bold;
  border-radius: 12px;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  min-width: 60px;
  text-align: center;
}

.text-wrapper {
  margin-top: 4px;
}

.lyrics-text {
  font-size: 16px;
  line-height: 1.6;
  transition: all 0.3s ease;
  text-align: center;
  overflow-wrap: break-word;
}

.progress-indicator {
  position: absolute;
  bottom: 8px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 3px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.indicator-bar {
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, #10b981, #34d399);
  border-radius: 2px;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

@media (max-width: 480px) {
  .lyrics-line {
    min-height: 50px;
    padding: 3px 4px;
  }
  
  .chord-text {
    font-size: 14px;
    padding: 3px 12px;
    min-width: 50px;
  }
  
  .lyrics-text {
    font-size: 14px;
  }
}
</style>