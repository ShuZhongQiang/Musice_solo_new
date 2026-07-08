<script setup>
import { onMounted, onUnmounted, ref, watch, computed } from 'vue'
import { useAudio, CHORD_LIBRARY } from './composables/useAudio.js'
import { addUserSong } from './utils/songUtils.js'
import { chordToStringNotes } from './utils/noteUtils.js'
import ChordPad from './components/ChordPad.vue'
import StrumPicker from './components/StrumPicker.vue'
import RhythmSelector from './components/RhythmSelector.vue'
import ChordModal from './components/ChordModal.vue'
import ChordDiagram from './components/ChordDiagram.vue'
import RhythmEditor from './components/RhythmEditor.vue'
import SongLibrary from './components/SongLibrary.vue'
import LyricsDisplay from './components/LyricsDisplay.vue'
import AddSongModal from './components/AddSongModal.vue'
import StringPad from './components/StringPad.vue'

const {
  isLoading,
  isReady,
  loadInstrument,
  playChord,
  playStringNote,
  stopStringNote,
  stopAllStringNotes,
  playRhythm,
  startRhythmLoop,
  stopRhythmLoop,
  setRhythmChord,
  setRhythmPattern,
  setRhythmBpm,
  registerChord,
  RHYTHM_PATTERNS,
  addPattern,
  removePattern,
  isDefaultPattern,
  DEFAULT_PATTERNS
} = useAudio()

const MODE_FREE = 'free'
const MODE_SCORE = 'score'
const MODE_LIBRARY = 'library'
const MODE_STRINGS = 'strings'

const currentMode = ref(MODE_FREE)
const currentChord = ref('C')
const isLooping = ref(false)
const rhythm = ref(1)
const bpm = ref(80)
const chordPadRef = ref(null)
const strumPickerRef = ref(null)
const isSpacePressed = ref(false)
const showChordModal = ref(false)
const editChordData = ref(null)
const showRhythmEditor = ref(false)
const editRhythmData = ref(null)
const showAddSongModal = ref(false)

const currentSong = ref(null)
const lyricsIndex = ref(0)
const isChordError = ref(false)

const CUSTOM_PATTERNS_KEY = 'airsing_custom_patterns'

const customChords = ref({})
CHORD_LIBRARY.forEach(chord => {
  customChords.value[chord.name] = chord
})

const availableChords = ref(Object.keys(customChords.value))

const stringNotes = computed(() => {
  return chordToStringNotes(currentChord.value, Object.values(customChords.value))
})

const activeStringNoteKeys = ref({})

const songChords = computed(() => {
  if (!currentSong.value) return []
  return currentSong.value.chords
})

const formattedSongChords = computed(() => {
  if (songChords.value.length === 0) return [['Am', 'Em', 'C'], ['F', 'Em7', 'G'], ['Bm', 'D/#F', 'D']]
  const result = []
  for (let i = 0; i < songChords.value.length; i += 3) {
    result.push(songChords.value.slice(i, i + 3))
  }
  while (result.length < 3) {
    result.push([])
  }
  return result
})

const LONG_PRESS_MS = 500
let spacePressTimer = null
let spaceLongPressFired = false

function loadCustomPatterns() {
  try {
    const stored = localStorage.getItem(CUSTOM_PATTERNS_KEY)
    if (stored) {
      const patterns = JSON.parse(stored)
      patterns.forEach(pattern => {
        addPattern(pattern)
      })
    }
  } catch (e) {
    console.error('加载自定义节奏型失败:', e)
  }
}

function saveCustomPatterns() {
  try {
    const customPatterns = RHYTHM_PATTERNS.value.filter(p => !isDefaultPattern(p.id))
    localStorage.setItem(CUSTOM_PATTERNS_KEY, JSON.stringify(customPatterns))
  } catch (e) {
    console.error('保存自定义节奏型失败:', e)
  }
}

watch(RHYTHM_PATTERNS, () => {
  saveCustomPatterns()
}, { deep: true })

watch(currentSong, (newSong) => {
  if (newSong) {
    lyricsIndex.value = 0
    bpm.value = newSong.bpm || 80
    if (newSong.chords.length > 0) {
      currentChord.value = newSong.chords[0]
    }
  }
})

onMounted(() => {
  loadInstrument()
  loadCustomPatterns()
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)
  if (spacePressTimer) {
    clearTimeout(spacePressTimer)
  }
})

function switchMode(mode) {
  stopRhythmLoop()
  isLooping.value = false
  
  if (currentMode.value === MODE_STRINGS) {
    stopAllStringNotes()
    activeStringNoteKeys.value = {}
  }
  
  currentMode.value = mode
  if (mode === MODE_FREE || mode === MODE_STRINGS) {
    currentSong.value = null
    lyricsIndex.value = 0
    currentChord.value = 'C'
    bpm.value = 80
  }
}

function openLibrary() {
  switchMode(MODE_LIBRARY)
}

function selectSong(song) {
  currentSong.value = song
  switchMode(MODE_SCORE)
}

function handleAddSong() {
  showAddSongModal.value = true
}

function saveSong(song) {
  addUserSong(song)
  showAddSongModal.value = false
  selectSong({ ...song, id: 'user-' + Date.now() })
}

function resetScore() {
  lyricsIndex.value = 0
  if (currentSong.value && currentSong.value.chords.length > 0) {
    currentChord.value = currentSong.value.chords[0]
  }
}

function onSelectChord(name) {
  currentChord.value = name
  if (isLooping.value) {
    setRhythmChord(name)
  }
}

function getExpectedChord() {
  if (!currentSong.value || lyricsIndex.value >= currentSong.value.lyrics.length) {
    return null
  }
  return currentSong.value.lyrics[lyricsIndex.value].chord
}

function onStrum() {
  if (currentMode.value === MODE_SCORE) {
    handleScoreStrum()
  } else if (currentMode.value === MODE_FREE) {
    playRhythm(currentChord.value, rhythm.value, bpm.value)
  }
}

function onPlayString({ stringIndex }) {
  if (currentMode.value !== MODE_STRINGS) return
  
  const note = stringNotes.value[stringIndex]
  if (note) {
    const result = playStringNote(note, 3.0)
    if (result && result.noteKey) {
      activeStringNoteKeys.value[stringIndex] = result.noteKey
    }
  }
}

function onStopString({ stringIndex }) {
  if (currentMode.value !== MODE_STRINGS) return
  
  const noteKey = activeStringNoteKeys.value[stringIndex]
  if (noteKey) {
    stopStringNote(noteKey)
    delete activeStringNoteKeys.value[stringIndex]
  }
}

function handleScoreStrum() {
  const expectedChord = getExpectedChord()
  
  if (!expectedChord) {
    playRhythm(currentChord.value, rhythm.value, bpm.value)
    return
  }

  if (currentChord.value === expectedChord) {
    playRhythm(currentChord.value, rhythm.value, bpm.value)
    isChordError.value = false
    lyricsIndex.value++
  } else {
    playRhythm(currentChord.value, rhythm.value, bpm.value)
    isChordError.value = true
    setTimeout(() => {
      isChordError.value = false
    }, 500)
  }
}

function onStrumStart() {
  isLooping.value = true
  
  if (currentMode.value === MODE_SCORE) {
    const expectedChord = getExpectedChord()
    if (expectedChord && currentChord.value !== expectedChord) {
      isChordError.value = true
      setTimeout(() => {
        isChordError.value = false
      }, 500)
    }
  }
  
  startRhythmLoop(currentChord.value, rhythm.value, bpm.value)
}

function onStrumStop() {
  isLooping.value = false
  stopRhythmLoop()
}

function onChangeRhythm(rhythmId) {
  rhythm.value = rhythmId
  if (isLooping.value) {
    setRhythmPattern(rhythmId)
  }
}

function increaseBpm() {
  bpm.value = Math.min(bpm.value + 4, 240)
  if (isLooping.value) {
    setRhythmBpm(bpm.value)
  }
}

function decreaseBpm() {
  bpm.value = Math.max(bpm.value - 4, 40)
  if (isLooping.value) {
    setRhythmBpm(bpm.value)
  }
}

function openChordModal(chord = null) {
  editChordData.value = chord
  showChordModal.value = true
}

function onEditChord(chordName) {
  const chord = CHORD_LIBRARY.find(c => c.name === chordName)
  if (chord) {
    openChordModal(chord)
  }
}

function closeChordModal() {
  showChordModal.value = false
  editChordData.value = null
}

function openRhythmEditor(pattern = null) {
  editRhythmData.value = pattern
  showRhythmEditor.value = true
}

function closeRhythmEditor() {
  showRhythmEditor.value = false
  editRhythmData.value = null
}

function saveRhythm(newPattern) {
  if (isDefaultPattern(newPattern.id)) {
    newPattern = {
      ...newPattern,
      id: Date.now()
    }
  }
  addPattern(newPattern)
  if (isLooping.value && rhythm.value === newPattern.id) {
    setRhythmPattern(newPattern.id)
  }
  closeRhythmEditor()
}

function deleteRhythm(patternId) {
  removePattern(patternId)
  if (rhythm.value === patternId) {
    rhythm.value = DEFAULT_PATTERNS[0].id
    if (isLooping.value) {
      setRhythmPattern(rhythm.value)
    }
  }
  closeRhythmEditor()
}

function saveChord(newChord) {
  customChords.value[newChord.name] = {
    ...newChord,
    voicing: newChord.voicing || null
  }
  registerChord(newChord.name, newChord.notes, newChord.voicing)
  availableChords.value = Object.keys(customChords.value)
  closeChordModal()
}

function handleKeyDown(e) {
  if (currentMode.value === MODE_LIBRARY) return
  
  if (e.key >= '1' && e.key <= '9') {
    const index = parseInt(e.key) - 1
    if (chordPadRef.value) {
      const chord = chordPadRef.value.getChordByIndex(index)
      if (chord) {
        onSelectChord(chord)
      }
    }
  } else if (e.code === 'Space') {
    if (currentMode.value === MODE_STRINGS) return
    e.preventDefault()
    if (isSpacePressed.value) return

    isSpacePressed.value = true
    spaceLongPressFired = false

    spacePressTimer = setTimeout(() => {
      spaceLongPressFired = true
      onStrumStart()
    }, LONG_PRESS_MS)
  }
}

function handleKeyUp(e) {
  if (currentMode.value === MODE_LIBRARY) return
  
  if (e.code === 'Space') {
    if (currentMode.value === MODE_STRINGS) return
    e.preventDefault()

    if (spacePressTimer) {
      clearTimeout(spacePressTimer)
      spacePressTimer = null
    }

    if (spaceLongPressFired) {
      onStrumStop()
    } else {
      onStrum()
    }

    isSpacePressed.value = false
  }
}
</script>

<template>
  <div class="h-screen w-screen overflow-hidden bg-neu-bg flex flex-col" style="background-color: #e0e5ec">
    <template v-if="currentMode === MODE_LIBRARY">
      <SongLibrary @select-song="selectSong" @add-song="handleAddSong" />
    </template>

    <template v-else>
      <header class="flex items-center justify-between px-8 py-4 shrink-0">
        <div class="flex items-center gap-4">
          <button type="button" class="p-2 rounded-full hover:bg-white/40 transition-colors" @click="openLibrary">
            <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 class="text-2xl font-bold text-gray-700">
            {{ currentMode === MODE_SCORE && currentSong ? currentSong.title : '余音绕梁' }}
          </h1>
        </div>

        <div class="flex items-center gap-4">
          <div class="flex items-center gap-1 bg-white/40 rounded-full p-1 shadow-neu">
            <button type="button" :class="[
                'px-3 py-2 rounded-full text-sm font-medium transition-all',
                currentMode === MODE_FREE 
                  ? 'bg-emerald-500 text-white shadow-neu-inset' 
                  : 'text-gray-600 hover:bg-white/60'
              ]" @click="switchMode(MODE_FREE)">
              自由弹唱
            </button>
            <button type="button" :class="[
                'px-3 py-2 rounded-full text-sm font-medium transition-all',
                currentMode === MODE_SCORE 
                  ? 'bg-emerald-500 text-white shadow-neu-inset' 
                  : 'text-gray-600 hover:bg-white/60'
              ]" @click="openLibrary">
              跟谱弹唱
            </button>
            <button type="button" :class="[
                'px-3 py-2 rounded-full text-sm font-medium transition-all',
                currentMode === MODE_STRINGS 
                  ? 'bg-emerald-500 text-white shadow-neu-inset' 
                  : 'text-gray-600 hover:bg-white/60'
              ]" @click="switchMode(MODE_STRINGS)">
              手动按弦
            </button>
          </div>

          <div v-if="currentMode === MODE_SCORE" class="flex items-center gap-2">
            <span class="text-gray-500 text-sm">进度:</span>
            <div class="w-32 h-2 bg-white/40 rounded-full overflow-hidden shadow-neu-inset">
              <div class="h-full bg-emerald-500 transition-all duration-300"
                :style="{ width: `${currentSong ? (lyricsIndex / currentSong.lyrics.length) * 100 : 0}%` }"></div>
            </div>
            <button type="button"
              class="w-7 h-7 rounded-full text-gray-500 hover:bg-white/60 active:scale-95 shadow-neu flex items-center justify-center"
              @click="resetScore" title="重新开始">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>

          <div v-if="currentMode === MODE_FREE || currentMode === MODE_STRINGS" class="flex items-center gap-2">
            <span class="text-gray-500">当前和弦:</span>
            <span class="text-2xl font-bold text-emerald-500">{{ currentChord }}</span>
          </div>

          <div class="flex items-center gap-1 bg-white/40 rounded-full px-2 py-1 shadow-neu">
            <button type="button" class="w-7 h-7 rounded-full text-gray-600 hover:bg-white/60 active:scale-95"
              @click="decreaseBpm">−</button>
            <span class="text-sm font-medium text-gray-600 w-12 text-center">BPM {{ bpm }}</span>
            <button type="button" class="w-7 h-7 rounded-full text-gray-600 hover:bg-white/60 active:scale-95"
              @click="increaseBpm">+</button>
          </div>
          <span v-if="isLoading" class="text-sm text-gray-400">加载中…</span>
          <span v-else-if="isReady" class="text-sm text-emerald-500">就绪</span>
        </div>
      </header>

      <main class="flex-1 flex overflow-hidden">
        <section class="w-2/5 w-[400px] p-4">
          <div class="guitar-shape h-full p-4 shadow-neu relative">
            <div class="flex items-center justify-end mb-2 h-16 w-full">
              <button class="guitar-icon-btn" @click="openChordModal()">
                <img src="./assets/icon.svg" class="guitar-icon" />
              </button>
            </div>
            <ChordPad ref="chordPadRef" :chords="currentMode === MODE_SCORE ? formattedSongChords : undefined"
              :active-chord="currentChord" :available-chords="availableChords" @select-chord="onSelectChord"
              @edit-chord="onEditChord" />
          </div>
        </section>

        <section class="w-full h-full flex flex-col p-4">
          <div class="flex-1 rounded-3xl p-6 shadow-neu bg-white/50 overflow-hidden">
            <LyricsDisplay v-if="currentMode === MODE_SCORE && currentSong" :lyrics="currentSong.lyrics"
              :current-index="lyricsIndex" :is-error="isChordError" />
            <ChordDiagram v-else :chord-name="currentChord" :custom-chords="customChords" />
          </div>

          <div class="shrink-0 mt-4 rounded-3xl p-4 shadow-neu bg-white/50">
            <div v-if="currentMode === MODE_STRINGS" class="flex items-center justify-center">
              <StringPad :string-notes="stringNotes" :is-enabled="isReady" @play-string="onPlayString" @stop-string="onStopString" />
            </div>
            <div v-else class="flex items-center justify-center gap-6">
              <RhythmSelector :model-value="rhythm" :patterns="RHYTHM_PATTERNS.value" 
                @change-rhythm="onChangeRhythm" @edit-rhythm="openRhythmEditor" @add-rhythm="openRhythmEditor" />
              <div class="w-px h-16 bg-gray-300"></div>
              <StrumPicker ref="strumPickerRef" :pressed="isSpacePressed" 
                @strum="onStrum" @strum-start="onStrumStart" @strum-stop="onStrumStop" />
            </div>
          </div>
        </section>
      </main>
    </template>

    <ChordModal :visible="showChordModal" :edit-chord="editChordData" @close="closeChordModal" @save="saveChord" />
    <RhythmEditor :visible="showRhythmEditor" :edit-pattern="editRhythmData" :patterns="RHYTHM_PATTERNS.value"
      @close="closeRhythmEditor" @save="saveRhythm" @delete="deleteRhythm" />
    <AddSongModal :visible="showAddSongModal" @close="showAddSongModal = false" @save="saveSong" />
  </div>
</template>

<style scoped>
.guitar-shape {
  border-radius: 139px 16px 16px 16px;
  background-color: #e0e5ec;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}

.guitar-icon-btn {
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
  padding: 0;
  transition: all 0.15s ease;
}

.guitar-icon-btn:hover {
  transform: scale(1.05);
}

.guitar-icon-btn:active {
  box-shadow: inset 2px 2px 4px #bebebe, inset -2px -2px 4px #ffffff;
  transform: scale(0.95);
}

.guitar-icon {
  width: 20px;
  height: 20px;
  opacity: 0.7;
}

.guitar-shape :deep(.h-full) {
  height: auto;
  flex: 1;
}

@media (max-width: 768px) {
  .guitar-shape {
    border-radius: clamp(60px, 20vw, 139px) 16px 16px 16px;
  }

  .guitar-icon-btn {
    width: 36px;
    height: 36px;
  }

  .guitar-icon {
    width: 18px;
    height: 18px;
  }
}

@media (max-width: 480px) {
  .guitar-shape {
    border-radius: clamp(40px, 15vw, 139px) 8px 8px 8px;
  }

  .guitar-icon-btn {
    width: 32px;
    height: 32px;
  }

  .guitar-icon {
    width: 16px;
    height: 16px;
  }
}
</style>
