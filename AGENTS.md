# AGENTS.md — AgentHarnessLib 持续更新与维护指引

本文档是写给**后续维护本站的 AI Agent（以及人类贡献者）**的标准操作规范（SOP）。
本站定位为：**Agent Harness 基础教学 + 从 0 到 1 手写代码实战 + 一手公开技术资料与精选国内外工程案例**，通过 GitHub Actions 自动构建并发布到 GitHub Pages。

---

**两个协作入口**　[每日发现与看板维护](docs/prompts/daily-radar.md) · [按看板领单写稿](docs/prompts/teardown-writer.md)

源码拆解和雷达按第四节及[当前队列](docs/TEARDOWN-TASK-BOARD.md)执行，第二节只适用于文献导读。

## 一、仓库结构地图

```text
src/
  types.ts                      # 全站核心类型定义（DeepDiveArticle / FundamentalLesson / HandsOnLab / DiagramId）
  styles/theme.css              # 浅色/深色主题 CSS 变量与全局样式
  data/
    meta.ts                     # 三家对比、文献来源与主题标签
    teardowns/                  # 源码文章自动发现，meta.ts 保存首页和雷达使用的子系统
    teardownTaxonomy.ts         # 源码拆解的领域、机制、场景和难度词表
    radar.ts / radarSnapshot.json # 雷达展示类型与生成数据
    fundamentals.ts             # Nano Harness 基础教程（Step 00–11）
    labs.ts                     # 从 0 到 1 手写 Nano Harness 实战（s01–s08）
    articlesOpenAI.ts           # OpenAI 一手文献中文精讲
    articlesAnthropic.ts        # Anthropic 一手文献中文精讲
    articlesGoogle.ts           # Google / Google Research 一手文献中文精讲
    articlesEngineering.ts      # 精选国内外工程案例与其他一手资料
    progress.ts                 # 课程完成标记与旧版打卡兼容
    articles.ts                 # 汇总 ALL_ARTICLES 与时间序 CHRONOLOGICAL_ARTICLES
    roadmap.ts                  # 四阶段学习路线（ROADMAP_STAGES）与知识图谱（GRAPH_NODES / GRAPH_EDGES）
  components/
    DiagramRenderer.tsx         # 全部原创主题自适应 SVG 架构图（务必同步更新 DIAGRAM_COUNT）
    KnowledgeGraph.tsx          # 交互式知识图谱组件
    RichText.tsx                # InlineText（支持 `code` 与 **bold**）与 CodeBlock 代码块组件
    SearchModal.tsx             # 全局搜索弹窗
  pages/                        # HomePage / FundamentalsPage / LabsPage / RoadmapPage / ComparePage / LibraryPage
public/
  licenses/                    # 随站点发布的许可文本
  sources/                     # 经核实允许发布的一手资料副本
scripts/
  check-data.mjs                # 本地结构和引用校验，不证明上游行为
  check-sources.mjs             # 按固定提交检查路径、行号、符号
  radar.mjs / watch-repos.mjs   # 选题规则和 GitHub 快照生成
.github/workflows/
  deploy.yml                    # push main 自动校验、构建并部署 GitHub Pages
```

> **重要**：全站的文章数、厂商数、基础课数、实战数、配图数均已改为**运行时动态计算**，新增内容时**不要**在任何页面里手写死数字。

---

## 二、新增一篇一手技术精讲的标准 SOP

当用户丢给你一篇新博客、白皮书或 arXiv 论文链接时，按以下 6 步执行：

### Step 1：确认元数据与唯一 ID
- 命名规范：`<vendor>-<short-slug>`（仅小写字母、数字和连字符，例如 `openai-codex-v2`、`anthropic-evals-2027`）。
- `sortOrder`：严格使用 6 位整数 `YYYYMM`（例如 `202612`），决定时间线排序。
- `url`：必须是一手官方 `https://` 原文地址（若有 GitHub 仓库或配套课程，填进 `extraUrl`）。只收一手技术资料，含作者署名的原论文、源代码和可审阅的工程文档。三家对比保持原范围；其他来源遵循技术证据优先，不按厂商凑数。核对同一资料有官方中文版时填 `officialZhUrl`；PDF 或摘要页有对应一手 HTML 正文时可填 `readingHtmlUrl`。官方中文、浏览器机翻和本站导读分别标清；另行发布完整译本前先核对所用版本的改编许可。
- `tags`：必须从 `src/types.ts` 的 `TopicTag` 中选取 1–4 个最贴切的标签。

### Step 2：撰写高质量中文精讲
- 只有精确版本的许可明确允许公开翻译和再发布时，才标记 `licensedTranslation`。填固定的原文版本、署名、改动说明和许可名称；许可全文及原许可要求保留的声明随站点发布。译文章节和本站要点、自查建议分别标注。未找到明确许可时，不刊全文，只发布原创导读和原文链接；能确认是同一份官方中文版时补直链。
追加到相应数据文件（三家专用文件，其他来源用 `articlesEngineering.ts`）。授权原文副本通过 `sourceArchive` 挂载，保留署名、固定版本、许可与适用的 NOTICE：
- `titleZh`：准确、克制、工程味足的中文翻译标题；`titleEn` 保留英文原题。
- `oneLiner`：1–2 句话讲清核心贡献与定位。
- `keyTakeaways`：3 条干货提炼（读者 3 分钟就能抓核心）。
- `sections`：2–4 个结构化章节，正文与列表项支持行内 `` `code` `` 和 `**加粗**`（由 `<InlineText />` 自动渲染），重点洞见或避坑提醒使用 `callout`（`insight` / `warning` / `practice`）。
- `engineeringChecklist`：3–4 条可直接照做的工程自查条目。
- `relatedLessonIds`：关联到 `fundamentals.ts` 中已存在的课程 ID。

### Step 3：配图规范（只在图能帮助理解时添加，严禁跨厂商混用）
- 若新文章属于已有同厂商架构的延续，可复用**同一厂商**语义一致的 `diagramId`；
- 若新文章提出了全新的架构/协议/工作流，请：
  1. 在 `src/types.ts` 的 `DiagramId` 联合类型中注册新 ID（以 `<vendor>-` 开头）；
  2. 在 `src/components/DiagramRenderer.tsx` 中新增对应 `case` 分支，并同步递增 `DIAGRAM_COUNT`；
  3. **SVG 编写铁律**：
     - 统一 `viewBox="0 0 820 <height>"`；
     - **严禁写死亮色十六进制色值**（如 `#fff` 背景或 `#000` 文字），必须使用 CSS 变量（`var(--bg-elevated)`、`var(--text)`、`var(--text-secondary)`、`var(--openai)`、`var(--anthropic)`、`var(--google)`、`var(--accent)` 等），确保浅色与深色模式都清晰可读；
     - 箭头统一复用 `<ArrowDefs />` 中定义的 marker。

### Step 4：判断是否同步路线、图谱与对比矩阵
- **必读/里程碑级新范式**（`mustRead: true`）：
  - 视情况将其加入 `src/data/roadmap.ts` 对应阶段的 `ROADMAP_STAGES`；
  - 若需更新三家路线总结，同步微调 `src/pages/ComparePage.tsx` 中的 `COMPARE_ROWS`；
  - 若加入 `GRAPH_NODES`，注意画布为 `1120 × 675`，左侧 `x < 170` 为阶段标签保留区，节点宽度 `166`、高度 `54`，务必确保不与相邻节点重叠。

### Step 5：本地强制三连验收（缺一不可）
在提交代码前，必须运行以下全部命令且 **0 Error、0 Warning**：

```bash
npm run check:data
npm run lint
npm run build
```

### Step 6：提交并推送 GitHub 自动发布
```bash
git add -A
git commit -m "docs(<vendor>): add deep-dive for <title>"
git push origin main
```
推送到 `main` 后，`.github/workflows/deploy.yml` 会自动执行校验、构建并部署到 GitHub Pages。

---

## 三、新增一关「动手实战 Lab」的 SOP

1. 在 `src/data/labs.ts` 的 `HANDS_ON_LABS` 数组末尾追加新对象（`code: 's09'` 等）；
2. 每关必须包含：`motto`（一句话核心格言）、`problem`（解决的痛点）、`mechanism`（最小增量机制）、至少 1 个精简可读的 `codeBlocks`、以及至少 1 条指向 `ALL_ARTICLES` 的 `vendorBridges`（把极简代码桥接到三大厂生产方案）；
3. 同样执行 `npm run check:data && npm run lint && npm run build` 验收后推送 `main`。

---

## 四、源码拆解与前沿雷达

新稿和演进稿都要按[写稿规范](docs/prompts/teardown-writer.md)复核分类。阅读全文、源码证据、反例和验证记录后，保留用于首页与雷达的 `subsystem`，另填一个 `domain`、1–3 个 `mechanisms` 和 1–2 个 `scenarios`，按读懂反例所需的知识重评 `difficulty`。取值见 [teardownTaxonomy.ts](src/data/teardownTaxonomy.ts)。交稿时确认用文章标签能从列表找到该稿。

1. 日报 AI 只维护 `watch/repos.json`、生成的两份快照和任务看板。写稿 AI 只改认领的文章。看板由巡检或集成者按实际进度更新，避免并发覆盖。现有主题不够时另提维护变更，不在文章分支修改页面、类型、元数据或图表注册表。
2. 先核对 [当前任务](docs/TEARDOWN-TASK-BOARD.md)、PR 和基线。一单一条 `teardown/<小写任务号>` 独立分支，同文件串行。新稿只新增 `src/data/teardowns/<id>.ts` 并默认导出，演进或纠错只改对应文件。保留旧 id、基准版本和演进历史。
3. 在仓库外的临时目录浅克隆上游，核对 `git rev-parse HEAD` 和实际调用链。分清合并、发布、启用与实测。基准 commitSha 使用完整 SHA-1 或 SHA-256。跨版本结论在每条 sourceFiles 上指定实际 commitSha。新增证据填写唯一 id、path、实际符号 symbol、闭区间 lines 和 role，并在相应 sections.evidence 引用 id。不得把不同提交或不同后端拼成同一行为。
4. 从具体输入或故障讲起，解释关键代码、可观察结果、反例和局限。比较方案只在确有取舍时使用，storyGuide 可省略。配图按需要，用主题变量和静态 SVG。修正文案也核对标题、导读、图、检查单与演进记录。verification 必须区分输入、断言、实际核验、未覆盖边界，可附复跑命令。未运行要如实写明。
5. 用 Node.js 24 运行 `npm run check:sources -- --local <上游仓库> <文章ID>` 或 `npm run check:sources -- <文章ID>`。此命令验证固定版本路径，并核对带 id 的行段和符号文本。它不判断逻辑对错，必须另读实现和回归测试。
6. 每单提交前运行 `npm run check:data`、`npm run test:radar`、`npm run lint`、`npm run build`、`git diff --check`。核对页面、目标文件及差异。走 PR，按用户实际授权合并，不直接推 main。批量集成可汇总已独立验收的提交，保留一单一文件的历史。发布后检查对应 SHA 的 Pages 部署阶段和网站内容，再交回状态。
