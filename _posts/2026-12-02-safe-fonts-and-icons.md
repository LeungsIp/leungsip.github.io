---
title: "挑選零風險可商用的 Emoji、字體與圖示"
date: 2026-12-02 09:15:00 +0800
categories: [設計]
description: "為甚麼不能直接截圖系統 Emoji？整理一份可免費商用、全站自行託管的 Emoji、字體與圖示清單。"
---

做個人網站或商業作品集時，最容易忽略的就是**素材授權** {% include emoji.html name="sparkles" label="閃耀" size=20 %}。尤其是 Emoji——很多人以為「系統內建的 Emoji 就能隨便當成圖片商用」，其實作業系統自帶的專利字型（例如 Apple Color Emoji、Segoe UI Emoji 原始字型檔）並不允許隨意擷取轉檔作為網站圖片素材。

## 看懂常見開源授權

| 授權 | 商業用途 | 需保留授權聲明 | 備註 |
| --- | --- | --- | --- |
| **MIT** | <span class="inline-status">{% include icon.html name="check" %}可商用</span> | 需保留版權與授權條款 | 程式庫與開源 Emoji 最常見，自由度極高 |
| **SIL OFL 1.1** | <span class="inline-status">{% include icon.html name="check" %}可商用</span> | 需隨字體附上授權全文 | 開源字體標準授權，僅不可單獨販售字型檔本身 |
| **ISC** | <span class="inline-status">{% include icon.html name="check" %}可商用</span> | 需保留版權與授權條款 | 與 MIT 條款實質等價，常見於圖示庫 |

## 本站的零風險組合（全站自行託管）

- **3D Emoji**：採用微軟開源的 **Microsoft Fluent UI Emoji (3D)**（MIT License），精選 14 款轉成 WebP 自行託管於 `assets/emoji/`，立體光澤剛好契合 Aero 與金屬風格，同時完全避開原生系統 Emoji 的版權風險。
- **字體**：英文與數字標題選用 **Orbitron** 與 **Exo 2**，程式碼與液晶讀數使用 **JetBrains Mono**，繁體中文使用 **Noto Sans TC**——四套全部為 **SIL OFL 1.1**，由 Fontsource 打包後自行託管，不連 Google Fonts CDN。
- **圖示**：採用 **Lucide**（ISC License），以內嵌 SVG 方式呈現；對外連結（如 GitHub）刻意選用一般分支圖示，避免誤用第三方註冊商標。

所有授權條款全文皆完整收錄於本站的[授權與致謝](/credits/)頁面。
