# leungsip.github.io

類 **Frutiger Aero × 復古未來金屬（Aero-Chrome）** 風格的個人網站，並附帶致敬 Xbox Live Arcade 的 **Aero-Chrome Arcade** 互動與遊戲專區，以 [Jekyll](https://jekyllrb.com) 建置並透過 GitHub Actions 自動部署到 GitHub Pages。

## 目錄結構

```
_config.yml            網站名稱、作者、選單、作品與 Arcade 分類
_posts/                Blog 文章（檔名：YYYY-MM-DD-標題.md）
_projects/             作品集項目
_arcade/               Arcade 遊戲與互動展示作品
_layouts/ _includes/   版面與元件（含 icon.html 與 emoji.html）
arcade/index.html      XBLA 風格街機與互動大廳
assets/css/            Aero-Chrome 主樣式（main.css）與街機樣式（arcade.css）
assets/js/             全站互動（main.js）與街機核心引擎（arcade.js）
assets/emoji/          自行託管的 Microsoft Fluent UI 3D Emoji（MIT）
assets/fonts/          自行託管的 SIL OFL 1.1 字體
assets/vendor/         GLightbox（MIT）
LICENSES/              第三方授權全文
```

## 在文章與頁面插入可商用 3D Emoji

為避免系統原生 Emoji 在商業情境下的版權疑慮，本站採用自行託管的 **Microsoft Fluent UI Emoji 3D (MIT)**：

```liquid
{% include emoji.html name="optical-disk" label="光碟" size=20 %}
```

已內建於 `assets/emoji/` 的名稱包含：`alien`、`antenna`、`bubbles`、`camera`、`crystal-ball`、`droplet`、`gamepad`、`gear`、`globe`、`herb`、`joystick`、`knobs`、`memo`、`mobile`、`optical-disk`、`palette`、`rocket`、`sparkles`、`trophy`、`zap`。

## 新增 Blog 文章

在 `_posts/` 新增 `2026-12-20-my-post.md`：

```markdown
---
title: "文章標題"
date: 2026-12-20 10:00:00 +0800
categories: [技術]
description: "列表上顯示的摘要"
---

正文（Markdown）
```

## 新增作品

在 `_projects/` 新增 `my-project.md`，圖片放在 `assets/img/projects/`：

```markdown
---
title: "作品名稱"
category: web        # web / app / design（可在 _config.yml 的 project_categories 增減）
summary: "一句話介紹"
description: "一句話介紹（供 SEO 與分享預覽使用）"
image: /assets/img/projects/my-project.webp
year: 2026
role: 設計與開發
tech: [HTML, CSS]
link: https://example.com   # 選填
featured: true              # 是否顯示在主頁
order: 4                    # 排序
---

詳細介紹（Markdown）
```

## 新增 Arcade 遊戲或互動展示作品

在 `_arcade/` 新增 `.md` 檔案，封面放在 `assets/img/arcade/`，支援三種 `engine` 模式：

1. **內建引擎（`engine: builtin`）**：透過 `module` 對應 `assets/js/arcade.js` 內的 Canvas 模組。
2. **網頁嵌入（`engine: iframe`）**：適合放入 Godot、Unity WebGL、p5.js、Three.js 等自製互動 HTML5 專案：

```markdown
---
title: "WebGL 互動作品"
category: interactive   # game / interactive
code: "LAB // 02"
order: 4
engine: iframe
embed_url: /assets/games/my-webgl/index.html
points: 100
image: /assets/img/arcade/my-webgl.webp
summary: "在瀏覽器運行的 3D 互動作品。"
description: "在瀏覽器運行的 3D 互動作品。"
controls: ["滑鼠拖曳", "滾輪縮放"]
achievements:
  - { id: "my-ach-1", title: "首次啟動", desc: "體驗此互動展示。", points: 50 }
---
```

3. **外部連結（`engine: external`）**：`embed_url` 指向外部試玩網址，機台會顯示封面與啟動按鈕。

## 本機預覽

```bash
bundle install
bundle exec jekyll serve
```

## 第三方可商用資源與授權

| 資源 | 用途 | 授權 |
| --- | --- | --- |
| Jekyll、jekyll-feed、jekyll-seo-tag、jekyll-sitemap | 靜態建置與 SEO/RSS | MIT |
| GLightbox | 作品集圖片燈箱 | MIT |
| Microsoft Fluent UI Emoji (3D) | 立體 3D Emoji | MIT |
| Lucide | 線條介面圖示 | ISC |
| Orbitron、Exo 2、JetBrains Mono、Noto Sans TC | 展示標題、內文、程式碼與繁中字體 | SIL OFL 1.1 |

所有資源皆自行託管，不依賴外部 CDN。視覺插畫為 AI 生成原創素材，Arcade 音效由瀏覽器 Web Audio API 即時合成。
