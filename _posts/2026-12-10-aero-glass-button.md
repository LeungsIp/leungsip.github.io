---
title: "用純 CSS 打造復古未來金屬外框與 Aero 水光按鈕"
date: 2026-12-10 20:30:00 +0800
categories: [技術, 設計]
description: "不用切圖，靠雙層背景裁剪（background-clip）、金屬漸層與高光偽元素做出 Aero-Chrome 質感。"
---

把 Frutiger Aero 的水光果凍感與 Y2K 復古未來金屬結合時，最關鍵的元件就是**「液態鉻金屬外環 ＋ 雙層高光玻璃核心」** {% include emoji.html name="gear" label="齒輪" size=20 %}。其實完全不需要圖片，純 CSS 就能做到。

## 1. 液態鉻金屬斜角邊框

利用 `border: 2px solid transparent` 搭配兩層 `background` 與 `background-clip: padding-box, border-box`，就能讓內層保持水光漸層，外層變成有方向性的多段金屬反光邊框：

```css
.btn--aqua {
  position: relative;
  border-radius: 999px;
  border: 2px solid transparent;
  background:
    linear-gradient(180deg, #99ecff 0%, #24ace8 49%, #0a74bd 50%, #37c1f2 100%),
    linear-gradient(140deg, #ffffff 0%, #a5b7c8 25%, #667e95 50%, #c8edff 75%, #8198ad 100%);
  background-clip: padding-box, border-box;
  background-origin: padding-box, border-box;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, .85),
    0 10px 20px -8px rgba(0, 85, 160, .65);
}
```

## 2. 上半部高光與拉絲紋理

1. 用 `::before` 在按鈕上半部疊一層半透明白色高光，營造弧面玻璃反射。
2. 視窗頂欄 `.window-bar` 則透過極細的 `repeating-linear-gradient` 做出水平拉絲鈦銀質感。
3. 加上 `::after` 斜向光束，滑鼠移過時會有流暢的金屬反光掃掠。

本站的完整樣式都在 `assets/css/main.css`，歡迎直接參考與微調。
