import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hermes-refused-turn-boundary',
  repo: 'NousResearch/hermes-agent',
  repoUrl: 'https://github.com/NousResearch/hermes-agent',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '673fd322b87f23c84d3aa8dd7a1d189980cc4695',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'Hermes 本回合拒绝时为什么不能把上一轮回答存成自己的？',
  subtitle: '拆解 `turn_identity_projection.py` 与 `test_export_current_turn_boundary.py`：严格绑定当前用户行边界，拒绝或超时空包绝不借用前轮回答。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '前一轮有正常助手回复，而当前用户输入遭遇拒绝或预检超时未产出回答时，若导出或持久层只取“历史里最后一条 assistant 消息”，就会把上一轮的回答错配成这一轮的结果；Hermes 要求严格按当前回合的原始用户行边界导出，恢复后当前锚点仍保持为未回答用户。',
  keyFindings: [
    '`agent/turn_identity_projection.py`（`673fd322` L21-85）在压缩与候选投影（`compress_keeping_turn`、`record_selection`、`publish_selected_candidate`）中保持当前回合的用户身份边界，不让压缩或投影把上一轮回复混入当前未完成回合。',
    '`tests/agent/test_export_current_turn_boundary.py` 通过四组用例守住边界：`test_boundary_is_exported_only_for_the_verbatim_current_row`、`test_refusal_does_not_store_the_previous_assistant_as_this_turn`、`test_preflight_timeout_envelope_exports_nothing` 与 `test_run_conversation_exports_the_pair_on_a_success_envelope`。',
    '上述测试核验的是导出边界、持久记录与恢复锚点语义，不测试具体外部模型触发安全拒绝的策略条件。',
  ],
  sourceFiles: [
    {
      id: 'hermes-turn-identity',
      path: 'agent/turn_identity_projection.py',
      symbol: 'compress_keeping_turn',
      lines: [21, 85],
      role: '在压缩与候选回合发布时保留当前回合的用户边界，防止跨回合错配历史回复。',
    },
    {
      id: 'test-hermes-turn-boundary',
      path: 'tests/agent/test_export_current_turn_boundary.py',
      symbol: 'test_refusal_does_not_store_the_previous_assistant_as_this_turn',
      lines: [42, 125],
      role: '对照拒绝回合不借用前轮回复、预检超时不导出、以及成功信封才导出完整问答对。',
    },
  ],
  sections: [
    {
      heading: '未完成回合的导出与恢复锚点必须停在当前用户输入',
      body: [
        '在多轮对话持久化与导出链路里，一个极隐蔽的 Bug 是用“查找列表最后一条 `role == assistant`”来提取本轮回复。一旦当前回合被拒绝或预检超时没有任何新助手消息，这种写法就会把上一轮的回答存成当前回合的输出，导致审计记录错乱且恢复时误以为当前问题已获答复。',
        'Hermes 通过当前回合精确行边界校验（`test_boundary_is_exported_only_for_the_verbatim_current_row`）确保：只有在成功信封产出本轮回复时才导出问答对；拒绝或预检超时场景下不借用上一轮回答，恢复后当前锚点仍停留在未回答的用户消息上（`673fd322` 静态核验；不测真实模型拒绝触发）。',
      ],
      evidence: ['hermes-turn-identity', 'test-hermes-turn-boundary'],
    },
  ],
  verification: {
    input: '固定提交 `673fd322` 的 `turn_identity_projection.py` 与 `test_export_current_turn_boundary.py`：前轮有回复、当前回合遭遇拒绝或预检超时，对照成功信封。',
    assertion: '拒绝与预检超时均不把前轮 assistant 存为本轮输出，恢复后当前锚点仍为未回答用户；仅成功信封导出成对记录。',
    result: '本轮未在本地安装 Hermes 测试依赖运行 pytest；结论基于固定提交 `673fd322` 源码与 4 组单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且不测试真实外部模型的安全拒绝触发规则。',
    command: '在 hermes-agent 仓库根目录安装依赖后运行：pytest -q tests/agent/test_export_current_turn_boundary.py',
  },
  invariants: [
    '当前回合未产出新回复（拒绝或预检超时）时，导出与持久化严禁回退引用上一轮 assistant 消息。',
    '恢复会话时当前回合锚点必须准确停留在未回答的用户行上。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: '673fd32',
      url: 'https://github.com/NousResearch/hermes-agent/commit/673fd322b87f23c84d3aa8dd7a1d189980cc4695',
      change: '【T-137 首次建立】拆解 Hermes 拒绝与预检超时回合的导出边界及恢复锚点保护（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '导出或持久化本轮回复时，只扫描当前回合 `turn_id` / 当前用户行索引之后的事件，禁止全局取最后一条 assistant 消息。',
    '为“前轮成功 + 本轮拒绝/超时”补齐回归测试，核对导出结果与恢复锚点。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'context-engineering'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
