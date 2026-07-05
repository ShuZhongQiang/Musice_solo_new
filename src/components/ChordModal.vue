<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { CHORD_LIBRARY, CHORD_TYPE } from '../composables/useAudio.js'
import GuitarFretboard from './GuitarFretboard.vue'

const stringLabels = ['6', '5', '4', '3', '2', '1']

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  editChord: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close', 'save'])

const form = reactive({
  name: '',
  displayName: '',
  type: CHORD_TYPE.MAJOR,
  intervals: [],
  notes: [],
  description: '',
  voicing: null
})

const fretboardRef = ref(null)

const errors = reactive({
  name: '',
  displayName: '',
  notes: ''
})

const showPreview = ref(false)

const chordTypes = [
  { value: CHORD_TYPE.MAJOR, label: '大三和弦', intervals: ['根音', '大三度', '纯五度'] },
  { value: CHORD_TYPE.MINOR, label: '小三和弦', intervals: ['根音', '小三度', '纯五度'] },
  { value: CHORD_TYPE.SEVENTH, label: '属七和弦', intervals: ['根音', '大三度', '纯五度', '小七度'] },
  { value: CHORD_TYPE.MAJOR_SEVENTH, label: '大七和弦', intervals: ['根音', '大三度', '纯五度', '大七度'] },
  { value: CHORD_TYPE.MINOR_SEVENTH, label: '小七和弦', intervals: ['根音', '小三度', '纯五度', '小七度'] },
  { value: CHORD_TYPE.DIMINISHED, label: '减三和弦', intervals: ['根音', '小三度', '减五度'] },
  { value: CHORD_TYPE.AUGMENTED, label: '增三和弦', intervals: ['根音', '大三度', '增五度'] },
  { value: CHORD_TYPE.SUSPENDED, label: '挂四和弦', intervals: ['根音', '纯四度', '纯五度'] }
]

const allChords = computed(() => {
  return CHORD_LIBRARY.map(chord => ({
    label: chord.displayName,
    value: chord.name
  }))
})

function getTypeLabel(type) {
  const found = chordTypes.find(t => t.value === type)
  return found ? found.label : type
}

watch(() => props.visible, (val) => {
  if (val) {
    if (props.editChord) {
      Object.assign(form, {
        name: props.editChord.name,
        displayName: props.editChord.displayName,
        type: props.editChord.type,
        intervals: [...props.editChord.intervals],
        notes: [...props.editChord.notes],
        description: props.editChord.description || '',
        voicing: props.editChord.voicing ? { ...props.editChord.voicing } : null
      })
    } else {
      resetForm()
    }
    showPreview.value = false
  }
})

watch(() => form.type, (val) => {
  const found = chordTypes.find(t => t.value === val)
  if (found) {
    form.intervals = [...found.intervals]
  }
})

function resetForm() {
  form.name = ''
  form.displayName = ''
  form.type = CHORD_TYPE.MAJOR
  form.intervals = ['根音', '大三度', '纯五度']
  form.notes = []
  form.description = ''
  form.voicing = null
  Object.keys(errors).forEach(key => errors[key] = '')
}

function validate() {
  let isValid = true
  
  if (!form.name.trim()) {
    errors.name = '请输入和弦名称'
    isValid = false
  } else if (CHORD_LIBRARY.some(c => c.name === form.name && c.name !== props.editChord?.name)) {
    errors.name = '和弦名称已存在'
    isValid = false
  } else {
    errors.name = ''
  }
  
  if (!form.displayName.trim()) {
    errors.displayName = '请输入显示名称'
    isValid = false
  } else {
    errors.displayName = ''
  }
  
  if (form.notes.length < 3) {
    errors.notes = '请至少添加3个音符'
    isValid = false
  } else {
    errors.notes = ''
  }
  
  return isValid
}

function selectChordTemplate(chordName) {
  const chord = CHORD_LIBRARY.find(c => c.name === chordName)
  if (chord) {
    form.displayName = chord.displayName
    form.type = chord.type
    form.intervals = [...chord.intervals]
    form.notes = [...chord.notes]
    form.description = chord.description
    form.voicing = chord.voicing ? { ...chord.voicing } : null
  }
}

function handleSave() {
  if (validate()) {
    let voicing = form.voicing
    if (!voicing && fretboardRef.value) {
      voicing = fretboardRef.value.getEditorVoicing()
    }
    const newChord = {
      name: form.name.trim(),
      displayName: form.displayName.trim(),
      type: form.type,
      typeLabel: getTypeLabel(form.type),
      intervals: [...form.intervals],
      notes: [...form.notes],
      range: {
        min: form.notes.length > 0 ? form.notes[0] : 'C2',
        max: form.notes.length > 0 ? form.notes[form.notes.length - 1] : 'C5'
      },
      description: form.description.trim(),
      color: getColorByType(form.type),
      voicing: voicing
    }
    emit('save', newChord)
    resetForm()
  }
}

function toggleStringStatus(stringIndex) {
  if (!form.voicing) {
    form.voicing = {
      baseFret: 1,
      frets: Array(6).fill(-1),
      fingers: Array(6).fill(0),
      barre: null
    }
  }
  const current = form.voicing.frets[stringIndex]
  if (current === -1) {
    form.voicing.frets[stringIndex] = 0
  } else if (current === 0) {
    form.voicing.frets[stringIndex] = -1
  } else {
    form.voicing.frets[stringIndex] = -1
  }
}

function getVoicingStatusText(labelIndex) {
  if (!form.voicing) return stringLabels[labelIndex]
  const stringIndex = 5 - labelIndex
  const fret = form.voicing.frets[stringIndex]
  if (fret === -1) return 'X'
  if (fret === 0) return 'O'
  return stringLabels[labelIndex]
}

function getVoicingStatusClass(labelIndex) {
  if (!form.voicing) return 'bg-gray-100 text-gray-600 hover:bg-gray-200'
  const stringIndex = 5 - labelIndex
  const fret = form.voicing.frets[stringIndex]
  if (fret === -1) return 'bg-red-100 text-red-600 hover:bg-red-200'
  if (fret === 0) return 'bg-green-100 text-green-600 hover:bg-green-200'
  return 'bg-blue-100 text-blue-600 hover:bg-blue-200'
}

function getColorByType(type) {
  const colors = {
    [CHORD_TYPE.MAJOR]: '#10b981',
    [CHORD_TYPE.MINOR]: '#f59e0b',
    [CHORD_TYPE.SEVENTH]: '#ef4444',
    [CHORD_TYPE.MAJOR_SEVENTH]: '#3b82f6',
    [CHORD_TYPE.MINOR_SEVENTH]: '#8b5cf6',
    [CHORD_TYPE.DIMINISHED]: '#6b7280',
    [CHORD_TYPE.AUGMENTED]: '#ec4899',
    [CHORD_TYPE.SUSPENDED]: '#06b6d4'
  }
  return colors[type] || '#10b981'
}

function handleClose() {
  resetForm()
  emit('close')
}

function togglePreview() {
  showPreview.value = !showPreview.value
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="visible" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="handleClose"></div>
        
        <div class="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div class="flex items-center justify-between px-6 py-4 bg-gray-50 border-b border-gray-100">
            <h2 class="text-xl font-bold text-gray-700">{{ editChord ? '编辑和弦' : '自定义和弦' }}</h2>
            <button 
              class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
              @click="handleClose"
            >
              <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div class="p-6 max-h-[70vh] overflow-y-auto">
            <div class="space-y-5">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  和弦名称 <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="form.name"
                  type="text"
                  class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                  placeholder="例如: C, Dm, G7"
                />
                <p v-if="errors.name" class="mt-1 text-sm text-red-500">{{ errors.name }}</p>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  显示名称 <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="form.displayName"
                  type="text"
                  class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                  placeholder="例如: C大三和弦"
                />
                <p v-if="errors.displayName" class="mt-1 text-sm text-red-500">{{ errors.displayName }}</p>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">和弦类型</label>
                <select
                  v-model="form.type"
                  class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                >
                  <option v-for="type in chordTypes" :key="type.value" :value="type.value">
                    {{ type.label }}
                  </option>
                </select>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">音程结构</label>
                <div class="flex flex-wrap gap-2">
                  <span 
                    v-for="(interval, index) in form.intervals" 
                    :key="index"
                    class="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-sm font-medium"
                  >
                    {{ interval }}
                  </span>
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  组成音符 <span class="text-red-500">*</span>
                </label>
                <div class="flex items-center gap-2 mb-3">
                  <button
                    v-for="(label, index) in stringLabels"
                    :key="index"
                    class="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all"
                    :class="getVoicingStatusClass(index)"
                    @click="toggleStringStatus(5 - index)"
                  >
                    {{ getVoicingStatusText(index) }}
                  </button>
                </div>
                <GuitarFretboard
                  ref="fretboardRef"
                  v-model="form.notes"
                  mode="editor"
                  :voicing="form.voicing"
                  :frets="12"
                />
                <p v-if="errors.notes" class="mt-1 text-sm text-red-500">{{ errors.notes }}</p>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">和弦描述</label>
                <textarea
                  v-model="form.description"
                  rows="3"
                  class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all resize-none"
                  placeholder="描述这个和弦的特点和用途..."
                ></textarea>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">快速选择模板</label>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="chord in allChords"
                    :key="chord.value"
                    class="px-3 py-1 text-sm bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors"
                    @click="selectChordTemplate(chord.value)"
                  >
                    {{ chord.label }}
                  </button>
                </div>
              </div>
              
              <div v-if="showPreview" class="p-4 bg-gray-50 rounded-xl">
                <h3 class="text-sm font-medium text-gray-700 mb-3">和弦预览</h3>
                <div class="flex items-center gap-4">
                  <div 
                    class="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                    :style="{ backgroundColor: getColorByType(form.type) }"
                  >
                    {{ form.displayName || form.name }}
                  </div>
                  <div class="flex-1">
                    <p class="text-sm text-gray-600">{{ getTypeLabel(form.type) }}</p>
                    <p class="text-sm text-gray-500 mt-1">{{ form.notes.join(' - ') }}</p>
                  </div>
                </div>
                <p v-if="form.description" class="mt-3 text-sm text-gray-500">{{ form.description }}</p>
              </div>
            </div>
          </div>
          
          <div class="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-100">
            <button
              class="px-5 py-2 text-gray-600 font-medium hover:bg-gray-200 rounded-xl transition-colors"
              @click="handleClose"
            >
              取消
            </button>
            <button
              class="px-5 py-2 text-sm font-medium rounded-xl transition-colors"
              :class="showPreview ? 'bg-gray-200 text-gray-600 hover:bg-gray-300' : 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200'"
              @click="togglePreview"
            >
              {{ showPreview ? '编辑' : '预览' }}
            </button>
            <button
              class="px-5 py-2 bg-emerald-500 text-white font-medium rounded-xl hover:bg-emerald-600 transition-colors"
              @click="handleSave"
            >
              {{ editChord ? '保存修改' : '保存和弦' }}
            </button>
          </div>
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

.modal-enter-from .relative,
.modal-leave-to .relative {
  transform: scale(0.95) translateY(20px);
}

.modal-enter-active .relative,
.modal-leave-active .relative {
  transition: transform 0.3s ease;
}
</style>