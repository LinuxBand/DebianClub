# Debian.Club Web

Debian.Club 的站点应用：基于 [Next.js](https://nextjs.org/)（静态导出）与
[Fumadocs](https://fumadocs.dev/) 的多语言 Debian 初学者教程网站。

## 常用命令

```bash
pnpm dev              # 本地开发（http://localhost:3000）
pnpm build            # 生产构建（同步友情链接 → next build → 生成多语言搜索索引）
pnpm start            # 预览静态产物（serve out）
pnpm types:check      # 路由类型生成 + TypeScript 类型检查
pnpm facts:sync       # 刷新 Debian 版本事实、云镜像构建 ID 和 Docker 官方 tag
pnpm facts:check      # 校验事实源、下载页和 8 语言版本页面是否漂移
pnpm release:check    # 发布门禁：内容时效 + i18n + Debian 事实 + pkgseek + 构建产物
pnpm smoke:check      # 运行时冒烟检查（需先 serve 产物，见 DEPLOY.md）
pnpm browser:check    # 浏览器端冒烟检查
```

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `app/[[...segments]]` | 中文（默认语言）所有页面的 catch-all 路由（首页 + 文档页） |
| `app/[lang]/(docs)` | 其他 7 种语言的文档路由 |
| `app/api/search/[locale]/route.ts` | 按语言静态导出的搜索 Route Handler |
| `content/docs/` | 全部文档内容（8 种语言；中文为无后缀主版本） |
| `lib/` | 站点配置、内容加载（`lib/source.ts`） |
| `scripts/` | 构建与发布门禁脚本（同步友情链接、Debian 事实同步、各类检查） |
| `public/` | 静态资源（含 `_headers`，随产物发布缓存/安全头） |
| `out/` | 静态导出产物（部署到 Cloudflare Pages） |

## 内容约定

- 每个文档页面以中文 `xxx.mdx` 为主版本，其他语言为 `xxx.<locale>.mdx`
  （`en/de/es/fr/ja/ko/pt`）。
- 生命周期和点更新版本以 [debian.org/releases](https://www.debian.org/releases/)
  与 Debian 官方 Release 文件为准，统一记录在 `lib/debian-facts.json`。
- 翻译流水线：`pnpm i18n:status` 查看各语言缺失页面，
  `pnpm i18n:translate`（配置 `TRANSLATE_API_KEY`，兼容 OpenAI 接口格式）
  分批机翻缺失页并自动本地化组件 `lang` 与站内链接；产物需人工审校，
  再通过 `pnpm i18n:check` 验证。
- `scripts/sync-debian-facts.mjs` 负责从 `deb.debian.org` 同步事实；
  `scripts/debian-facts-check.mjs` 会校验下载页、`whats-new`、`versions`、
  `eol`、`news` 和 `server/cloud` 等版本敏感页面（含云镜像构建 ID 与
  Docker 官方 tag），`scripts/content-freshness-check.mjs` 负责复核日期到期检查。

## 部署

静态导出部署到 Cloudflare Pages，详见 [DEPLOY.md](./DEPLOY.md)。
