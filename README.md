# leungsip.github.io

Frutiger Aero 風格的個人網站，以 [Jekyll](https://jekyllrb.com) 建置，透過 GitHub Actions 自動部署到 GitHub Pages。

## 目錄結構

```
_config.yml          網站名稱、作者、選單、作品分類
_posts/              Blog 文章（檔名：YYYY-MM-DD-標題.md）
_projects/           作品集項目
_layouts/ _includes/ 版面與元件
assets/css/main.css  Frutiger Aero 主題樣式
assets/js/main.js    手機選單、分類篩選等互動
assets/fonts/        自行託管的字體（OFL）
assets/vendor/       GLightbox（MIT）
LICENSES/            第三方授權全文
```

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

## 第三方資源與授權

| 資源 | 授權 |
| --- | --- |
| Jekyll、jekyll-feed、jekyll-seo-tag、jekyll-sitemap | MIT |
| GLightbox | MIT |
| Lucide 圖示 | ISC |
| Nunito、Noto Sans TC 字體（經 Fontsource 打包） | SIL OFL 1.1 |

所有資源都自行託管，不依賴外部 CDN。圖片為 AI 生成的原創素材。
