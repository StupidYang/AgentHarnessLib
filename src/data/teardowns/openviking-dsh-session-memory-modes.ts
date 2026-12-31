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
  title: 'OpenViking 会话设成只读，已经注入的记忆会消失吗？',
  subtitle: '比较 read-only 和 off 的搜索、写入与已有提示',
  domain: '记忆系统',
  mechanisms: ['权限继承', '上下文注入', '记忆更新'],
  scenarios: ['限制操作权限', '记忆过期或串用'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '用户可能只想避免写入新记忆，也可能连过去的记忆都不希望带入本轮。两个需求对应不同的输入和工具行为。',
  keyFindings: ['父会话策略的解析有深度限制，关闭模式还要处理已有提示内容。', '只读模式仍能发起搜索，完全关闭还需要检查提交给模型的最终内容。'],
  sourceFiles: [
    {
      id: 'openviking-dsh-policy-tools',
      path: 'examples/dsh-memory-plugin/policy.mjs',
      symbol: 'isOvWriteTool',
      lines: [55, 88],
      role: '归一化会话记忆策略模式，区分 OpenViking MCP 写工具与允许在 `read-only` 下保留的只读查询工具（如 `search`）。',
    },
    {
      id: 'ref-2',
      path: 'examples/dsh-memory-plugin/policy.mjs',
      symbol: 'getSessionPolicy',
      lines: [147, 164],
      role: '沿父会话向上组合更严格的策略',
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
      heading: '只读时仍能做什么？',
      body: ['插件测试在 read-only 下拦截写入工具，仍允许搜索。它检查发出了搜索请求，同时没有向会话提交接口发送请求。只看“写工具不能调用”，还无法区分只读与完全关闭。'],
      evidence: ['openviking-dsh-policy-tools', 'test-openviking-dsh-privacy'],
    },
    {
      heading: '父会话已经关闭时，子会话会怎样？',
      body: [
        '策略解析沿父会话关系取限制更严的一项，遇到 off 就可以提前结束。测试给子会话准备已经注入的内容，最终只留下用户原始消息，也没有新的服务请求。',
        '代码还用已访问集合防止循环，向上查找有 16 层上限。不能凭这个实现承诺任意深度都能读取所有祖先设置。',
      ],
      evidence: ['ref-2', 'test-openviking-dsh-privacy'],
    },
  ],
  verification: {
    input: '先开启只读模式，再给父会话设置 off，向子会话提供已经含记忆的输入。',
    assertion: '只读仍发出搜索，子会话关闭后只保留原始用户输入且未发送请求。',
    result: '已在固定版本 e5612e81 核对 isOvWriteTool、getSessionPolicy、session privacy policy enforces read-only, off, pre-injected stripping, and parent inheritance。',
    limit: '本次未运行上游测试。只针对 DSH 示例插件，不证明其他记忆入口也遵循该设置。',
  },
  invariants: ['关闭记忆必须同时处理将来可能发生的读取和已经进入上下文的内容。'],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: 'e5612e8',
      url: 'https://github.com/volcengine/OpenViking/commit/e5612e818ee2eafaf4b8d2580104f547285ec1bc',
      change: '在 `examples/dsh-memory-plugin` 中区分 `read-only`、`off`（含剥离预注入）与子会话继承策略。',
    },
    {
      date: '2026.12.24',
      ref: '审校 e5612e81',
      url: 'https://github.com/volcengine/OpenViking/commit/e5612e818ee2eafaf4b8d2580104f547285ec1bc',
      change: '父会话策略的解析有深度限制，关闭模式还要处理已有提示内容。',
    },
  ],
  engineeringChecklist: ['对相同问题切换 read-only 和 off，分别统计搜索与写入。', '给子会话预先注入一段记忆，检查关闭后实际交给模型的消息。'],
  relatedLessonIds: ['memory-and-long-running', 'tools-and-mcp'],
  relatedArticleIds: ['anthropic-agent-memory'],
};

export default teardown;
