---
title: "液態金屬聲光實驗室 (Chrome Synth Lab)"
category: interactive
code: "LAB // 01"
order: 3
featured: true
engine: builtin
module: "chrome-synth"
points: 100
image: /assets/img/arcade/chrome-synth-lab.webp
summary: "結合 2D 流體波紋模擬與五聲音階和弦合成器的互動式視覺實驗，重現千禧年主機音樂視覺化魅力。"
description: "結合 2D 流體波紋模擬與五聲音階和弦合成器的互動式視覺實驗，重現千禧年主機音樂視覺化魅力。"
controls:
  - "滑鼠 / 觸控撥動水面"
  - "3 種視覺模式"
  - "即時物理與音階"
controls_detail:
  - { key: "滑鼠 / 觸控滑過", desc: "在液態金屬池面激發即時 2D 水波紋與五聲音階泛音" }
  - { key: "下方控制列", desc: "切換「液態水銀 / 水光焦散 / 光刃頻譜」渲染模式與調整波紋參數" }
  - { key: "DROP / AUTO", desc: "手動投入水銀球或啟用自動律動脈衝" }
achievements:
  - { id: "cs-ripple", title: "聲光共鳴", desc: "在實驗室中手動撥動水面激發至少 10 道音階波紋。", points: 50 }
  - { id: "cs-modes",  title: "頻譜調校師", desc: "切換並體驗全部 3 種聲光視覺模式（液態水銀、水光焦散、光刃頻譜）。", points: 50 }
---

## 實驗室說明

靈感來自 2000 年代遊戲主機內建的即時音樂視覺化器（Audio Visualizer）。畫面底部運轉著即時網格 **2D 波動方程（Wave Equation）**，每一次觸碰都會依據水平座標映射出清澈不刺耳的 **C 大調五聲音階** 和弦泛音。
