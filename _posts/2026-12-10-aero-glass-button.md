---
title: "用純 CSS 做出 Aero 玻璃按鈕"
date: 2026-12-10 20:30:00 +0800
categories: [技術, 設計]
description: "不用圖片，只靠漸層、陰影和偽元素，就能做出 Vista 時代的光澤按鈕。"
---

Frutiger Aero 最有代表性的元素之一，就是那種**上半部有高光**的光澤按鈕。其實只要幾行 CSS 就能做出來。

## 核心技巧

1. 背景用上下兩段漸層，中間有明顯的「斷層」。
2. 用 `::before` 疊一層白色半透明的高光。
3. 加上內陰影和外陰影，做出立體感。

```css
.btn {
  position: relative;
  border-radius: 999px;
  background: linear-gradient(180deg, #8fe6ff 0%, #2bb0ec 50%, #0a8fd6 51%, #3fc8f7 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.8), 0 6px 16px rgba(0,90,160,.35);
}
.btn::before {
  content: "";
  position: absolute;
  inset: 2px 8px 50% 8px;
  border-radius: 999px;
  background: linear-gradient(rgba(255,255,255,.9), rgba(255,255,255,.1));
}
```

## 玻璃面板

玻璃面板則靠 `backdrop-filter: blur()` 把背後的景物模糊，再疊上半透明白色漸層。記得加上 `-webkit-` 前綴支援 Safari。

本站的完整樣式都在 `assets/css/main.css`，歡迎參考。
