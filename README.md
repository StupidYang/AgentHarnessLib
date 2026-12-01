# Agent Harness 知识库（AgentHarnessLib）

面向 AI 工程师的 **Agent Harness 系统化教学与前沿精讲网站**：融合概念基础课、从 0 到 1 手写代码实战、交互式知识图谱与学习路线，并持续中文精讲 **OpenAI、Anthropic、Google** 在 Agent Harness、上下文工程与运行时架构方向的一手公开资料。

## 站点模块

1. **基础教学 101**：7 节体系化课程，从“什么是 Agent Harness”讲透循环协议、上下文编译、工具契约、长程接力、记忆闭环、评测验证与多 Agent 演进。
2. **动手实战 Lab（s01–s08）**：借鉴渐进式手写教学法，用极简无框架代码从 30 行 `while` 循环一路搭到 Hooks、Compaction、MCP 代码化执行、跨窗口接力、最小作用域子 Agent 与 Dreaming 记忆巩固，并直连三大厂生产论文。
3. **交互式知识图谱与四阶段学习路线（L1 → L4）**：支持按厂商/阶段筛选节点、点击直达课程或精讲，学习打卡进度自动保存在浏览器 `localStorage`。
4. **三家全景对比与演进时间线**：8 维度横向对比矩阵 + 企业级融合参考架构图 + 2024.12 至今全量时间线。
5. **一手文献中文精讲库**：完整收录并持续更新 OpenAI / Anthropic / Google 一手资料，每篇均含中文翻译标题、一手原文直达、核心要点速览、原创明暗自适应 SVG 配图与工程落地 Checklist。

---

## 本地开发与校验

```bash
npm install

# 启动本地预览
npm run dev

# 完整发布前校验（数据引用完整性 + 代码规范 + 生产构建）
npm run check:data
npm run lint
npm run build
```

---

## 首次绑定 GitHub 并开启 GitHub Pages 自动部署

本项目已预先配置好：
- `vite.config.ts`：`base: './'`（配合 Hash 路由，零 404、兼容任意 GitHub Pages 子路径与自定义域名）；
- `.github/workflows/deploy.yml`：每次推送到 `main` 自动执行 `check:data → lint → build → deploy-pages`。

首次上线的 3 步操作：
1. 在 GitHub 创建一个新仓库（例如 `AgentHarnessLib`）；
2. 在本地项目根目录执行：
   ```bash
   git init
   git branch -M main
   git add -A
   git commit -m "feat: initialize AgentHarnessLib"
   git remote add origin https://github.com/<你的用户名>/<仓库名>.git
   git push -u origin main
   ```
3. 打开 GitHub 仓库 → **Settings** → **Pages** → **Build and deployment** → 将 **Source** 选为 **GitHub Actions**。约 1 分钟后即可通过 `https://<你的用户名>.github.io/<仓库名>/` 访问。

---

## 如何让 AI Agent 持续更新本站？

以后 OpenAI、Anthropic 或 Google 发布新文章/新论文时，直接把链接丢给任意 Coding Agent 并说：

> “请阅读仓库根目录的 `AGENTS.md`，把这篇新文章翻译并整理成中文精讲加入本站，补好配图并跑通校验后提交推送到 GitHub。”

Agent 会自动按照 [AGENTS.md](./AGENTS.md) 中的 6 步 SOP 完成内容入库、数据校验、构建并推送触发 GitHub Pages 自动上线。
