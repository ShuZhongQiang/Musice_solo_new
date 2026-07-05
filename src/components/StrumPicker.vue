<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  pressed: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['strum', 'strum-start', 'strum-stop'])

const LONG_PRESS_MS = 500
const ANIMATION_DURATION_MS = 150
const CLICK_RETURN_DELAY_MS = 300

const isPressed = ref(false)
const isLongPress = ref(false)
const hasMovedUp = ref(false)
let pressTimer = null
let returnTimer = null
let longPressFired = false

watch(() => props.pressed, (newVal, oldVal) => {
  if (newVal && !oldVal) {
    hasMovedUp.value = true
  } else if (!newVal && oldVal) {
    returnTimer = setTimeout(() => {
      hasMovedUp.value = false
    }, CLICK_RETURN_DELAY_MS)
  }
})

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
    }, CLICK_RETURN_DELAY_MS)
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
  <div class="flex items-center justify-end h-full w-full select-none"
    style="-webkit-touch-callout: none; touch-action: manipulation">
    <button type="button" class="relative w-3/5 w-[123px] h-[113px] rounded-[33px] outline-none select-none"
      style="-webkit-touch-callout: none; user-select: none; touch-action: manipulation;" @mousedown="startPress"
      @mouseup="endPress" @mouseleave="cancelPress" @touchstart="startPress" @touchend="endPress"
      @touchcancel="cancelPress">
      <div class="absolute inset-0 rounded-[33px]"
        style="background: #BFBCBC;box-shadow: inset 0px 0px 11px 6px rgba(0, 0, 0, 0.3);"></div>
      <div class="absolute rounded-[33px] transition-transform duration-150 ease-out" :class="[
          hasMovedUp ? 'translate-y-[-60px] scale-[0.98]' : 'scale-[1]'
        ]" style="
          left: 5px;
          bottom: 8px;
          width: 94.8%;
          height: 32px;
          background: #F1F1F1;
          box-shadow: 0px 4px 10px 0px rgba(0, 0, 0, 0.3), inset 0px -13px 10px 0px rgba(0, 0, 0, 0.3);
        "></div>
    </button>
  </div>
</template>
