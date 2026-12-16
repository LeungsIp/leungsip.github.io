# leungsip.github.io

類 **Frutiger Aero × 復古未來金屬（Aero-Chrome）** 風格的個人網站，以 [Jekyll](https://jekyllrb.com) 建置，透過 GitHub Actions 自動部署到 GitHub Pages。

## 目錄結構

```
_config.yml          網站名稱、作者、選單、作品分類與規格代號
_posts/              Blog 文章（檔名：YYYY-MM-DD-標題.md）
_projects/           作品集項目
_layouts/ _includes/ 版面與元件（含 icon.html 與 emoji.html）
assets/css/main.css  Aero-Chrome 金屬玻璃主題樣式
assets/js/main.js    手機選單、分類篩選等互動
assets/emoji/        自行託管的 Microsoft Fluent UI 3D Emoji（MIT）
assets/fonts/        自行託管的 SIL OFL 1.1 字體
assets/vendor/       GLightbox（MIT）
LICENSES/            第三方授權全文
```

## 在文章與頁面插入可商用 3D Emoji

為避免系統原生 Emoji 在商業情境下的版權疑慮，本站採用自行託管的 **Microsoft Fluent UI Emoji 3D (MIT)**：

```liquid
{% include emoji.html name="optical-disk" label="光碟" size=20 %}
```

已內建於 `assets/emoji/` 的名稱包含：`antenna`、`bubbles`、`camera`、`droplet`、`gear`、`globe`、`herb`、`memo`、`mobile`、`optical-disk`、`palette`、`rocket`、`sparkles`、`zap`。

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

所有資源皆自行託管，不依賴外部 CDN。視覺插畫為 AI 生成的原創素材。
