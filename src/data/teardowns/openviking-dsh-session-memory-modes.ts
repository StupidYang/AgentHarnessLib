import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openviking-dsh-session-memory-modes',
  repo: 'volcengine/OpenViking',
  repoUrl: 'https://github.com/volcengine/OpenViking',
  language: 'JavaScript',
  subsystem: 'memory',
  commitSha: 'e5612e818ee2eafaf4b8d2580104f547285ec1bc',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'OpenViking DSH 插件里，会话只读与 `off` 对已有记忆注入分别意味着什么？',
  subtitle: '拆解 `examples/dsh-memory-plugin/policy.mjs` 与 `index.test.mjs`：区分正常、只读（可查不可写）、关闭（剥离预注入且不读写）与子会话继承。',
  difficulty: '入门',
  readMinutes: 6,
  oneLiner:
    '很多用户在敏感会话里想关掉记忆，但不清楚 `read-only`（只读）和 `off`（关闭）到底差在哪：只读模式下仍可检索并注入已有记忆（包括 `search` 工具），只是拦截写工具与新记忆提交；而 `off` 模式不仅禁止读写，还会把已经预注入的记忆块从提示词里剥离干净，且子会话自动继承父会话的更严格策略。',
  keyFindings: [
    '`examples/dsh-memory-plugin/policy.mjs`（L55-85）通过 `normalizePolicy()` 与 `isOvWriteTool()` 区分读工具和写工具——特别注释 `search` 在 `read-only` 模式下即使服务端标记了其他属性也仍允许只读查询，但所有写入工具与新记忆沉淀被拦截。',
    '`examples/dsh-memory-plugin/index.test.mjs`（L168-204）的 `session privacy policy enforces read-only, off, pre-injected stripping, and parent inheritance` 一次性对照了四种策略组合：正常读写、只读（允许读与注入、拒绝写）、`off`（禁止读写并剥离预注入内容）以及子会话继承父会话隐私策略。',
    '适用边界须诚实说明：该实现位于 `examples/dsh-memory-plugin/` 示例插件及其单测中，展示的是插件层策略控制，不能外推或声称为平台级隐私安全证明。',
  ],
  sourceFiles: [
    {
      id: 'openviking-dsh-policy-tools',
      path: 'examples/dsh-memory-plugin/policy.mjs',
      symbol: 'isOvWriteTool',
      lines: [55, 88],
      role: '归一化会话记忆策略模式，区分 OpenViking MCP 写工具与允许在 `read-only` 下保留的只读查询工具（如 `search`）。',
    },
    {
      id: 'test-openviking-dsh-privacy',
      path: 'examples/dsh-memory-plugin/index.test.mjs',
      symbol: 'session privacy policy enforces read-only, off, pre-injected stripping, and parent inheritance',
      lines: [168, 204],
      role: '对照正常、只读、`off`（含剥离已预注入记忆）与子会话继承父策略四种场景。',
    },
  ],
  diagramTitle: 'OpenViking DSH 示例插件：正常 / read-only / off 三档会话记忆模式对照',
  diagramCaption: 'read-only 保留已有记忆读取与注入但禁写；off 同时禁读禁写并剥离已预注入片段；子会话继承父策略。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="OpenViking DSH 会话记忆模式对照">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="248" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="142" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">正常模式（default）</text>
  <text x="142" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">已有记忆注入：允许</text>
  <text x="142" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">读/搜工具：允许</text>
  <text x="142" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">写工具与捕获提交：允许</text>

  <rect x="286" y="24" width="248" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">只读模式（read-only）</text>
  <text x="410" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">已有记忆注入：允许</text>
  <text x="410" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">search 等读工具：允许</text>
  <text x="410" y="132" font-size="11.5" text-anchor="middle" fill="var(--accent)">写工具与新记忆落盘：拦截</text>

  <rect x="554" y="24" width="248" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="678" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">关闭模式（off）</text>
  <text x="678" y="84" font-size="11.5" text-anchor="middle" fill="var(--accent)">已有记忆注入：禁止并剥离</text>
  <text x="678" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">读写工具：全部关闭</text>
  <text x="678" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">子会话：继承父会话策略</text>

  <rect x="18" y="180" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="203" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">范围仅限 examples/dsh-memory-plugin 示例插件及其单测，不声称平台级隐私证明。</text>
</svg>`,
  sections: [
    {
      heading: '三档策略与子会话继承：为什么 `off` 还要主动剥离已预注入的记忆块',
      body: [
        '在 `examples/dsh-memory-plugin/policy.mjs` 中，插件把会话记忆权限拆成正常、`read-only` 与 `off` 三档：`read-only` 面向“想利用过往知识、但不想把本次敏感对话沉淀进长期记忆”的场景，保留检索和已有记忆注入（含 `search` 工具），但通过 `isOvWriteTool()` 拦掉一切写工具与会话捕获提交。',
        '`off` 则面向完全隔离场景：不仅关闭读写工具，在提示词阶段还会把任何已经预注入的记忆片段剥离掉，防止残留上下文泄露。子会话通过父链继承父会话策略，避免主会话设了 `off` 或 `read-only` 却被派生子会话绕过（`index.test.mjs` L168-204 静态核验，仅限该示例插件范围）。',
      ],
      evidence: ['openviking-dsh-policy-tools', 'test-openviking-dsh-privacy'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地执行 `examples/dsh-memory-plugin` 的 Node 测试；结论基于固定提交 `e5612e81` 示例插件源码与单测静态核对，不构成平台级隐私合规证明。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `e5612e81` 的 `policy.mjs` 与 `index.test.mjs`：覆盖正常、只读、关闭（含预注入剥离）与子会话继承用例。',
    assertion:
      '只读允许读取与注入但禁写；`off` 禁读写且剥离预注入记忆；子会话继承父会话策略。',
    result:
      '本轮未在本地运行 Node 测试；结论基于固定提交 `e5612e818ee2eafaf4b8d2580104f547285ec1bc` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地测试，且范围仅限 `examples/dsh-memory-plugin` 示例插件，不覆盖其他宿主或平台级数据隔离。',
    command:
      '在 OpenViking/examples/dsh-memory-plugin 目录运行：node --test index.test.mjs',
  },
  invariants: [
    '`read-only` 仅禁止写工具与记忆沉淀提交，仍允许已有记忆注入与只读 `search`。',
    '`off` 必须同时禁止读写并剥离已预注入的记忆片段，且子会话必须继承父会话策略不得降级放宽。',
  ],
  codeExcerpts: [
    {
      title: '只读模式保留 search 并拦截其余写工具',
      lang: 'js',
      code: `// read-only 放行 search，拦截所有写入与会话提交；off 进一步剥离预注入记忆
if (policy === "read-only" && isOvWriteTool(name, toolDef)) {
  return denyWrite();
}`,
      caption: '本站伪代码，提炼 `policy.mjs` 对只读与关闭模式的策略执行边界。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: 'e5612e8',
      url: 'https://github.com/volcengine/OpenViking/commit/e5612e818ee2eafaf4b8d2580104f547285ec1bc',
      change: '在 `examples/dsh-memory-plugin` 中区分 `read-only`、`off`（含剥离预注入）与子会话继承策略。',
    },
  ],
  engineeringChecklist: [
    '给会话记忆开关区分“只读（可用旧记忆但不记新对话）”和“完全关闭（连预注入旧记忆也剥离）”。',
    '派生子会话时强制继承父会话的记忆隐私模式，防止子代理偷偷把敏感上下文写回记忆库。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'tools-and-mcp'],
  relatedArticleIds: ['anthropic-agent-memory'],
};

export default teardown;
