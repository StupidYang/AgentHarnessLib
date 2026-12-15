# AgentHarnessLib · Agent Harness 知识库

一套中文的 Agent Harness 教程与工程案例库。从手写一个最小 Agent 循环开始，逐步加入工具、审批、上下文、后台任务和评测，再对照开源实现与团队的实际工程经验。

**[打开网站](https://stupidyang.github.io/AgentHarnessLib/)** · [GitHub Actions](https://github.com/StupidYang/AgentHarnessLib/actions/workflows/deploy.yml)

## 从哪里开始

| 入口 | 适合什么时候看 |
| --- | --- |
| [前沿雷达](https://stupidyang.github.io/AgentHarnessLib/#/radar) | 筛选项目与近期代码改动，查看同一提交里变动的测试文件。 |
| [源码拆解](https://stupidyang.github.io/AgentHarnessLib/#/teardowns) | 按子系统读实际案例，从正文跳到固定版本的实现与回归测试。 |
| [基础教程 Step 00–11](https://stupidyang.github.io/AgentHarnessLib/#/fundamentals/setup-env) | 想手写一套最小 Harness。从原生模型客户端开始，最后组装交互式 CLI。第一课有 Bash 和 PowerShell 两套起步命令。 |
| [动手实战 Lab](https://stupidyang.github.io/AgentHarnessLib/#/labs/lab-s01-loop) | 想单独练一个机制，例如工具分派、Hooks、上下文编译或断点续跑。 |
| [路线与知识图谱](https://stupidyang.github.io/AgentHarnessLib/#/roadmap) | 想按阶段学习，或从某个技术主题跳到对应课程和原文。打卡只保存在当前浏览器；网站导航和页脚可直接返回仓库。 |
| [一手文献与工程案例](https://stupidyang.github.io/AgentHarnessLib/#/library) | 想按发布方或主题筛选，阅读中文导读、官方中文版或站内授权内容。可复制网址分享当前筛选。 |
| [OpenAI / Anthropic / Google 对比](https://stupidyang.github.io/AgentHarnessLib/#/compare) | 想横向比较三家的技术路线。新增国内案例和 LangChain 文章归入文献库，不混进三家对比。 |

### 近期收录的工程案例

- [DeepSeek：压缩后怎样重建同一份上下文](https://stupidyang.github.io/AgentHarnessLib/#/library/deepseek-harness-compaction)
- [美团：如何校准 Agent 评测器](https://stupidyang.github.io/AgentHarnessLib/#/library/meituan-merchant-agent-eval)
- [蚂蚁：怎样公平比较代码检索方案](https://stupidyang.github.io/AgentHarnessLib/#/library/ant-embeddings-vs-grep)
- [滴滴：怎样验收任务并把经验写回知识库](https://stupidyang.github.io/AgentHarnessLib/#/library/didi-helixharness-knowledge-archive)
- [LangChain：离线分数涨了，为什么还要做线上对照](https://stupidyang.github.io/AgentHarnessLib/#/library/langchain-docs-agent-trace-eval)

## 收录标准

只收一手材料：作者发布的论文、官方技术文档、开源实现或工程复盘。优先选能解释实现机制、给出可复查实验、或明确写出失败边界的资料。不按厂商凑数，也不把发布稿和榜单数字当作工程证据。

- **中文导读**：本站原创解读，附原文，并区分原文结论、局限和本站建议。
- **官方中文**：直接连到发布方同一资料的中文版。
- **站内授权原文 / 全文译文**：只在核实对应版本的许可后发布，保留原文版本、署名、许可证及适用声明。未确认许可时不转载全文，也不把导读标成译文。

## 本地运行与检查

网站使用 Vite、React 和 TypeScript。建议使用与 CI 一致的 **Node.js 24**。

```bash
git clone https://github.com/StupidYang/AgentHarnessLib.git
cd AgentHarnessLib
npm ci
npm run dev
```

```bash
npm run check:data   # 检查课程、文章、图谱引用及授权文件
npm run test:radar   # 离线回放雷达筛选用例
npm run lint
npm run build        # 构建产物位于 dist/
npm run preview      # 预览构建产物
```

## 两个 AI 的工作交接

- [每日巡检提示词](docs/prompts/daily-radar.md) 用于发现新项目、核实代码改动和维护[任务看板](docs/TEARDOWN-TASK-BOARD.md)。运行 `npm run watch:repos` 生成 `watch/radar-latest.md` 和 `src/data/radarSnapshot.json`。网页展示上次扫描的 UTC 快照。提交样本有限，需要手动补查遗漏时段。读取失败时默认保留旧文件，`--allow-partial` 仅供明确接受缺口的临时诊断。
- [看板写稿提示词](docs/prompts/teardown-writer.md) 用于按任务号写新稿、跟踪演进或纠错。用 `npm run check:sources -- <文章ID>` 在线核对，或用 `npm run check:sources -- --local <上游目录> <文章ID>` 读取本地 Git 对象。带 id 的来源会额外检查行段和符号文本。测试是否运行和结论是否成立需要单独确认。

## 内容维护与部署

基础教程和 Lab 分别在 [`src/data/fundamentals.ts`](./src/data/fundamentals.ts) 与 [`src/data/labs.ts`](./src/data/labs.ts)。国内工程案例、LangChain 等补充资料集中在 [`src/data/articlesEngineering.ts`](./src/data/articlesEngineering.ts)。具体入库步骤见 [`AGENTS.md`](./AGENTS.md)。

给 Coding Agent 的更新指令：

> 先读 `AGENTS.md`，检查这份一手资料是否重复、是否值得收录。确认精确版本和许可：允许公开发布才放授权原文或译文，否则写中文导读并附原文链接；有同一资料的官方中文版也附上。跑完数据校验、Lint 和构建再提交，推送后核对部署结果。

推送到 `main` 会触发 [部署工作流](./.github/workflows/deploy.yml)。构建通过后还要确认 `Deploy to GitHub Pages` 成功。若在自己的 Fork 部署，到仓库 **Settings → Pages** 把发布源设为 **GitHub Actions**；站点使用 Hash 路由和相对资源路径，可部署在项目子路径下。
