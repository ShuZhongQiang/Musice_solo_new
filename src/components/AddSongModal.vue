<script setup>
import { ref, computed, watch } from 'vue'
import { parseLyrics, extractChordsFromLyrics } from '../utils/songUtils.js'
import { CHORD_LIBRARY } from '../composables/useAudio.js'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close', 'save'])

const title = ref('')
const artist = ref('')
const key = ref('C')
const capo = ref(0)
const bpm = ref(80)
const lyricsText = ref('')

const keys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

const definedChords = computed(() => {
  return new Set(CHORD_LIBRARY.map(c => c.name))
})

const parsedLyrics = computed(() => {
  return parseLyrics(lyricsText.value)
})

const extractedChords = computed(() => {
  return extractChordsFromLyrics(parsedLyrics.value)
})

const undefinedChords = computed(() => {
  return extractedChords.value.filter(c => !definedChords.value.has(c))
})

const isValid = computed(() => {
  return title.value.trim() && parsedLyrics.value.length > 0 && undefinedChords.value.length === 0
})

watch(() => props.visible, (newVal) => {
  if (!newVal) {
    resetForm()
  }
})

function resetForm() {
  title.value = ''
  artist.value = ''
  key.value = 'C'
  capo.value = 0
  bpm.value = 80
  lyricsText.value = ''
}

function handleSave() {
  if (!isValid.value) return
  
  const song = {
    title: title.value.trim(),
    artist: artist.value.trim(),
    key: key.value,
    capo: capo.value,
    bpm: bpm.value,
    chords: extractedChords.value,
    lyrics: parsedLyrics.value
  }
  
  emit('save', song)
  resetForm()
}

function handleClose() {
  resetForm()
  emit('close')
}

function getChordColor(chord) {
  if (!chord) return 'bg-gray-200 text-gray-500'
  if (chord.includes('m') && !chord.includes('maj')) return 'bg-amber-100 text-amber-600'
  if (chord.includes('7') || chord.includes('M7')) return 'bg-indigo-100 text-indigo-600'
  return 'bg-emerald-100 text-emerald-600'
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="visible" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="handleClose"></div>

        <div
          class="relative w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-3xl bg-[#e0e5ec] shadow-2xl flex flex-col">
          <header class="p-6 border-b border-gray-200 flex items-center justify-between shrink-0">
            <h3 class="text-xl font-bold text-gray-700">添加歌曲</h3>
            <button type="button"
              class="w-8 h-8 rounded-full bg-white/60 shadow-neu flex items-center justify-center hover:bg-white/80 transition-colors"
              @click="handleClose">
              <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </header>

          <main class="flex-1 overflow-y-auto p-6 space-y-6">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-600 mb-2">歌曲名称 *</label>
                <input type="text" v-model="title" placeholder="输入歌曲名称"
                  class="w-full px-4 py-3 rounded-xl bg-white/60 shadow-neu text-gray-700 placeholder-gray-400 outline-none focus:shadow-neu-inset transition-shadow" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-600 mb-2">歌手</label>
                <input type="text" v-model="artist" placeholder="输入歌手名称"
                  class="w-full px-4 py-3 rounded-xl bg-white/60 shadow-neu text-gray-700 placeholder-gray-400 outline-none focus:shadow-neu-inset transition-shadow" />
              </div>
            </div>

            <div class="grid grid-cols-3 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-600 mb-2">调性</label>
                <select v-model="key"
                  class="w-full px-4 py-3 rounded-xl bg-white/60 shadow-neu text-gray-700 outline-none focus:shadow-neu-inset transition-shadow appearance-none cursor-pointer">
                  <option v-for="k in keys" :key="k" :value="k">{{ k }}</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-600 mb-2">Capo</label>
                <select v-model="capo"
                  class="w-full px-4 py-3 rounded-xl bg-white/60 shadow-neu text-gray-700 outline-none focus:shadow-neu-inset transition-shadow appearance-none cursor-pointer">
                  <option v-for="n in 12" :key="n - 1" :value="n - 1">{{ n - 1 }}</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-600 mb-2">BPM</label>
                <input type="number" v-model.number="bpm" min="40" max="240"
                  class="w-full px-4 py-3 rounded-xl bg-white/60 shadow-neu text-gray-700 outline-none focus:shadow-neu-inset transition-shadow" />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-600 mb-2">歌词与和弦 *</label>
              <p class="text-xs text-gray-400 mb-2">格式：在歌词前用方括号标注和弦，如 [C]夜空中最亮的星</p>
              <textarea v-model="lyricsText" rows="8" placeholder="[C]夜空中最亮的星&#10;[G]能否听清&#10;[Am]那仰望的人&#10;[F]心底的孤独和叹息"
                class="w-full px-4 py-3 rounded-xl bg-white/60 shadow-neu text-gray-700 placeholder-gray-400 outline-none focus:shadow-neu-inset transition-shadow resize-none font-mono text-sm"></textarea>
            </div>

            <div v-if="parsedLyrics.length > 0" class="p-4 rounded-xl bg-white/40 shadow-neu">
              <h4 class="text-sm font-medium text-gray-600 mb-3">预览</h4>

              <div v-if="undefinedChords.length > 0" class="mb-4 p-3 rounded-lg bg-red-50 border border-red-200">
                <p class="text-sm text-red-600 font-medium mb-2">以下和弦未定义，请先在和弦库中添加：</p>
                <div class="flex flex-wrap gap-2">
                  <span v-for="chord in undefinedChords" :key="chord"
                    class="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-600">
                    {{ chord }}
                  </span>
                </div>
                <p class="text-xs text-red-500 mt-2">提示：点击左侧吉他图标进入和弦库添加这些和弦</p>
              </div>

              <div class="flex flex-wrap gap-2 mb-4">
                <span v-for="chord in extractedChords" :key="chord" :class="[
                    'px-3 py-1 rounded-full text-sm font-medium',
                    undefinedChords.includes(chord) ? 'bg-red-100 text-red-600' : getChordColor(chord)
                  ]">
                  {{ chord }}
                </span>
              </div>
              <div class="max-h-48 overflow-y-auto space-y-2">
                <div v-for="(line, index) in parsedLyrics.slice(0, 10)" :key="index"
                  class="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
                  <span v-if="line.chord" class="px-2 py-1 text-xs font-bold bg-emerald-100 text-emerald-600 rounded">
                    {{ line.chord }}
                  </span>
                  <span v-else class="w-8"></span>
                  <span class="text-sm text-gray-600">{{ line.text }}</span>
                </div>
                <div v-if="parsedLyrics.length > 10" class="text-center text-sm text-gray-400 py-2">
                  ...还有 {{ parsedLyrics.length - 10 }} 行歌词
                </div>
              </div>
            </div>
          </main>

          <footer class="p-6 border-t border-gray-200 flex items-center justify-end gap-4 shrink-0">
            <button type="button"
              class="px-6 py-3 rounded-xl text-gray-600 bg-white/60 shadow-neu hover:bg-white/80 transition-colors font-medium"
              @click="handleClose">
              取消
            </button>
            <button type="button" :disabled="!isValid" :class="[
                'px-6 py-3 rounded-xl font-medium transition-all',
                isValid 
                  ? 'bg-emerald-500 text-white shadow-neu hover:bg-emerald-600 active:scale-95' 
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              ]" @click="handleSave">
              保存歌曲
            </button>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from>div:last-child,
.modal-leave-to>div:last-child {
  transform: scale(0.95) translateY(20px);
}

select {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.75rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;
}
</style>
