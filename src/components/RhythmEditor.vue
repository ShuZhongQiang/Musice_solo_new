<script setup>
import { ref, reactive, computed, watch } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  editPattern: {
    type: Object,
    default: null
  },
  patterns: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['close', 'save', 'delete'])

const form = reactive({
  id: null,
  name: '',
  beatsPerLoop: 4,
  steps: []
})

const errors = reactive({
  name: '',
  steps: ''
})

const stringOptions = [
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5' },
  { value: 6, label: '6' }
]

const directionOptions = [
  { value: 'down', label: '下扫' },
  { value: 'up', label: '上扫' },
  { value: 'pluck', label: '分解' }
]

const selectedStrings = ref([])

const isCustomPattern = computed(() => {
  return form.id !== null && form.id > 100
})

function cloneSteps(steps) {
  return steps.map(step => ({
    ...step,
    strings: [...step.strings]
  }))
}

watch(() => props.visible, (val) => {
  if (val) {
    if (props.editPattern) {
      Object.assign(form, {
        id: props.editPattern.id,
        name: props.editPattern.name,
        beatsPerLoop: props.editPattern.beatsPerLoop,
        steps: cloneSteps(props.editPattern.steps)
      })
    } else {
      resetForm()
    }
  }
})

function resetForm() {
  form.id = null
  form.name = ''
  form.beatsPerLoop = 4
  form.steps = [
    { time: 0, strings: [5], velocity: 0.9, duration: 0.4, isMute: false, direction: 'pluck' },
    { time: 0.5, strings: [3], velocity: 0.75, duration: 0.4, isMute: false, direction: 'pluck' },
    { time: 1.0, strings: [2], velocity: 0.8, duration: 0.4, isMute: false, direction: 'pluck' },
    { time: 1.5, strings: [3], velocity: 0.75, duration: 0.4, isMute: false, direction: 'pluck' },
    { time: 2.0, strings: [1], velocity: 0.9, duration: 0.4, isMute: false, direction: 'pluck' },
    { time: 2.5, strings: [3], velocity: 0.75, duration: 0.4, isMute: false, direction: 'pluck' },
    { time: 3.0, strings: [2], velocity: 0.8, duration: 0.4, isMute: false, direction: 'pluck' },
    { time: 3.5, strings: [3], velocity: 0.75, duration: 0.4, isMute: false, direction: 'pluck' }
  ]
  Object.keys(errors).forEach(key => errors[key] = '')
}

function validate() {
  let isValid = true

  if (!form.name.trim()) {
    errors.name = '请输入节奏型名称'
    isValid = false
  } else if (props.patterns.some(p => p.name === form.name && p.id !== form.id)) {
    errors.name = '节奏型名称已存在'
    isValid = false
  } else {
    errors.name = ''
  }

  if (form.steps.length === 0) {
    errors.steps = '请至少添加一个步骤'
    isValid = false
  } else {
    errors.steps = ''
  }

  return isValid
}

function addStep() {
  const lastTime = form.steps.length > 0 
    ? form.steps[form.steps.length - 1].time 
    : 0
  form.steps.push({
    time: lastTime + 0.5,
    strings: [5],
    velocity: 0.8,
    duration: 0.4,
    isMute: false,
    direction: 'pluck'
  })
  sortSteps()
}

function removeStep(index) {
  form.steps.splice(index, 1)
}

function sortSteps() {
  form.steps.sort((a, b) => a.time - b.time)
}

function toggleString(step, string) {
  const index = step.strings.indexOf(string)
  if (index > -1) {
    step.strings.splice(index, 1)
  } else {
    step.strings.push(string)
    step.strings.sort((a, b) => b - a)
  }
}

function isStringSelected(step, string) {
  return step.strings.indexOf(string) > -1
}

function handleSave() {
  if (validate()) {
    const newPattern = {
      id: form.id || Date.now(),
      name: form.name.trim(),
      beatsPerLoop: form.beatsPerLoop,
      steps: cloneSteps(form.steps)
    }
    emit('save', newPattern)
    resetForm()
  }
}

function handleDelete() {
  if (isCustomPattern.value && form.id) {
    emit('delete', form.id)
    resetForm()
  }
}

function handleClose() {
  resetForm()
  emit('close')
}

function exportJson() {
  const data = JSON.stringify(form, null, 2)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `rhythm-${form.name || 'custom'}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function importJson(event) {
  const file = event.target.files[0]
  if (!file) return
  
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result)
      if (data.name && data.beatsPerLoop !== undefined && Array.isArray(data.steps)) {
        form.name = data.name
        form.beatsPerLoop = data.beatsPerLoop
        form.steps = cloneSteps(data.steps)
        errors.name = ''
        errors.steps = ''
      }
    } catch (err) {
      errors.steps = '导入失败：无效的JSON格式'
    }
  }
  reader.readAsText(file)
}

function getStepTimeLabel(time) {
  const beat = Math.floor(time)
  const sub = (time - beat) * 4
  if (sub === 0) return `${beat + 1}`
  if (sub === 1) return `${beat + 1}.25`
  if (sub === 2) return `${beat + 1}.5`
  if (sub === 3) return `${beat + 1}.75`
  return time.toFixed(2)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="visible" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="handleClose"></div>

        <div
          class="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
          <div class="flex items-center justify-between px-6 py-4 bg-gray-50 border-b border-gray-100 shrink-0">
            <h2 class="text-xl font-bold text-gray-700">{{ editPattern ? '编辑节奏型' : '自定义节奏型' }}</h2>
            <div class="flex items-center gap-2">
              <button class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
                title="导出JSON" @click="exportJson">
                <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M14 4h6v6M20 4l-8 8M2 14v4a2 2 0 002 2h16a2 2 0 002-2v-4" />
                </svg>
              </button>
              <label
                class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors cursor-pointer"
                title="导入JSON">
                <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 2v12m0 0l-4-4m4 4l4-4M2 14v4a2 2 0 002 2h16a2 2 0 002-2v-4" />
                </svg>
                <input type="file" accept=".json" class="hidden" @change="importJson" />
              </label>
              <button v-if="isCustomPattern"
                class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-red-100 transition-colors text-red-500"
                title="删除" @click="handleDelete">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
              <button class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
                @click="handleClose">
                <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div class="flex-1 overflow-y-auto p-6">
            <div class="space-y-5">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  节奏型名称 <span class="text-red-500">*</span>
                </label>
                <input v-model="form.name" type="text"
                  class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                  placeholder="例如: 分解, 扫弦, 切音" />
                <p v-if="errors.name" class="mt-1 text-sm text-red-500">{{ errors.name }}</p>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">循环拍数</label>
                <div class="flex items-center gap-3">
                  <button
                    class="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-600"
                    @click="form.beatsPerLoop = Math.max(1, form.beatsPerLoop - 1)">
                    −
                  </button>
                  <div class="flex-1 text-center">
                    <span class="text-2xl font-bold text-gray-700">{{ form.beatsPerLoop }}</span>
                    <span class="text-gray-500 ml-2">拍</span>
                  </div>
                  <button
                    class="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-600"
                    @click="form.beatsPerLoop = Math.min(16, form.beatsPerLoop + 1)">
                    +
                  </button>
                </div>
                <div class="mt-2 flex items-center justify-center gap-1">
                  <div v-for="i in form.beatsPerLoop" :key="i" class="w-3 h-3 rounded-full"
                    :class="i % 2 === 1 ? 'bg-emerald-500' : 'bg-gray-300'"></div>
                </div>
              </div>

              <div>
                <div class="flex items-center justify-between mb-3">
                  <label class="block text-sm font-medium text-gray-700">节奏步骤</label>
                  <button
                    class="px-3 py-1 text-sm bg-emerald-100 text-emerald-600 rounded-lg hover:bg-emerald-200 transition-colors flex items-center gap-1"
                    @click="addStep">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                    </svg>
                    添加步骤
                  </button>
                </div>

                <div class="space-y-3">
                  <div v-for="(step, index) in form.steps" :key="index"
                    class="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div class="flex items-center justify-between mb-3">
                      <div class="flex items-center gap-2">
                        <span
                          class="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold">
                          {{ index + 1 }}
                        </span>
                        <span class="text-sm font-medium text-gray-600">时间: {{ getStepTimeLabel(step.time) }} 拍</span>
                      </div>
                      <button
                        class="w-6 h-6 rounded-full hover:bg-red-100 text-gray-400 hover:text-red-500 flex items-center justify-center"
                        @click="removeStep(index)">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                      <div>
                        <label class="block text-xs text-gray-500 mb-1">时间位置 (拍)</label>
                        <input v-model.number="step.time" type="number" step="0.25" min="0" :max="form.beatsPerLoop"
                          class="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
                          @blur="sortSteps" />
                      </div>

                      <div>
                        <label class="block text-xs text-gray-500 mb-1">拨弦方向</label>
                        <select v-model="step.direction"
                          class="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-emerald-500 outline-none">
                          <option v-for="dir in directionOptions" :key="dir.value" :value="dir.value">
                            {{ dir.label }}
                          </option>
                        </select>
                      </div>

                      <div>
                        <label class="block text-xs text-gray-500 mb-1">力度 (0-1)</label>
                        <input v-model.number="step.velocity" type="range" min="0.1" max="1" step="0.05"
                          class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-500" />
                        <div class="flex justify-between text-xs text-gray-400 mt-1">
                          <span>0.1</span>
                          <span class="text-emerald-600 font-medium">{{ step.velocity.toFixed(2) }}</span>
                          <span>1.0</span>
                        </div>
                      </div>

                      <div>
                        <label class="block text-xs text-gray-500 mb-1">持续时间 (拍)</label>
                        <input v-model.number="step.duration" type="range" min="0.1" max="2" step="0.1"
                          class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-500" />
                        <div class="flex justify-between text-xs text-gray-400 mt-1">
                          <span>0.1</span>
                          <span class="text-emerald-600 font-medium">{{ step.duration.toFixed(1) }}</span>
                          <span>2.0</span>
                        </div>
                      </div>

                      <div class="col-span-2">
                        <label class="block text-xs text-gray-500 mb-2">拨动的弦 (点击选择)</label>
                        <div class="flex items-center justify-center gap-2">
                          <button v-for="string in stringOptions" :key="string.value"
                            class="w-10 h-10 rounded-lg font-bold text-lg transition-all" :class="isStringSelected(step, string.value) 
                              ? 'bg-emerald-500 text-white shadow-lg' 
                              : 'bg-gray-200 text-gray-600 hover:bg-gray-300'"
                            @click="toggleString(step, string.value)">
                            {{ string.label }}
                          </button>
                        </div>
                      </div>

                      <div class="col-span-2">
                        <label class="flex items-center gap-2 cursor-pointer">
                          <input v-model="step.isMute" type="checkbox"
                            class="w-4 h-4 text-emerald-500 border-gray-300 rounded focus:ring-emerald-500" />
                          <span class="text-sm text-gray-600">切音 (Mute)</span>
                          <span v-if="step.isMute" class="text-xs text-red-500">声音短促，产生切音效果</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <p v-if="errors.steps" class="mt-2 text-sm text-red-500">{{ errors.steps }}</p>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-100 shrink-0">
            <button class="px-5 py-2 text-gray-600 font-medium hover:bg-gray-200 rounded-xl transition-colors"
              @click="handleClose">
              取消
            </button>
            <button
              class="px-5 py-2 bg-emerald-500 text-white font-medium rounded-xl hover:bg-emerald-600 transition-colors"
              @click="handleSave">
              {{ editPattern ? '保存修改' : '保存节奏型' }}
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
