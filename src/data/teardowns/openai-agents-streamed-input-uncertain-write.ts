import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-streamed-input-uncertain-write',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'b939078e317553e9a316ce3c1151a53efb17eadb',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenAI Agents SDK 流式输入写入没有确定回执，还能直接恢复吗？',
  subtitle: '拆解 `run_loop.py`（`b939078e`）与恢复路径测试：初始流式输入写入失败或中途取消导致结果未明时，拒绝直接恢复，不把未明状态假判为成功或失败。',
  difficulty: '专家',
  readMinutes: 6,
  oneLiner:
    '流式运行启动时，如果把初始用户输入追加进会话存储的写操作中途失败或被取消、没有拿到确定回执，后续恢复（resume）跳过初始输入就会丢消息，重插又可能写重。OpenAI Agents SDK 在 `run_loop.py` 中对结果未明的初始写入直接阻断恢复，严禁盲猜远端写入结果。',
  keyFindings: [
    '`src/agents/run_internal/run_loop.py`（`b939078e` L991-1015）在保存流式初始输入处明确注释：“Resume skips the initial input. Until the append returns, we cannot tell”，在写入未返回确定回执前绝不将其标为可安全恢复。',
    '`tests/test_run_impl_resume_paths.py`（L955-1035）通过三组用例验证边界：`test_failed_initial_streamed_session_append_blocks_resume`（初始追加失败阻断恢复）、`test_cancel_during_initial_streamed_session_append_blocks_resume`（追加中途取消阻断恢复）与 `test_initial_input_checkpoint_at_tool_approval`（对照已确认写入与未明结果）。',
    '边界在于：拒绝恢复只是本地 Fail-Closed 保护，不能据此推断远端存储最终到底有没有落盘。',
  ],
  sourceFiles: [
    {
      id: 'oa-streamed-input-uncertain',
      path: 'src/agents/run_internal/run_loop.py',
      symbol: '_original_input_for_persistence',
      lines: [991, 1015],
      role: '流式运行持久化初始输入前后的状态守卫：在追加未返回确定结果时阻断后续恢复，避免跳过或双写初始输入。',
    },
    {
      id: 'test-oa-streamed-input-uncertain',
      path: 'tests/test_run_impl_resume_paths.py',
      symbol: 'test_cancel_during_initial_streamed_session_append_blocks_resume',
      lines: [955, 1035],
      role: '对照初始流式输入追加失败、追加中途取消阻断恢复，以及工具审批检查点下已确认 vs 未明结果。',
    },
  ],
  sections: [
    {
      heading: '三态而非二态：把“写入结果未明”单独拦在恢复门外',
      body: [
        '因为 `resume` 默认假设初始用户输入已经落盘而直接跳过它，流式启动阶段“往会话里追加初始输入”这个动作一旦抛异常或遭遇 `CancelledError`，系统就陷入了经典的“不确定写（uncertain write）”：远端可能已经写进去了，也可能没写进去。',
        'OpenAI Agents SDK 在 `run_loop.py`（L991-1015）中不做乐观猜测：凡是初始流式输入写入没有拿到确定回执（失败或中途取消），一律把该次运行标为不可恢复（`test_run_impl_resume_paths.py` L955-1035 静态核验），既不假判成功导致恢复丢输入，也不假判失败导致盲目重写；同时也不推断远端最终写入状态。',
      ],
      evidence: ['oa-streamed-input-uncertain', 'test-oa-streamed-input-uncertain'],
    },
  ],
  verification: {
    input: '固定提交 `b939078e` 的 `run_loop.py` 与 `test_run_impl_resume_paths.py`：分别模拟初始流式输入已确认写入、写入失败与写入中途取消。',
    assertion: '仅已确认写入允许恢复；写入失败与中途取消（结果未明）均拒绝恢复，不把未明写入假判为成功或失败。',
    result: '本轮未在本地安装 `openai-agents` 依赖运行 pytest；结论基于固定提交 `b939078e` 源码与 3 组恢复单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且拒绝恢复不推断远端存储的最终实际写入结果。',
    command: '在 openai-agents-python 仓库根目录安装依赖后运行：uv run pytest -q tests/test_run_impl_resume_paths.py -k "initial_streamed_session_append or initial_input_checkpoint"',
  },
  invariants: [
    '因为恢复路径会跳过初始输入，流式初始输入持久化未拿到确定回执时必须 Fail-Closed 阻断恢复。',
    '不确定写必须作为独立状态处理，既不能假定已成功也不能假定未落盘。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'b939078',
      url: 'https://github.com/openai/openai-agents-python/commit/b939078e317553e9a316ce3c1151a53efb17eadb',
      change: '【T-218 首次建立】拆解 OpenAI Agents SDK 流式初始输入不确定写入时的恢复阻断机制（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '对“恢复时会跳过的前置写入”，用三态（已确认 / 明确未写 / 结果未明）建模，遇到结果未明直接拒绝自动恢复。',
    '为写入中途发生 `CancelledError` 编写专门的恢复阻断测试。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'memory-and-long-running'],
  relatedArticleIds: ['openai-codex-platform'],
};

export default teardown;
