<script setup>
import { ref } from 'vue'

const emit = defineEmits(['strum', 'strum-start', 'strum-stop'])

const LONG_PRESS_MS = 500
const ANIMATION_DURATION_MS = 150

const isPressed = ref(false)
const isLongPress = ref(false)
const hasMovedUp = ref(false)
let pressTimer = null
let returnTimer = null
let longPressFired = false

function startPress(e) {
  if (e.cancelable) e.preventDefault()
  if (isPressed.value) return

  isPressed.value = true
  longPressFired = false
  hasMovedUp.value = true

  pressTimer = setTimeout(() => {
    longPressFired = true
    isLongPress.value = true
    emit('strum-start')
  }, LONG_PRESS_MS)
}

function endPress(e) {
  if (e.cancelable) e.preventDefault()

  if (pressTimer) {
    clearTimeout(pressTimer)
    pressTimer = null
  }

  if (isLongPress.value) {
    emit('strum-stop')
    isLongPress.value = false
    hasMovedUp.value = false
  } else if (!longPressFired) {
    emit('strum')
    returnTimer = setTimeout(() => {
      hasMovedUp.value = false
    }, ANIMATION_DURATION_MS)
  }

  isPressed.value = false
}

function cancelPress(e) {
  if (e.cancelable) e.preventDefault()

  if (pressTimer) {
    clearTimeout(pressTimer)
    pressTimer = null
  }

  if (returnTimer) {
    clearTimeout(returnTimer)
    returnTimer = null
  }

  if (isLongPress.value) {
    emit('strum-stop')
  }

  isPressed.value = false
  isLongPress.value = false
  hasMovedUp.value = false
}
</script>

<template>
  <div
    class="flex items-center justify-center h-full w-full select-none"
    style="-webkit-touch-callout: none; touch-action: manipulation"
  >
    <button
      type="button"
      class="relative w-[173px] h-[113px] rounded-[33px] transition-transform duration-150 outline-none select-none"
      :class="[
        isLongPress ? 'scale-[0.98]' : 'active:scale-[0.98]'
      ]"
      style="-webkit-touch-callout: none; user-select: none; touch-action: manipulation;"
      @mousedown="startPress"
      @mouseup="endPress"
      @mouseleave="cancelPress"
      @touchstart="startPress"
      @touchend="endPress"
      @touchcancel="cancelPress"
    >
      <div
        class="absolute inset-0 rounded-[33px]"
        style="
          background: #BFBCBC;
          box-shadow: inset 0px 0px 11px 6px rgba(0, 0, 0, 0.3);
        "
      ></div>
      <div
        class="absolute rounded-[33px]"
        style="
          left: 5px;
          bottom: 8px;
          width: 94.8%;
          height: 32px;
          background: #F1F1F1;
          box-shadow: 0px 4px 10px 0px rgba(0, 0, 0, 0.3), inset 0px -13px 10px 0px rgba(0, 0, 0, 0.3);
        "
      ></div>
      <span
        class="absolute bottom-3 left-1/2 -translate-x-1/2 text-gray-500 font-bold text-sm tracking-widest whitespace-nowrap"
        :class="isLongPress ? 'text-emerald-500' : ''"
      >
        扫弦拨片
      </span>
      <span
        class="absolute top-1 left-1/2 -translate-x-1/2 text-xs text-gray-400"
      >
        ↑↓
      </span>
    </button>
  </div>
</template>
