<script setup>
import { onMounted, ref } from 'vue'
import { useAudio } from './composables/useAudio.js'
import ChordPad from './components/ChordPad.vue'
import StrumPicker from './components/StrumPicker.vue'
import RhythmSelector from './components/RhythmSelector.vue'

const { isLoading, isReady, loadInstrument, playChord, startLoop, stopLoop } =
  useAudio()

const currentChord = ref('C')
const isLooping = ref(false)
const rhythm = ref(1)

onMounted(() => {
  loadInstrument()
})

function onSelectChord(name) {
  currentChord.value = name
}

function onStrum() {
  playChord(currentChord.value, 1.5)
}

function onStrumStart() {
  isLooping.value = true
  startLoop(currentChord.value, 80)
}

function onStrumStop() {
  isLooping.value = false
  stopLoop()
}

function onChangeRhythm(rhythmId) {
  rhythm.value = rhythmId
}
</script>

<template>
  <div
    class="h-screen w-screen overflow-hidden bg-neu-bg flex flex-col"
    style="background-color: #e0e5ec"
  >
    <!-- 顶部标题栏 -->
    <header class="flex items-center justify-between px-8 py-4 shrink-0">
      <h1 class="text-2xl font-bold text-gray-700">余音绕梁</h1>
      <div class="flex items-center gap-3">
        <span class="text-gray-500">当前和弦:</span>
        <span class="text-2xl font-bold text-emerald-500">{{ currentChord }}</span>
        <span
          v-if="isLoading"
          class="text-sm text-gray-400"
        >加载中…</span>
        <span
          v-else-if="isReady"
          class="text-sm text-emerald-500"
        >就绪</span>
      </div>
    </header>

    <!-- 主体区域 -->
    <main class="flex-1 flex overflow-hidden">
      <!-- 左侧和弦面板 -->
      <section class="w-2/5 h-full p-4">
        <div class="h-full rounded-3xl p-3 shadow-neu">
          <ChordPad
            :active-chord="currentChord"
            @select-chord="onSelectChord"
          />
        </div>
      </section>

      <!-- 右侧区域 -->
      <section class="w-3/5 h-full flex flex-col p-4">
        <div class="flex-1 rounded-3xl p-6 shadow-neu bg-white/50">
          <div class="h-full flex flex-col items-center justify-center text-gray-400">
            <span class="text-lg">自由弹唱模式</span>
            <span class="text-sm mt-2">选择左侧和弦后点击下方拨片演奏</span>
          </div>
        </div>

        <div class="shrink-0 mt-4 rounded-3xl p-4 shadow-neu bg-white/50">
          <div class="flex items-center justify-center gap-6">
            <RhythmSelector
              :model-value="rhythm"
              @change-rhythm="onChangeRhythm"
            />
            <div class="w-px h-16 bg-gray-300"></div>
            <StrumPicker
              @strum="onStrum"
              @strum-start="onStrumStart"
              @strum-stop="onStrumStop"
            />
          </div>
        </div>
      </section>
    </main>
  </div>
</template>
