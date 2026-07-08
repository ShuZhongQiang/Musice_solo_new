# 余音绕梁 AirSing - 项目代理配置文档

## 项目概述

**余音绕梁 AirSing** 是一款基于 Web 的吉他弹唱辅助应用，支持自由弹唱和跟谱弹唱两种模式。用户可以选择和弦、自定义节奏型、查看和弦图，并跟随歌词进行练习。

**项目类型**: Web 端吉他弹唱练习工具
**技术栈**: Vue 3 + Vite + Tailwind CSS + Soundfont Player
**状态**: MVP 版本，功能完整

---

## 核心模块架构

```
src/
├── composables/          # 组合式函数（核心业务逻辑）
│   ├── useAudio.js       # 音频引擎（音色加载、和弦播放）
│   └── useRhythmEngine.js # 节奏引擎（节奏型播放、循环）
├── components/           # UI 组件
│   ├── ChordPad.vue      # 和弦选择垫
│   ├── ChordModal.vue    # 和弦编辑模态框
│   ├── ChordDiagram.vue  # 和弦图展示
│   ├── GuitarFretboard.vue # 吉他指板编辑器
│   ├── RhythmSelector.vue # 节奏型选择器
│   ├── RhythmEditor.vue  # 节奏型编辑器
│   ├── StrumPicker.vue   # 扫弦触发按钮
│   ├── SongLibrary.vue   # 歌曲库
│   ├── AddSongModal.vue  # 添加歌曲模态框
│   └── LyricsDisplay.vue # 歌词显示
├── utils/                # 工具函数
│   ├── noteUtils.js      # 音符转换工具
│   └── songUtils.js      # 歌曲数据管理
├── App.vue               # 主应用组件
├── main.js               # 入口文件
└── style.css             # 全局样式
```

---

## 核心功能模块

### 1. 音频引擎 [useAudio.js](file:///d:/Music_solo/Musice_solo_new/src/composables/useAudio.js)

**职责**: 加载乐器音色、播放和弦、管理和弦库

**核心 API**:
- `loadInstrument()` - 加载原声吉他音色
- `playChord(chordName, duration)` - 播放单个和弦
- `playRhythm(chordName, patternId, bpm)` - 播放节奏型
- `startRhythmLoop(chordName, patternId, bpm)` - 启动节奏循环
- `stopRhythmLoop()` - 停止节奏循环
- `registerChord(name, notes, voicing)` - 注册自定义和弦

**和弦库数据结构**:
```javascript
{
  name: 'C',                    // 和弦名称（唯一标识）
  displayName: 'C',             // 显示名称
  type: 'major',                // 和弦类型
  typeLabel: '大三和弦',         // 类型标签
  intervals: ['根音', '大三度', '纯五度'],
  notes: ['C3', 'E3', 'G3', 'C4', 'E4'],  // 播放用音符
  voicing: {                    // 六线谱按法
    baseFret: 1,                // 起始品
    frets: [-1, 3, 2, 0, 1, 0], // 6弦->1弦的按品（-1闷音，0空弦）
    fingers: [0, 3, 2, 0, 1, 0], // 手指编号（1-4）
    barre: null                 // 横按信息
  },
  range: { min: 'C2', max: 'E5' },
  description: '明亮、稳定的和弦',
  color: '#10b981'
}
```

### 2. 节奏引擎 [useRhythmEngine.js](file:///d:/Music_solo/Musice_solo_new/src/composables/useRhythmEngine.js)

**职责**: 解析节奏型、调度音符播放、支持循环播放

**节奏型数据结构**:
```javascript
{
  id: 1,
  name: '分解',
  beatsPerLoop: 4,              // 每循环拍数
  steps: [                      // 节奏步骤
    { 
      time: 0,                  // 时间位置（拍）
      strings: [5],             // 拨动的弦（1-6）
      velocity: 0.9,            // 力度（0-1）
      duration: 0.4,            // 持续时间（拍）
      isMute: false,            // 是否切音
      direction: 'pluck'        // 拨弦方向（down/up/pluck）
    }
  ]
}
```

**内置节奏型**:
- ID 1: 分解 - 经典分解和弦
- ID 2: 扫弦 - 简单下扫
- ID 3: 切音 - 带有切音效果的节奏

### 3. 吉他指板 [GuitarFretboard.vue](file:///d:/Music_solo/Musice_solo_new/src/components/GuitarFretboard.vue)

**职责**: 可视化吉他指板，支持音符选择和按法展示

**模式**:
- `editor`: 编辑模式，点击选择音符（最多6个）
- `display`: 展示模式，显示和弦按法

**约束**:
- 6根弦：E2-A2-D3-G3-B3-E4
- 每根弦最多选择一个品位
- 支持横按（barre）显示

### 4. 和弦图 [ChordDiagram.vue](file:///d:/Music_solo/Musice_solo_new/src/components/ChordDiagram.vue)

**职责**: 展示当前选中和弦的六线谱图示

**特性**:
- 自动计算显示范围（5-8品）
- 显示 X（闷音）、O（空弦）标记
- 显示手指编号

### 5. 和弦垫 [ChordPad.vue](file:///d:/Music_solo/Musice_solo_new/src/components/ChordPad.vue)

**职责**: 和弦快捷选择面板

**交互**:
- 单击：选择和弦
- 长按（500ms）：打开编辑模态框
- 键盘 1-9：快速选择对应位置和弦

### 6. 节奏选择器 [RhythmSelector.vue](file:///d:/Music_solo/Musice_solo_new/src/components/RhythmSelector.vue)

**职责**: 节奏型选择和管理入口

**交互**:
- 点击节奏型按钮切换
- 编辑按钮打开节奏编辑器
- 添加按钮创建新节奏型

### 7. 扫弦器 [StrumPicker.vue](file:///d:/Music_solo/Musice_solo_new/src/components/StrumPicker.vue)

**职责**: 模拟吉他扫弦动作的交互按钮

**交互**:
- 单击：播放一次节奏型
- 长按（500ms）：启动循环播放
- 松开：停止循环播放

### 8. 歌曲库 [SongLibrary.vue](file:///d:/Music_solo/Musice_solo_new/src/components/SongLibrary.vue)

**职责**: 管理内置歌曲和用户自定义歌曲

**数据持久化**: `localStorage` 存储用户歌曲

**歌曲数据结构**:
```javascript
{
  id: 'builtin-1',
  title: '晴天',
  artist: '周杰伦',
  key: 'G',
  capo: 0,
  bpm: 72,
  chords: ['Em7', 'Cadd9', 'G', 'D'],
  lyrics: [
    { text: '故事的小黄花', chord: 'Em7', duration: 4 }
  ]
}
```

### 9. 歌词显示 [LyricsDisplay.vue](file:///d:/Music_solo/Musice_solo_new/src/components/LyricsDisplay.vue)

**职责**: 跟谱弹唱模式下的歌词同步显示

**特性**:
- 当前歌词高亮放大
- 已完成歌词变灰
- 和弦错误抖动动画
- 自动滚动定位

---

## 应用模式

| 模式 | 常量 | 描述 |
|------|------|------|
| 自由弹唱 | `MODE_FREE` | 用户自由选择和弦弹唱 |
| 跟谱弹唱 | `MODE_SCORE` | 跟随歌词和和弦进行练习 |
| 歌曲库 | `MODE_LIBRARY` | 浏览和管理歌曲列表 |

### 模式切换规则

- 从歌曲库选择歌曲 → 进入跟谱弹唱模式
- 在跟谱弹唱模式点击"自由弹唱" → 切换到自由弹唱模式
- 在任何模式点击左上角菜单 → 进入歌曲库

---

## 数据持久化

| 数据类型 | localStorage Key | 描述 |
|----------|------------------|------|
| 用户歌曲 | `airsing_songs` | 用户添加的歌曲列表 |
| 自定义节奏型 | `airsing_custom_patterns` | 用户创建的节奏型 |
| 自定义和弦 | 通过 `useAudio` 动态注册 | 刷新后需重新加载 |

---

## 核心约束

1. **吉他指板**: 6弦（E2-A2-D3-G3-B3-E4），最多选择6个音符
2. **和弦按法**: 必须包含 `baseFret`、`frets`、`fingers`、`barre` 信息
3. **节奏型**: 内置节奏型（ID ≤ 3）不可删除
4. **音频上下文**: 使用 Web Audio API，需要用户交互后才能播放

---

## 快捷键

| 按键 | 功能 |
|------|------|
| 1-9 | 快速选择和弦垫上对应位置的和弦 |
| Space（单击） | 播放一次节奏型 |
| Space（长按） | 启动/停止循环播放 |

---

## 开发命令

```bash
npm run dev    # 启动开发服务器
npm run build  # 构建生产版本
npm run preview # 预览生产版本
```

---

## 外部依赖

| 依赖 | 版本 | 用途 |
|------|------|------|
| vue | ^3.4.21 | 前端框架 |
| vite | ^5.2.8 | 构建工具 |
| tailwindcss | ^3.4.3 | CSS 框架 |
| soundfont-player | ^0.12.0 | MIDI 乐器音色播放 |

---

## 注意事项

1. **音频播放**: 需要用户交互（点击）后才能初始化音频上下文
2. **和弦名称唯一性**: 和弦名称在库中必须唯一
3. **节奏型 ID**: 自定义节奏型使用时间戳作为 ID
4. **响应式设计**: 使用 Tailwind CSS 实现，支持移动端适配
5. **拟物设计**: 采用 neumorphism（新拟态）风格，指板使用木纹渐变效果