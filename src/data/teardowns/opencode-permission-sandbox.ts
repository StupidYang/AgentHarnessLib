import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opencode-permission-sandbox',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript / Rust',
  subsystem: 'sandbox',
  commitSha: 'd916b9a71b96bc1228586c0efe189ced59dc0bfe',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'OpenCode 的权限规则，为什么换一种组合方式就变了？',
  subtitle: '用同一条允许规则比较覆盖与后备组合',
  domain: '权限与审批',
  mechanisms: ['权限继承', '人工审批', '并发控制'],
  scenarios: ['限制操作权限', '审批后继续执行'],
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '假设基础规则要求某项操作询问用户，项目规则明确允许。两种组合看起来都会允许。把基础规则换成明确拒绝，差异才出现。',
  keyFindings: ['覆盖规则可以改变明确结论，后备规则只处理待询问或未命中的情况。', '同一普通规则列表中，后面的匹配项优先于前面的匹配项。'],
  sourceFiles: [
    {
      id: "reply-no-source",
      commitSha: "35d00b0cdc354bbed885f30dc0290924ee40dbfd",
      path: "packages/core/src/permission.ts",
      symbol: "if (messageID === undefined) return",
      lines: [487, 522],
      role: "无来源时只完成当前请求",
    },
    {
      id: "reply-no-source-test",
      commitSha: "35d00b0cdc354bbed885f30dc0290924ee40dbfd",
      path: "packages/core/test/permission.test.ts",
      symbol: "rejecting a request without a source",
      lines: [1093, 1120],
      role: "同源与无来源审批对照",
    },
    {
      id: "reply-undefined-compare",
      commitSha: "26d46dfbf6690e7e22d3d5b6989963ee4a3c0f96",
      path: "packages/core/src/permission.ts",
      symbol: "item.request.source?.messageID !== existing.request.source?.messageID",
      lines: [490, 510],
      role: "另一版按两个可空 ID 直接比较",
    },
    {
      id: "unattended-wildcard",
      commitSha: "35d00b0cdc354bbed885f30dc0290924ee40dbfd",
      path: "packages/core/src/permission.ts",
      symbol: "fromRules(unattended)",
      lines: [375, 390],
      role: "降级后用无人值守授权再判",
    },
    {
      id: "unattended-wildcard-test",
      commitSha: "35d00b0cdc354bbed885f30dc0290924ee40dbfd",
      path: "packages/core/test/permission.test.ts",
      symbol: "allows empty-resource requests when Unattended explicitly allows wildcards",
      lines: [320, 351],
      role: "无资源的请求可被显式通配允许",
    },
    {
      id: "unattended-resource-guard",
      commitSha: "26d46dfbf6690e7e22d3d5b6989963ee4a3c0f96",
      path: "packages/core/src/permission.ts",
      symbol: "effect === \"ask\" || input.resources.length > 0",
      lines: [375, 392],
      role: "对钩子降级加入资源非空守卫",
    },
    {
      id: "reply-publication-fails",
      commitSha: "35d00b0cdc354bbed885f30dc0290924ee40dbfd",
      path: "packages/core/test/permission.test.ts",
      symbol: "keeps a request answerable",
      lines: [894, 947],
      role: "发布失败可重答，保存失败释放工具",
    },
    { id: 'edit-missing-with-deny', commitSha: '566f3034388131a3423d2d4cc4c570e2fff352ea', path: 'packages/core/src/tool/plugin/edit.ts', symbol: 'permission.assertNotDenied', lines: [449, 482], role: '无法构造修改时仍检查显式拒绝，不发起审批' },
    { id: 'edit-deny-no-match-test', commitSha: '566f3034388131a3423d2d4cc4c570e2fff352ea', path: 'packages/core/test/tool-edit.test.ts', symbol: 'denied edit does not disclose whether oldString matches', lines: [357, 389], role: '匹配和缺失在 deny 下都报同一错误，零文件写入' },
    {
      path: 'packages/core/src/permission/policy.ts',
      symbol: 'matchLast',
      role: '规则追加、后备组合及最后命中',
      id: 'ref-1',
      lines: [74, 103],
    },
    {
      path: 'packages/core/src/permission/policy.ts',
      symbol: 'evaluateRule',
      role: '递归比较 override、fallback 及默认询问',
      id: 'ref-2',
      lines: [105, 126],
    },
    { id: 'claim-approval', commitSha: '26d46dfbf6690e7e22d3d5b6989963ee4a3c0f96', path: 'packages/core/src/permission.ts', symbol: 'const claim', lines: [233, 270], role: '认领、失败回填和清理进行中的身份' },
    { id: 'duplicate-reply', commitSha: '26d46dfbf6690e7e22d3d5b6989963ee4a3c0f96', path: 'packages/core/test/permission.test.ts', symbol: 'settles a request once', lines: [839, 865], role: '阻塞回复发布以制造并行结案' },
    { id: 'reject-siblings', commitSha: '26d46dfbf6690e7e22d3d5b6989963ee4a3c0f96', path: 'packages/core/test/permission.test.ts', symbol: 'rejects sibling requests', lines: [1067, 1084], role: '拒绝仅影响同一步的审批' },
    { id: 'edit-preview-copy', commitSha: '566f3034388131a3423d2d4cc4c570e2fff352ea', path: 'packages/core/src/file-write.ts', symbol: 'FileWrite.authorize', lines: [56, 79], role: '单文件 diff 脱离权限 hook 可变对象' },
    { id: 'edit-preview-reuse', commitSha: '566f3034388131a3423d2d4cc4c570e2fff352ea', path: 'packages/core/src/tool/plugin/edit.ts', symbol: 'preview && result.resource', lines: [520, 531], role: '结果满足预测时复用原预览' },
    { id: 'edit-preview-hook-test', commitSha: '566f3034388131a3423d2d4cc4c570e2fff352ea', path: 'packages/core/test/tool-edit.test.ts', symbol: 'isolates returned metadata', lines: [1075, 1101], role: 'hook 改 patch 不污染最终结果' },
  ],
  diagramTitle: '同一条补充规则，组合方式不同',
  diagramCaption: '固定补充规则为 allow，假设动作与资源均匹配。',
  diagramSvg: `<svg viewBox="0 0 820 208" width="820" height="208" role="img" aria-label="同一条补充规则，组合方式不同">
<rect x="1" y="1" width="818" height="206" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">基础结论</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">使用 override</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">使用 fallback</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">deny</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">allow</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">deny</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">ask</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">allow</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">allow</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">未命中</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">allow</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">allow</text>
</svg>`,
  sections: [
    {
      heading: '同一层的顺序如何生效？',
      body: [
        '普通规则列表从后向前寻找同时匹配动作和资源的条目。`override` 对普通列表追加新规则；对于已经组合的策略，先尝试新层，未命中才回到基础层。',
        '因此把项目配置作为覆盖层时，后来的明确匹配可以改变原有结论。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '基础层已经拒绝时还读后备层吗？',
      body: [
        '`fallback` 先求基础结果。如果已经得到 allow 或 deny，就原样返回。只有没有匹配或者结果是 ask 时，才尝试后备策略。',
        '两层都未给出可用结论时，公开求值入口默认询问。评审配置应把明确拒绝、要求询问、未命中分为三个测试。',
      ],
      evidence: ['ref-2'],
    },
    {
      heading: '多人回复同一审批，先认领才能结案',
      body: [
        '两个客户端几乎同时点同一条审批。服务先按请求 ID 和对象身份从 pending 移除并放入 settling，认领者才发布回复。发布出错且请求仍有效时还给 pending。关停中发布失败时转为取消，使等待者能够退出。',
        '上游回归阻塞第一条 `once` 的回复发布，再提交 `always`。第二条得到 `NotFoundError`，最终只观察到 `once`，项目保存授权为空。另一条回归用两组工具步骤验证显式否决会拒掉同一步的兄弟请求，而不同步骤仍可回答。',
      ],
      evidence: ['claim-approval', 'duplicate-reply', 'reject-siblings'],
    },
    {
      heading: "无来源的审批是否联动，要按提交核对",
      body: ["35d00b0c 的拒绝路径先结束当前请求，有 source.messageID 才会继续拒绝同一会话、同一 message 的请求。回归拒绝两条无来源请求中的第一条，另一条仍 pending。26d46dfb 直接比较两个可能不存在的 ID，两个都缺失时会通过相等判断。它的不同步骤回归无法代替无来源的反例。","35d00b0c 另测事件发布和保存失败。发布失败时，首次 always 不保存且请求仍可重答。随后 once 能放行工具。若回复已经发布而保存规则失败，调用方收到错误，工具仍可退出。关停发布失败时，两个等待者都收到取消。","两个提交的无人值守规则也不同。35d00b0c 让经钩子从 allow 降到 ask 的请求重新评估。空资源加显式通配允许时通过，缺授权则拒绝。26d46dfb 额外要求原本就是 ask，或者资源非空，这条降级候选不再通过。后者由实现确认。"],
      evidence: ["reply-no-source","reply-no-source-test","reply-undefined-compare","unattended-wildcard","unattended-wildcard-test","unattended-resource-guard","reply-publication-fails"],
    },
    {
      heading: '授权预览与工具结果需要各自拥有数据',
      body: [
        '编辑唯一匹配或允许替换全部时，工具才生成单文件 diff 给审批 hook。若匹配失败且无法构造可批准的修改，则只调用 assertNotDenied，已有显式 deny 仍优先。回归把相同文件的匹配值和缺失值各请求一次，两次同报 Permission denied，零写入，调用方无法从报错推断旧文本是否存在。写入及格式化结束后，如果路径和文本符合预测，工具直接复用自己的预览作为结果。单文件分支在 `FileWrite.authorize` 传给 hook 前浅拷贝 diff，hook 变动预览 patch 就不会污染工具返回。',
        '测试 hook 将其可见的 `files[0].patch` 改写，最终完成结果仍带实际的 before / after patch。这里可核实的是单文件 diff 的浅拷贝及字段级变动。',
      ],
      evidence: ['edit-preview-copy', 'edit-preview-reuse', 'edit-preview-hook-test', 'edit-missing-with-deny', 'edit-deny-no-match-test'],
    },
  ],
  invariants: ['后备规则不能改写基础层已经给出的明确允许或拒绝。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'd916b9a',
      url: 'https://github.com/anomalyco/opencode/commit/d916b9a71b96bc1228586c0efe189ced59dc0bfe',
      change: '首次建立 OpenCode 权限代数、ManagedPolicy、Worktree 策略与 Rust process-daemon v9 源码拆解。',
    },
    {
      date: '2026.12.24',
      ref: '审校 d916b9a7',
      url: 'https://github.com/anomalyco/opencode/commit/d916b9a71b96bc1228586c0efe189ced59dc0bfe',
      change: '覆盖规则可以改变明确结论，后备规则只处理待询问或未命中的情况。',
    },
    {
      date: '2026.12.31',
      ref: '人工审批竞争',
      url: 'https://github.com/anomalyco/opencode/commit/26d46dfbf6690e7e22d3d5b6989963ee4a3c0f96',
      change: '补入异步回复发布期间的认领和失败还回。',
    },
    {
      date: '2026.12.31',
      ref: '编辑预览对象归属',
      url: 'https://github.com/anomalyco/opencode/commit/566f3034388131a3423d2d4cc4c570e2fff352ea',
      change: '补入单文件权限预览与编辑结果之间的对象隔离。',
    },
    { date: '2026.12.31', ref: '35d00b0c', url: 'https://github.com/anomalyco/opencode/commit/35d00b0cdc354bbed885f30dc0290924ee40dbfd', change: '补无来源请求独立拒绝、发布与保存失败的分界，以及无人值守空资源审批的该版本规则。' },
  ],
  engineeringChecklist: ['固定动作和资源，对比同一项目规则放在覆盖层和后备层的结果。', '分别输入基础拒绝、询问及未命中，检查最终决策。', '让第一个回复停在发布边界，再交第二个回复并查看保存规则。', '测试允许 hook 改自己的预览字段仍能返回可信的编辑结果。'],
  relatedLessonIds: ['agent-loop-protocol', 'tools-and-mcp'],
  relatedArticleIds: ['anthropic-claude-code-best-practices', 'openai-harness-engineering'],
  verification: {
    input: "让基础规则命中 deny、叠加规则命中 allow。另并行提交两种回复，切换有无来源与发布或保存失败，并测试无人值守与编辑预览。",
    assertion: "规则 override 得 allow，fallback 保留 deny。并发只发布一次，落败 always 不保存。35d00b0c 的无来源拒绝只结束当前请求，发布失败仍可重答。显式 deny 使文本匹配与缺失同报错且不写入，可变预览不污染工具结果。",
    result: "静态核对首稿求值机制与各版审批和单文件 diff 的上游断言，未运行测试。",
    limit: "规则求值不证明系统沙箱生效。审批反例只适用于对应固定提交，未验证事务持久化、真实并发客户端或多文件嵌套预览。",
  },
};

export default teardown;
