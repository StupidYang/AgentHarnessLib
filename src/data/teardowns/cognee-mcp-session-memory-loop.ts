import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'cognee-mcp-session-memory-loop',
  repo: 'topoteretes/cognee',
  repoUrl: 'https://github.com/topoteretes/cognee',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '8ddf84a33f9489b58cbe66433386aab62cc52a4e',
  analyzedDate: '2026.12',
  sortOrder: 20261216,
  title: 'Cognee MCP 记忆怎么从这一轮对话变成可检索的长期经验？',
  subtitle: '默认目录、工具检索和反馈归属检查',
  domain: '记忆系统',
  mechanisms: ['工具发现', '评分规则', '记忆更新'],
  scenarios: ['记忆过期或串用'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '会话已经创建，反馈工具却没出现在默认列表里。沿着搜索和间接调用找到它，再核对评分写到了哪一轮问答。',
  keyFindings: [
    '默认模式下，MCP 工具集把每轮必用的会话闭环（`create_session`、`remember_turn`、`add_feedback`、`improve`）暴露为可按协议发现和调用的工具链：`remember_turn` 记录问答并产出 `qa_id`，`add_feedback` 绑定 1–5 整数评分与文字评论，`improve` 读取评论并提炼长期经验。',
    '`add_feedback()`（`server.py` L1470-1520）先做严格参数校验（拒绝空 `qa_id`、布尔值或越界分数），随后必须先查 `cognee_client.get_session(session_id, last_n=0)` 核实会话存在与归属——遇到不存在或无归属的会话直接返回错误、不落任何写入。',
    '`test_the_whole_loop_runs_over_the_protocol_in_default_mode` 与 `test_add_feedback_refuses_unknown_and_foreign_sessions_before_writing` 分别验证了默认协议闭环和未知/异主会话写前拦截；图谱权重排序变化仅在服务端启用 `DEFAULT_FEEDBACK_INFLUENCE > 0` 时生效。',
  ],
  sourceFiles: [
    {
      id: 'mcp-add-feedback',
      path: 'cognee-mcp/src/server.py',
      symbol: 'add_feedback',
      lines: [1470, 1520],
      role: '校验 1–5 严格整数评分并核实会话存在与归属后，将评分与文字评论写入指定 `qa_id` 供 `improve` 提炼。',
    },
    {
      id: 'test-mcp-whole-loop',
      path: 'cognee-mcp/tests/test_session_tools.py',
      symbol: 'test_the_whole_loop_runs_over_the_protocol_in_default_mode',
      lines: [172, 220],
      role: '验证默认模式下通过标准 MCP 协议发现并走通会话创建、轮次记录、反馈与提炼的完整闭环。',
    },
    {
      id: 'test-mcp-refuse-unknown',
      path: 'cognee-mcp/tests/test_session_tools.py',
      symbol: 'test_add_feedback_refuses_unknown_and_foreign_sessions_before_writing',
      lines: [411, 424],
      role: '验证对未知或他人会话调用 `add_feedback` 在写入前即被拒绝，返回 `"Error: no session \'nope\'; nothing was saved."`。',
    },
  ],
  diagramTitle: 'Cognee MCP 会话记忆闭环：轮次记录 → 归属校验与反馈 → 长期经验提炼',
  diagramCaption: '先校验会话归属与严格整数评分再落盘，避免把未知或跨租户会话的噪音写进长期记忆。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="Cognee MCP 会话记忆闭环">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="28" width="170" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="103" y="58" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">1. remember_turn</text>
  <text x="103" y="88" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">记录本轮问答</text>
  <text x="103" y="112" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">返回 qa_id</text>
  <text x="103" y="136" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">绑定所属 session_id</text>

  <path d="M192 94h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="224" y="28" width="286" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="367" y="58" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">2. add_feedback（写前归属校验）</text>
  <text x="367" y="86" font-size="11.5" text-anchor="middle" fill="var(--text)">严格整数 1..5（拒绝 bool）</text>
  <text x="367" y="110" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">先查 get_session 核对归属</text>
  <text x="367" y="134" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">未知 / 他人会话 → 拒写报错</text>

  <path d="M514 94h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="546" y="28" width="256" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="674" y="58" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">3. improve 提炼长期经验</text>
  <text x="674" y="86" font-size="11.5" text-anchor="middle" fill="var(--text)">消费反馈 comment 蒸馏经验</text>
  <text x="674" y="110" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">按会话所属 dataset 运行</text>
  <text x="674" y="134" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">拒绝混用跨主或异属会话</text>

  <rect x="18" y="178" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="201" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">区别于水位原子边界（T-43），本篇聚焦 MCP 协议闭环与写前归属守卫；未实测真实后端收敛质量。</text>
</svg>`,
  sections: [
    {
      heading: '默认列表里找不到反馈工具怎么办？',
      body: [
        '上游测试连接 MCP 后先列工具。`create_session`、`remember_turn` 和 `improve` 都在列表，`add_feedback` 却不在。如果把四步流程直接写成四个同名顶层调用，就会卡在第三步。',
        '先建会话并记下一轮问答，分别保存 `session_id` 和 `qa_id`。用 `search_tools` 检索反馈工具，再通过 `call_tool` 传入 `add_feedback` 和这两个标识，示例评分为 5。最后调用 `improve`，检查它接收的数据集与原会话一致。',
      ],
      evidence: ['mcp-add-feedback', 'test-mcp-whole-loop'],
    },
    {
      heading: '写前归属守卫：未知会话绝不被当作有归属的对象写入',
      body: [
        '`add_feedback()` 的关键工程细节在于写前双重防线：首先拒绝空 `qa_id`、布尔值（Python 中 `isinstance(True, int)` 为真，因此显式排除 `isinstance(score, bool)`）和越界分值；其次在真正写入反馈之前先查 `get_session(session_id, last_n=0)` 核实该会话存在且归属当前调用方。',
        '`test_add_feedback_refuses_unknown_and_foreign_sessions_before_writing` 确认，对不存在的 `nope` 会话或他人会话调用 `add_feedback` 会直接返回错误且不写入任何记录。同理，`improve` 也会检查会话集合的归属与 dataset 绑定，拒绝混入跨属会话。',
      ],
      evidence: ['mcp-add-feedback', 'test-mcp-refuse-unknown'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content: '本轮未在本地安装 `cognee-mcp` 依赖运行 pytest，也未接入真实图/向量后端评测提炼耗时与收敛质量；结论基于固定提交 `8ddf84a3` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `8ddf84a3` 的 `cognee-mcp/src/server.py` 与 `test_session_tools.py`：包含默认协议闭环及未知/他人会话写前拒绝用例。',
    assertion:
      '默认模式可经 MCP 发现并执行轮次记录、反馈与提炼；`add_feedback` 拒绝布尔/越界分值以及未知或他人会话，不产生写入。',
    result:
      '本轮未在本地安装 `cognee-mcp` 依赖运行 pytest；结论基于固定提交 `8ddf84a33f9489b58cbe66433386aab62cc52a4e` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未实测真实 LLM/图数据库下 `improve` 的耗时、去重收敛率与检索召回质量。',
    command:
      '在 cognee-mcp 目录安装测试依赖后运行：pytest -q tests/test_session_tools.py -k "whole_loop or refuses_unknown"',
  },
  invariants: [
    '反馈写入必须经过严格整数范围（1..5，排除 `bool`）与写前会话存在/归属核验，未知或他人会话一律拒写。',
    '反馈分数影响图谱检索权重需服务端显式开启 `DEFAULT_FEEDBACK_INFLUENCE > 0`，默认仅作为 `improve` 提炼输入。',
  ],
  codeExcerpts: [
    {
      title: '反馈写入前的类型与归属双校验',
      lang: 'python',
      code: `if isinstance(score, bool) or not isinstance(score, int) or not 1 <= score <= 5:
    return [TextContent(type="text", text="Error: 'score' must be 1..5.")]
session = await cognee_client.get_session(session_id, last_n=0)
if session is None:
    return [TextContent(type="text", text=f"Error: no session '{session_id}'; nothing was saved.")]`,
      caption: '本站伪代码，提炼 `add_feedback()` 在落盘前拦截非法分值与未知/无归属会话的守卫逻辑。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.16',
      ref: '8ddf84a',
      url: 'https://github.com/topoteretes/cognee/commit/8ddf84a33f9489b58cbe66433386aab62cc52a4e',
      change: '梳理 Cognee MCP 的 `remember_turn` → `add_feedback` → `improve` 会话记忆闭环与写前归属校验边界。',
    },
    {
      date: '2026.12.24',
      ref: '审校 8ddf84a3',
      url: 'https://github.com/topoteretes/cognee/commit/8ddf84a33f9489b58cbe66433386aab62cc52a4e',
      change: '默认工具列表没有 add_feedback，补齐搜索与间接调用步骤。',
    },
  ],
  engineeringChecklist: [
    '在 Python 中校验整数评分时显式排除 `bool`，防止 `True`/`False` 被当成 1/0 混入评分系统。',
    '给 MCP 记忆写入工具加上写前会话存在性与归属校验，不要让模型传错一个 `session_id` 就凭空新建孤儿记忆。',
    '把“记录对话（remember）”“采集反馈（feedback）”和“蒸馏经验（improve）”拆开，便于按需触发和独立排错。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'tools-and-mcp'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
