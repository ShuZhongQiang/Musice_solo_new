import { ref, computed } from 'vue'

const SONGS_KEY = 'airsing_songs'

const builtinSongs = [
  {
    id: 'builtin-1',
    title: '晴天',
    artist: '周杰伦',
    key: 'G',
    capo: 0,
    bpm: 72,
    chords: ['Em7', 'Cadd9', 'G', 'D'],
    lyrics: [
      { text: '故事的小黄花', chord: 'Em7', duration: 4 },
      { text: '从出生那年就飘着', chord: 'G', duration: 4 },
      { text: '童年的荡秋千', chord: 'Cadd9', duration: 4 },
      { text: '随记忆一直晃到现在', chord: 'D', duration: 4 },
      { text: 'Re So So Si Do Si La', chord: 'Em7', duration: 4 },
      { text: 'So La Si Si Si Si La Si La So', chord: 'G', duration: 4 },
      { text: '吹着前奏望着天空', chord: 'Cadd9', duration: 4 },
      { text: '我想起花瓣试着掉落', chord: 'D', duration: 4 },
      { text: '为你翘课的那一天', chord: 'Em7', duration: 4 },
      { text: '花落的那一天', chord: 'G', duration: 4 },
      { text: '教室的那一间', chord: 'Cadd9', duration: 4 },
      { text: '我怎么看不见', chord: 'D', duration: 4 },
      { text: '消失的下雨天', chord: 'Em7', duration: 4 },
      { text: '我好想再淋一遍', chord: 'G', duration: 4 },
      { text: '没想到失去的勇气', chord: 'Cadd9', duration: 4 },
      { text: '我还留着', chord: 'D', duration: 4 },
      { text: '好想再问一遍', chord: 'Em7', duration: 4 },
      { text: '你会等待还是离开', chord: 'G', duration: 4 },
      { text: '刮风这天我试过握着你手', chord: 'Cadd9', duration: 4 },
      { text: '但偏偏雨渐渐大到我看你不见', chord: 'D', duration: 4 },
      { text: '还要多久我才能在你身边', chord: 'Em7', duration: 4 },
      { text: '等到放晴的那天也许我会比较好一点', chord: 'G', duration: 4 },
      { text: '从前从前有个人爱你很久', chord: 'Cadd9', duration: 4 },
      { text: '但偏偏风渐渐把距离吹得好远', chord: 'D', duration: 4 },
      { text: '好不容易又能再多爱一天', chord: 'Em7', duration: 4 },
      { text: '但故事的最后你好像还是说了拜拜', chord: 'G', duration: 4 }
    ]
  },
  {
    id: 'builtin-2',
    title: '成都',
    artist: '赵雷',
    key: 'G',
    capo: 0,
    bpm: 75,
    chords: ['G', 'C', 'Em', 'D'],
    lyrics: [
      { text: '让我掉下眼泪的', chord: 'G', duration: 4 },
      { text: '不止昨夜的酒', chord: 'C', duration: 4 },
      { text: '让我依依不舍的', chord: 'Em', duration: 4 },
      { text: '不止你的温柔', chord: 'D', duration: 4 },
      { text: '余路还要走多久', chord: 'G', duration: 4 },
      { text: '你攥着我的手', chord: 'C', duration: 4 },
      { text: '让我感到为难的', chord: 'Em', duration: 4 },
      { text: '是挣扎的自由', chord: 'D', duration: 4 },
      { text: '分别总是在九月', chord: 'G', duration: 4 },
      { text: '回忆是思念的愁', chord: 'C', duration: 4 },
      { text: '深秋嫩绿的垂柳', chord: 'Em', duration: 4 },
      { text: '亲吻着我额头', chord: 'D', duration: 4 },
      { text: '在那座阴雨的小城里', chord: 'G', duration: 4 },
      { text: '我从未忘记你', chord: 'C', duration: 4 },
      { text: '成都带不走的', chord: 'Em', duration: 4 },
      { text: '只有你', chord: 'D', duration: 4 },
      { text: '和我在成都的街头走一走', chord: 'G', duration: 4 },
      { text: '直到所有的灯都熄灭了也不停留', chord: 'C', duration: 4 },
      { text: '你会挽着我的衣袖', chord: 'Em', duration: 4 },
      { text: '我会把手揣进裤兜', chord: 'D', duration: 4 },
      { text: '走到玉林路的尽头', chord: 'G', duration: 4 },
      { text: '坐在小酒馆的门口', chord: 'C', duration: 4 }
    ]
  },
  {
    id: 'builtin-3',
    title: '平凡之路',
    artist: '朴树',
    key: 'G',
    capo: 0,
    bpm: 70,
    chords: ['G', 'D', 'Em', 'C'],
    lyrics: [
      { text: '我曾经跨过山和大海', chord: 'G', duration: 4 },
      { text: '也穿过人山人海', chord: 'D', duration: 4 },
      { text: '我曾经拥有着一切', chord: 'Em', duration: 4 },
      { text: '转眼都飘散如烟', chord: 'C', duration: 4 },
      { text: '我曾经失落失望失掉所有方向', chord: 'G', duration: 4 },
      { text: '直到看见平凡才是唯一的答案', chord: 'D', duration: 4 },
      { text: '我曾经毁了我的一切', chord: 'Em', duration: 4 },
      { text: '只想永远地离开', chord: 'C', duration: 4 },
      { text: '我曾经堕入无边黑暗', chord: 'G', duration: 4 },
      { text: '想挣扎无法自拔', chord: 'D', duration: 4 },
      { text: '我曾经像你像他像那野草野花', chord: 'Em', duration: 4 },
      { text: '绝望着也渴望着', chord: 'C', duration: 4 },
      { text: '也哭也笑平凡着', chord: 'G', duration: 4 },
      { text: '向前走就这么走', chord: 'D', duration: 4 },
      { text: '就算你被给过什么', chord: 'Em', duration: 4 },
      { text: '向前走就这么走', chord: 'C', duration: 4 },
      { text: '就算你被夺走什么', chord: 'G', duration: 4 },
      { text: '向前走就这么走', chord: 'D', duration: 4 },
      { text: '就算你会错过什么', chord: 'Em', duration: 4 },
      { text: '向前走就这么走', chord: 'C', duration: 4 },
      { text: '就算你会', chord: 'G', duration: 4 }
    ]
  },
  {
    id: 'builtin-4',
    title: '夜空中最亮的星',
    artist: '逃跑计划',
    key: 'C',
    capo: 0,
    bpm: 80,
    chords: ['C', 'G', 'Am', 'F'],
    lyrics: [
      { text: '夜空中最亮的星', chord: 'C', duration: 4 },
      { text: '能否听清', chord: 'G', duration: 4 },
      { text: '那仰望的人', chord: 'Am', duration: 4 },
      { text: '心底的孤独和叹息', chord: 'F', duration: 4 },
      { text: '夜空中最亮的星', chord: 'C', duration: 4 },
      { text: '能否记起', chord: 'G', duration: 4 },
      { text: '曾与我同行', chord: 'Am', duration: 4 },
      { text: '消失在风里的身影', chord: 'F', duration: 4 },
      { text: '我祈祷拥有一颗透明的心灵', chord: 'C', duration: 4 },
      { text: '和会流泪的眼睛', chord: 'G', duration: 4 },
      { text: '给我再去相信的勇气', chord: 'Am', duration: 4 },
      { text: '越过谎言去拥抱你', chord: 'F', duration: 4 },
      { text: '每当我找不到存在的意义', chord: 'C', duration: 4 },
      { text: '每当我迷失在黑夜里', chord: 'G', duration: 4 },
      { text: '夜空中最亮的星', chord: 'Am', duration: 4 },
      { text: '请照亮我前行', chord: 'F', duration: 4 }
    ]
  },
  {
    id: 'builtin-5',
    title: '南方姑娘',
    artist: '赵雷',
    key: 'D',
    capo: 0,
    bpm: 70,
    chords: ['D', 'A', 'Bm', 'G'],
    lyrics: [
      { text: '北方的村庄住着一个', chord: 'D', duration: 4 },
      { text: '南方的姑娘', chord: 'A', duration: 4 },
      { text: '她总是喜欢穿着带花', chord: 'Bm', duration: 4 },
      { text: '的裙子站在路旁', chord: 'G', duration: 4 },
      { text: '她的话不多但笑起来', chord: 'D', duration: 4 },
      { text: '是那么平静悠扬', chord: 'A', duration: 4 },
      { text: '她柔弱的眼神里装的', chord: 'Bm', duration: 4 },
      { text: '是什么是思念的忧伤', chord: 'G', duration: 4 },
      { text: '南方姑娘', chord: 'D', duration: 4 },
      { text: '你是否习惯北方的秋凉', chord: 'A', duration: 4 },
      { text: '南方姑娘', chord: 'Bm', duration: 4 },
      { text: '你是否喜欢北方人的直爽', chord: 'G', duration: 4 },
      { text: '日子过得就像', chord: 'D', duration: 4 },
      { text: '那些不眠的晚上', chord: 'A', duration: 4 },
      { text: '她嚼着口香糖', chord: 'Bm', duration: 4 },
      { text: '对墙漫谈着理想', chord: 'G', duration: 4 }
    ]
  }
]

const userSongs = ref([])

function loadUserSongs() {
  try {
    const stored = localStorage.getItem(SONGS_KEY)
    if (stored) {
      userSongs.value = JSON.parse(stored)
    }
  } catch (e) {
    console.error('加载用户歌曲失败:', e)
    userSongs.value = []
  }
}

function saveUserSongs() {
  try {
    localStorage.setItem(SONGS_KEY, JSON.stringify(userSongs.value))
  } catch (e) {
    console.error('保存用户歌曲失败:', e)
  }
}

loadUserSongs()

const allSongs = computed(() => {
  return [...builtinSongs, ...userSongs.value]
})

function addUserSong(song) {
  const newSong = {
    ...song,
    id: 'user-' + Date.now(),
    createdAt: Date.now()
  }
  userSongs.value.unshift(newSong)
  saveUserSongs()
  return newSong
}

function updateUserSong(songId, updatedSong) {
  const index = userSongs.value.findIndex(s => s.id === songId)
  if (index >= 0) {
    userSongs.value[index] = { ...userSongs.value[index], ...updatedSong }
    saveUserSongs()
    return true
  }
  return false
}

function deleteUserSong(songId) {
  const index = userSongs.value.findIndex(s => s.id === songId)
  if (index >= 0) {
    userSongs.value.splice(index, 1)
    saveUserSongs()
    return true
  }
  return false
}

function getSongById(songId) {
  return allSongs.value.find(s => s.id === songId) || null
}

function parseLyrics(text) {
  const lines = text.split('\n').filter(line => line.trim())
  const lyrics = []
  
  lines.forEach(line => {
    const chordRegex = /\[([^\]]+)\]/g
    const chords = []
    let match
    
    while ((match = chordRegex.exec(line)) !== null) {
      chords.push(match[1])
    }
    
    const cleanText = line.replace(chordRegex, '').trim()
    
    if (cleanText) {
      const chord = chords.length > 0 ? chords[0] : null
      lyrics.push({
        text: cleanText,
        chord: chord,
        duration: 4
      })
    }
  })
  
  return lyrics
}

function extractChordsFromLyrics(lyrics) {
  const chordSet = new Set()
  lyrics.forEach(item => {
    if (item.chord) {
      chordSet.add(item.chord)
    }
  })
  return Array.from(chordSet)
}

export {
  builtinSongs,
  userSongs,
  allSongs,
  addUserSong,
  updateUserSong,
  deleteUserSong,
  getSongById,
  parseLyrics,
  extractChordsFromLyrics
}
