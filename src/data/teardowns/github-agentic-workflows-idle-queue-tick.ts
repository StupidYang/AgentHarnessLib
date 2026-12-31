import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'github-agentic-workflows-idle-queue-tick',
  repo: 'github/gh-aw',
  repoUrl: 'https://github.com/github/gh-aw',
  language: 'JavaScript',
  subsystem: 'runtime-protocol',
  commitSha: '5e7a0efb0ae75d2cfbc5d39e13181080c7e69e64',
  analyzedDate: '2026.12',
  sortOrder: 20261216,
  title: 'GitHub Agentic Workflows 队列巡检没有工作，如何和漏输出或真正派发区分？',
  subtitle: '拆解 `work_queue_mcp_server.cjs`：通过显式 `work_queue_idle` 意图工具区分“明确空闲”与“漏调工具”，并按快照角色硬隔离权限。',
  domain: '任务调度',
  mechanisms: ['队列调度', '参数校验', '权限继承'],
  scenarios: ['任务排队与阻塞', '判断任务是否完成'],
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '定时巡检工作队列的 Dispatcher Agent 如果这轮发现没活可派就直接结束回复，外层编排器怎么分清它是“真的确认队列空闲”，还是“半路崩溃/忘了调队列工具”？`github/gh-aw` 为 `dispatcher` 角色注册了显式零参数工具 `work_queue_idle`，要求空轮次也必须显式落盘一个 `idle` 控制意图，且不消耗派发限额、禁止与其它控制意图混用。',
  keyFindings: [
    '`createWorkQueueTools()`（`work_queue_mcp_server.cjs` L287-304）严格按 v6 快照中的 `snapshot.role` 注册工具：只有 `dispatcher` 获得 `work_queue_submit`、`work_queue_dispatch_next` 与 `work_queue_idle`；`worker` 只能拿到 `work_queue_finish`（及按策略允许的 `submit`），绝不暴露 `idle` 或 `dispatch_next`。',
    '`work_queue_idle` 定义为封闭空参数对象（`additionalProperties: false`），调用后通过 `stageControlIntent(snapshot, "idle", {}, ...)` 落盘显式空闲意图；工具描述明确约定“仅在未暂存任何其他队列控制意图时调用一次”，避免同一轮次既派发又报空闲的混合批次。',
    '启动前 `loadWorkQueueSnapshot()`（L38-58）对 v6 信封做字节上限、协议版本号、角色合法性与编译角色一致性校验，非法角色或超限快照直接拒绝启动，不进入工具调度。',
  ],
  sourceFiles: [
    {
      id: 'ghaw-snapshot-validate',
      path: 'actions/setup/js/work_queue_mcp_server.cjs',
      symbol: 'loadWorkQueueSnapshot',
      lines: [38, 58],
      role: '严格校验 v6 工作队列快照大小上限、版本号、账本格式与 `ROLES` 合法性。',
    },
    {
      id: 'ghaw-work-queue-idle',
      path: 'actions/setup/js/work_queue_mcp_server.cjs',
      symbol: 'work_queue_idle',
      lines: [287, 305],
      role: '按 `snapshot.role` 注册工具：仅为 `dispatcher` 暴露封闭空参 `work_queue_idle`，暂存显式 `"idle"` 控制意图。',
    },
    {
      id: 'test-ghaw-role-and-intents',
      path: 'actions/setup/js/work_queue_mcp_server.test.cjs',
      symbol: 'registers tools by snapshot role',
      lines: [94, 115],
      role: '验证按快照角色隔离注册工具，防止 leaf worker 越权暂存或派发工作。',
    },
    {
      id: 'test-ghaw-stage-control',
      path: 'actions/setup/js/work_queue_mcp_server.test.cjs',
      symbol: 'stages dispatch_next and submit intents without Work selectors',
      lines: [253, 285],
      role: '验证 `dispatch_next`、`submit` 与 `finish` 意图的暂存格式及归属校验。',
    },
  ],
  diagramTitle: 'gh-aw 队列巡检 MCP 协议：显式 idle 意图 vs 派发意图 vs 角色隔离',
  diagramCaption: '把“确认无工作”做成显式工具调用，才能把空轮次、漏输出和真正派发在账本里彻底分开。',
  diagramSvg: `<svg viewBox="0 0 820 242" width="820" height="242" role="img" aria-label="GitHub Agentic Workflows 队列空闲意图与角色隔离">
  <rect x="1" y="1" width="818" height="240" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="186" height="146" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="111" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">v6 队列快照准入</text>
  <text x="111" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">loadWorkQueueSnapshot</text>
  <text x="111" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">校验版本 v6 / 体积上限</text>
  <text x="111" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">校验 snapshot.role</text>

  <path d="M208 66h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 134h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="240" y="24" width="562" height="68" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="46" font-size="12" font-weight="700" fill="var(--accent)">role == "dispatcher" → submit / dispatch_next / work_queue_idle</text>
  <text x="256" y="66" font-size="11.5" fill="var(--text)">无工作可派时显式调用 work_queue_idle({}) → 暂存 "idle" 意图（不消耗派发限额）</text>
  <text x="256" y="83" font-size="11.5" fill="var(--text-secondary)">与“未调用任何控制工具的漏输出”及“混合批次”明确区分</text>

  <rect x="240" y="104" width="562" height="66" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="126" font-size="12" font-weight="700" fill="var(--accent)">role == "worker" → 仅 state / finish（及受控子 submit）</text>
  <text x="256" y="146" font-size="11.5" fill="var(--text-secondary)">不注册 dispatch_next 或 work_queue_idle，从协议入口封死越权控制</text>

  <rect x="18" y="186" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="209" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">注意：队列派发限额控制的是调度预算，不等同于 GitHub Actions 托管计费账单。</text>
</svg>`,
  sections: [
    {
      heading: '为什么“什么都没干”也需要一个显式工具调用 `work_queue_idle`',
      body: [
        '在无人值守的定时巡检工作流里，如果规定“没活干就直接结束、不调用任何工具”，编排层就会面临经典二义性：一个没有产生任何控制意图的 tick，究竟是队列真的空了，还是模型偷懒/超时/格式出错漏掉了输出？',
        '`github/gh-aw` 在 `work_queue_mcp_server.cjs`（L288-298）中为 `dispatcher` 角色显式加入了 `work_queue_idle` 工具：它不接受任何多余字段（`additionalProperties: false` + `closed(args, [], [], "work_queue_idle")`），调用后向意图文件写入 `"idle"` 控制记录。这样编排层就能一眼区分三件事：有工作项的 `dispatch_next`/`submit`、合法确认无活的显式 `idle`（不触发派发、不消耗派发限额），以及什么控制意图都没留下的异常漏输出。',
      ],
      evidence: ['ghaw-work-queue-idle'],
    },
    {
      heading: '按快照角色封死越权工具与严格 v6 信封校验',
      body: [
        '在注册工具之前，`loadWorkQueueSnapshot()` 先对快照文件做体积上限、协议版本 `version === 6`、交易日志大小以及 `role` 白名单校验；`createWorkQueueTools()` 严格依据 `snapshot.role` 决定暴露哪些工具——`worker` 看不到 `work_queue_dispatch_next` 和 `work_queue_idle`，若 leaf worker 不允许提交子任务则连 `submit` 也不会注册。',
        '`work_queue_mcp_server.test.cjs` 验证了角色隔离、封闭 schema 校验以及 `dispatch_next`/`submit`/`finish` 意图暂存契约。需要明确边界的是：这里控制的是队列的派发意图与限额，未实测 GitHub 托管运行时的真实计费，派发限额也不等同于账单。',
      ],
      evidence: ['ghaw-snapshot-validate', 'test-ghaw-role-and-intents', 'test-ghaw-stage-control'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地执行 `github/gh-aw` 的测试套件，也未验证 GitHub Actions 托管账单；结论基于固定提交 `5e7a0efb` 的 `work_queue_mcp_server.cjs` 与 `work_queue_mcp_server.test.cjs` 静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `5e7a0efb` 的 `work_queue_mcp_server.cjs` 与 `work_queue_mcp_server.test.cjs`：覆盖 v6 快照校验、按角色工具注册及 `work_queue_idle` / `dispatch_next` 意图暂存。',
    assertion:
      '`dispatcher` 注册封闭空参 `work_queue_idle` 暂存 `"idle"` 意图；`worker` 不暴露调度器控制工具；非法版本/超限/角色冲突快照被拒绝。',
    result:
      '本轮未在本地运行 `gh-aw` 测试套件；结论基于固定提交 `5e7a0efb0ae75d2cfbc5d39e13181080c7e69e64` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 4 条引用路径、行号与符号文本。',
    limit:
      '未运行本地测试，未验证上游 `work_queue_intents.cjs` 的混合批次合并规则细节与 GitHub Actions 实际计费。',
    command:
      '在 gh-aw/actions/setup/js 目录安装依赖后运行：node --test work_queue_mcp_server.test.cjs',
  },
  invariants: [
    '定时巡检调度器必须通过显式 `work_queue_idle` 表达合法空闲轮次，从而与“未产出任何控制意图的异常漏输出”区分开。',
    'MCP 工具暴露必须按经过校验的快照角色严格隔离，禁止 worker 访问调度器控制面工具。',
  ],
  codeExcerpts: [
    {
      title: '按角色注册封闭空参 work_queue_idle',
      lang: 'js',
      code: `if (snapshot.role === "dispatcher") {
  tools.push(submitTool, dispatchTool, {
    name: "work_queue_idle",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    handler: (args) => {
      closed(args, [], [], "work_queue_idle");
      return stageControlIntent(snapshot, "idle", {}, undefined, options);
    },
  });
}`,
      caption: '摘自 `work_queue_mcp_server.cjs` 核心注册逻辑，展示如何用显式空闲意图消除空巡检二义性。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.16',
      ref: '5e7a0ef',
      url: 'https://github.com/github/gh-aw/commit/5e7a0efb0ae75d2cfbc5d39e13181080c7e69e64',
      change: '在工作队列 MCP 服务器中按 v6 快照角色隔离工具，并为 `dispatcher` 提供显式 `work_queue_idle` 意图以区分合法空闲与漏输出。',
    },
  ],
  engineeringChecklist: [
    '设计定时巡检 Agent 时，给“确认本轮无事可做”提供一个显式无参工具（如 `idle` / `noop`），把“无工具调用”一律视为异常失败。',
    '把 Agent 的调度权限收敛在 MCP 工具注册阶段（按角色白名单暴露），不要把所有控制工具全暴露再靠提示词叮嘱“不要调”。',
    '把业务派发限额（`max_dispatches`）和云平台计费账单分开监控，不要互相替代。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
