<script setup>
import { computed, ref } from 'vue'
import { builtinSongs, userSongs, allSongs, deleteUserSong } from '../utils/songUtils.js'

const emit = defineEmits(['select-song', 'add-song'])

const searchQuery = ref('')

const filteredSongs = computed(() => {
  if (!searchQuery.value) {
    return allSongs.value
  }
  const query = searchQuery.value.toLowerCase()
  return allSongs.value.filter(song => 
    song.title.toLowerCase().includes(query) ||
    song.artist.toLowerCase().includes(query)
  )
})

const groupedSongs = computed(() => {
  const user = filteredSongs.value.filter(s => s.id.startsWith('user-'))
  const builtin = filteredSongs.value.filter(s => s.id.startsWith('builtin-'))
  return { user, builtin }
})

function selectSong(song) {
  emit('select-song', song)
}

function handleAdd() {
  emit('add-song')
}

function handleDelete(song) {
  if (confirm(`确定要删除 "${song.title}" 吗？`)) {
    deleteUserSong(song.id)
  }
}

function isBuiltin(song) {
  return song.id.startsWith('builtin-')
}
</script>

<template>
  <div class="h-full flex flex-col bg-neu-bg" style="background-color: #e0e5ec">
    <header class="p-6 shrink-0">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-2xl font-bold text-gray-700">歌曲库</h2>
        <button type="button" 
          class="px-4 py-2 rounded-full bg-emerald-500 text-white font-medium shadow-neu hover:bg-emerald-600 active:scale-95 transition-all"
          @click="handleAdd">
          <svg class="w-5 h-5 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          添加歌曲
        </button>
      </div>
      
      <div class="relative">
        <svg class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input type="text" v-model="searchQuery" placeholder="搜索歌曲或歌手..."
          class="w-full pl-12 pr-4 py-3 rounded-full bg-white/60 shadow-neu text-gray-700 placeholder-gray-400 outline-none focus:shadow-neu-inset transition-shadow" />
      </div>
    </header>

    <main class="flex-1 overflow-y-auto px-6 pb-6">
      <div v-if="groupedSongs.user.length > 0" class="mb-8">
        <h3 class="text-sm font-medium text-gray-500 mb-3 uppercase tracking-wider">我的歌曲</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div v-for="song in groupedSongs.user" :key="song.id"
            class="group relative p-4 rounded-2xl bg-white/60 shadow-neu cursor-pointer hover:shadow-neu-inset transition-all active:scale-98"
            @click="selectSong(song)">
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <h4 class="text-lg font-bold text-gray-700">{{ song.title }}</h4>
                <p class="text-sm text-gray-500 mt-1">{{ song.artist }}</p>
                <div class="flex items-center gap-3 mt-2 text-xs text-gray-400">
                  <span>{{ song.key }}调</span>
                  <span>Capo {{ song.capo }}</span>
                  <span>{{ song.bpm }} BPM</span>
                </div>
              </div>
              <button type="button" 
                class="p-2 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                @click.stop="handleDelete(song)">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
            <div class="mt-3 flex flex-wrap gap-2">
              <span v-for="chord in song.chords.slice(0, 6)" :key="chord"
                class="px-2 py-1 text-xs font-medium text-gray-500 bg-white/50 rounded">
                {{ chord }}
              </span>
              <span v-if="song.chords.length > 6" class="px-2 py-1 text-xs text-gray-400">
                +{{ song.chords.length - 6 }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="groupedSongs.builtin.length > 0">
        <h3 class="text-sm font-medium text-gray-500 mb-3 uppercase tracking-wider">内置歌曲</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div v-for="song in groupedSongs.builtin" :key="song.id"
            class="group relative p-4 rounded-2xl bg-white/60 shadow-neu cursor-pointer hover:shadow-neu-inset transition-all active:scale-98"
            @click="selectSong(song)">
            <div class="flex items-start">
              <div class="flex-1">
                <h4 class="text-lg font-bold text-gray-700">{{ song.title }}</h4>
                <p class="text-sm text-gray-500 mt-1">{{ song.artist }}</p>
                <div class="flex items-center gap-3 mt-2 text-xs text-gray-400">
                  <span>{{ song.key }}调</span>
                  <span>Capo {{ song.capo }}</span>
                  <span>{{ song.bpm }} BPM</span>
                </div>
              </div>
              <div class="w-8 h-8 rounded-full bg-emerald-100 text-emerald-500 flex items-center justify-center">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
            <div class="mt-3 flex flex-wrap gap-2">
              <span v-for="chord in song.chords.slice(0, 6)" :key="chord"
                class="px-2 py-1 text-xs font-medium text-gray-500 bg-white/50 rounded">
                {{ chord }}
              </span>
              <span v-if="song.chords.length > 6" class="px-2 py-1 text-xs text-gray-400">
                +{{ song.chords.length - 6 }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="filteredSongs.length === 0" class="flex flex-col items-center justify-center py-20 text-gray-400">
        <svg class="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
        </svg>
        <p class="text-lg">暂无歌曲</p>
        <p class="text-sm mt-1">点击上方按钮添加歌曲</p>
      </div>
    </main>
  </div>
</template>