import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openviking-context-db',
  repo: 'volcengine/OpenViking',
  repoUrl: 'https://github.com/volcengine/OpenViking',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'ed367d762ddb2fed535f58291487a25cf6d68004',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'OpenViking 召回一批候选后，哪些文件真的要读正文？',
  subtitle: '从候选详情层级到同名资料文件的筛选',
  domain: '检索与RAG',
  mechanisms: ['预算分配', '上下文注入', '结果校验'],
  scenarios: ['控制调用成本', '检索结果不准'],
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '结果里有一个项目说明、一份用户资料和一个目录。把每个候选的正文都取回来再裁剪，会把大量时间花在最后根本不展示的内容上。',
  keyFindings: ['正文读取取决于计划层级和摘要长度，不能用文件名统一过滤所有 profile.md。', '概要已经足够时可以避免正文读取，过长的摘要却可能需要重新读取正文。'],
  sourceFiles: [
    {
      path: 'openviking/retrieve/context_assembler/tiers.py',
      symbol: 'tier_text',
      role: 'URI、摘要、概览和正文各需什么内容',
      id: 'ref-1',
      lines: [170, 191],
    },
    {
      path: 'openviking/retrieve/context_assembler/pipeline.py',
      symbol: 'prefetch_contents',
      role: '限制预读的候选，再按预算装配',
      id: 'ref-2',
      lines: [180, 201],
    },
    {
      id: 'openviking-preset-profile-filter',
      commitSha: '2c81ac11b7d6e4650993c2f7291a5c407c0c1f78',
      path: 'openviking/retrieve/context_assembler/gather.py',
      symbol: 'preset_directory_uris',
      lines: [238, 292],
      role: '演进（2c81ac11）：按 `preset_directory_uris(ctx)` 与路径分类精确过滤预设内部 `profile.md`，避免误杀同名普通用户资源。',
    },
    {
      id: 'ref-4',
      commitSha: '2c81ac11b7d6e4650993c2f7291a5c407c0c1f78',
      path: 'tests/retrieve/test_context_assembler_pipeline.py',
      symbol: 'test_flat_retrieval_skips_preset_directories',
      lines: [1155, 1185],
      role: '个人资料、项目文档与实体资料的保留结果',
    },
  ],
  sections: [
    {
      heading: '先根据用途决定要读什么',
      body: [
        '`uri` 层只需要地址；`abstract` 使用候选自带的摘要；`overview` 和 `full` 才需要进一步读取内容。遇到目录时，即使要求全文也不会递归把整棵子树塞入提示。',
        '装配器先计算单条上限，再筛选需要内容的候选。摘要过长、需要借正文重新组织时，也可能触发预读。',
      ],
      evidence: ['ref-1', 'ref-2'],
    },
    {
      heading: '三个同名文件为什么去留不同？',
      body: [
        '提交 `2c81a` 的测试同时放入用户记忆根目录下的个人资料、项目文档和实体目录下的 `profile.md`。只按文件名排除，会一起丢掉两份有用资料。',
        '实现先分类 URI，再检查所在层级。断言里仍然可以找到项目文档和实体资料，根目录内建资料则没有重复加入。',
      ],
      evidence: ['openviking-preset-profile-filter', 'ref-4'],
    },
  ],
  verification: {
    input: '一组命中同时包含内建资料、项目文档和实体子目录中的 profile.md。',
    assertion: '项目和实体资料仍保留，根目录下的内建资料不重复加入。',
    result: '已在固定版本 ed367d76、2c81ac11 核对 tier_text、prefetch_contents、preset_directory_uris、test_flat_retrieval_skips_preset_directories。',
    limit: '本次未运行上游测试。预读计划与文件筛选来自不同版本，未测量远程 I/O 和模型消耗。',
  },
  invariants: ['文件名不等于资源角色，分类时需要保留 URI 所属的目录层级。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'ed367d7',
      url: 'https://github.com/volcengine/OpenViking/commit/ed367d762ddb2fed535f58291487a25cf6d68004',
      change: '首次建立字节火山引擎 OpenViking 源码拆解：覆盖四级细节装配、跨轮去重账本、Fail-Closed 密钥封存与保缓存 Gateway 内核。',
    },
    {
      date: '2026.12.09',
      ref: '104af1b (#8907) / #8521',
      url: 'https://github.com/volcengine/OpenViking/commit/104af1ba9ab72870bc58839d2f60210192a7276c',
      change: '【T-10-E1 演进】摘要回复若误调工具先经 `refuse_calls` 保缓存重试一次，二次失败则记 `compaction_failed`（透出 `X-OpenViking-Degraded`）并进入 60s 退避、期间透传完整历史（非硬 token 上限）；会话提交期支持合并重复记忆目录，写入前快照复验若单卡并发变动则经 `_skip_unverified_directory_replacements` 仅跳过该卡保留原件、其余写入继续，并在 `memory_diff.json` 记录 `directory_merges`。',
    },
    {
      date: '2026.12.14',
      ref: '840e997d (#8925)',
      url: 'https://github.com/volcengine/OpenViking/commit/840e997d97dd238f436be9a471ebd894bba47232',
      change: '【T-10-E2 演进】`RecallLedger` 取消消息数时钟，改按召回请求递增 `updated_turn` 并用 `<= dedup_turns` 判冷却（跳过后 N 次、第 N+1 次重新具备资格，覆盖 N=1/5 及已有账本续计）；空召回推进已有账本时钟但不将未返回候选置入冷却，冷会话/读失败不空写覆盖；重新具备资格不等于必定召回。',
    },
    {
      date: '2026.12.14',
      ref: 'f94b4d56 (#9275)',
      url: 'https://github.com/volcengine/OpenViking/commit/f94b4d56a11a29d6df4124f0256882a6b3a5d545',
      change: '【T-10-E3 演进】移除 `ExternalTaskService` 进程内过渡保护与 `QueueManager.get_queued_tasks()`，同目标 Compile 串行责任完全交由 `QueueFS` 的 `serial_key` 承担（不同目标仍可并行，升级前须排空无键旧消息）；明确区分投递串行、Task/Work 状态恢复与外部动作恰好一次。',
    },
    {
      date: '2026.12.16',
      ref: '2c81ac11',
      url: 'https://github.com/volcengine/OpenViking/commit/2c81ac11b7d6e4650993c2f7291a5c407c0c1f78',
      change: '【T-10-E4 演进】`gather.py` 按 `preset_directory_uris(ctx)` 与路径分类精确过滤预设内部 `profile.md`，保留同名普通用户资源（静态核验，未运行 pytest）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 ed367d76',
      url: 'https://github.com/volcengine/OpenViking/commit/ed367d762ddb2fed535f58291487a25cf6d68004',
      change: '正文读取取决于计划层级和摘要长度，不能用文件名统一过滤所有 profile.md。',
    },
  ],
  engineeringChecklist: ['记录一次装配中命中、预读和最终展示的三组 URI。', '在三个目录各放同名文件，按完整 URI 核对结果。'],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-agent-memory', 'google-adk-context-architecture'],
};

export default teardown;
