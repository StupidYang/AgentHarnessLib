import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-subtask-projection-identity',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'TypeScript',
  subsystem: 'subagent',
  commitSha: 'c3a301ce10d2072cc69d435a743187a0fccbcefc',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'DeerFlow：同一运行复用调用 ID，为什么两张子任务卡不能合在一起？',
  subtitle: '拆解 `subtask-render.ts` 与 `subtask-card.spec.ts`（c3a301c）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '同一运行复用调用 ID，为什么两张子任务卡不能合在一起？ 本轮默认分支改动。建议验收：先输入一成一败、各不同用量，再注入迟到历史；核对结果、分步和 Token 仍在各自卡片；只测前端投影，不写成服务端计费修复。',
  keyFindings: [
    '核心实现位于 `frontend/src/core/tasks/subtask-render.ts`（`c3a301c` L1-48，符号 `getSubtaskKey`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `frontend/tests/e2e/subtask-card.spec.ts`（`c3a301c` L218-329，符号 `shows failed after a stopped task thread is reloaded`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-140-ev-1',
      path: 'frontend/src/core/tasks/subtask-render.ts',
      symbol: 'getSubtaskKey',
      lines: [1, 48],
      role: '实现（`c3a301c`）：围绕 `getSubtaskKey` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-140-ev-2',
      path: 'frontend/tests/e2e/subtask-card.spec.ts',
      symbol: 'shows failed after a stopped task thread is reloaded',
      lines: [218, 329],
      role: '测试（`c3a301c`）：围绕 `shows failed after a stopped task thread is reloaded` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-140-e1-ev-1',
      commitSha: '7039093b835a7489d0092b6c57161280cc3255df',
      path: 'frontend/src/core/tasks/subtask-render.ts',
      symbol: 'RenderedSubtasks',
      lines: [32, 65],
      role: '演进（T-140-E1）：实现 7039093（`7039093`）：围绕 `RenderedSubtasks` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-140-e1-ev-2',
      commitSha: '7039093b835a7489d0092b6c57161280cc3255df',
      path: 'frontend/tests/e2e/subtask-backfill.spec.ts',
      symbol: 'keeps sibling tool output and a delayed result above Steer',
      lines: [337, 427],
      role: '演进（T-140-E1）：测试 7039093（`7039093`）：围绕 `keeps sibling tool output and a delayed result above Steer` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-140-e2-ev-1',
      commitSha: '54a89fd1e94e75b34f670a49325ebe7d30e19dd0',
      path: 'backend/packages/harness/deerflow/subagents/step_events.py',
      symbol: 'subagent_run_event',
      lines: [196, 231],
      role: '演进（T-140-E2）：实现 54a89fd（`54a89fd`）：围绕 `subagent_run_event` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-140-e2-ev-2',
      commitSha: '54a89fd1e94e75b34f670a49325ebe7d30e19dd0',
      path: 'backend/tests/test_run_events_endpoint.py',
      symbol: 'test_run_event_pages_do_not_mix_dispatches_that_share_call_zero',
      lines: [70, 107],
      role: '演进（T-140-E2）：测试 54a89fd（`54a89fd`）：围绕 `test_run_event_pages_do_not_mix_dispatches_that_share_call_zero` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '同一运行复用调用 ID，为什么两张子任务卡不能合在一起？',
      body: [
        '本轮默认分支改动。建议验收：先输入一成一败、各不同用量，再注入迟到历史；核对结果、分步和 Token 仍在各自卡片；只测前端投影，不写成服务端计费修复。',
        '从固定提交（`c3a301c`）源码可以看到，实现侧在 `frontend/src/core/tasks/subtask-render.ts`（`getSubtaskKey`）明确收口了这一边界，并由 `frontend/tests/e2e/subtask-card.spec.ts` 中的 `shows failed after a stopped task thread is reloaded` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-140-ev-1', 't-140-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `c3a301c` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
    {
      heading: '演进（T-140-E1）：Steer 后迟到结果还认得原来的子任务卡吗？',
      body: [
        '本轮复核默认分支改动。建议验收：暂停时插入指令，再加载旧历史并送迟到结果，检查兄弟工具输出和任务状态保持各自归属。',
        '固定提交 `7039093` 在 `frontend/src/core/tasks/subtask-render.ts`（`RenderedSubtasks`）中落地该演进，并由 `frontend/tests/e2e/subtask-backfill.spec.ts`（`keeps sibling tool output and a delayed result above Steer`）提供对照测试。边界说明：只讨论投影，不代表工具重新执行。（静态核验，未运行本地测试）。',
      ],
      evidence: ['t-140-e1-ev-1', 't-140-e1-ev-2'],
    },
    {
      heading: '演进（T-140-E2）：两次派发共用 call_0，为什么历史要按派发隔离？',
      body: [
        '本轮复核默认分支改动。建议验收：输入同 run 的两次派发及复用调用 ID，检查分页和消息关联只含目标派发。',
        '固定提交 `54a89fd` 在 `backend/packages/harness/deerflow/subagents/step_events.py`（`subagent_run_event`）中落地该演进，并由 `backend/tests/test_run_events_endpoint.py`（`test_run_event_pages_do_not_mix_dispatches_that_share_call_zero`）提供对照测试。边界说明：不等于修复所有客户端渲染。（静态核验，未运行本地测试）。',
      ],
      evidence: ['t-140-e2-ev-1', 't-140-e2-ev-2'],
    },
  ],
  verification: {
    input: '固定提交 `c3a301c` 的 `subtask-render.ts` 与 `subtask-card.spec.ts`：本轮默认分支改动。建议验收：先输入一成一败、各不同用量，再注入迟到历史；核对结果、分步和 Token 仍在各自卡片；只测前端投影，不写成服务端计费修复。',
    assertion: '实现路径（`getSubtaskKey`）与对照用例（`shows failed after a stopped task thread is reloaded`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `c3a301c` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `getSubtaskKey` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-140 (c3a301c)',
      url: 'https://github.com/bytedance/deer-flow/commit/c3a301ce10d2072cc69d435a743187a0fccbcefc',
      change: '【T-140 首次建立】拆解 DeerFlow「同一运行复用调用 ID，为什么两张子任务卡不能合在一起？」的固定提交实现与对照测试边界（静态核验）。',
    },
    {
      date: '2026.12.21',
      ref: 'T-140-E1 (7039093)',
      url: 'https://github.com/bytedance/deer-flow/commit/7039093b835a7489d0092b6c57161280cc3255df',
      change: '【T-140-E1 演进】Steer 后迟到结果还认得原来的子任务卡吗？ 本轮复核默认分支改动。建议验收：暂停时插入指令，再加载旧历史并送迟到结果，检查兄弟工具输出和任务状态保持各自归属。（静态核验）。',
    },
    {
      date: '2026.12.22',
      ref: 'T-140-E2 (54a89fd)',
      url: 'https://github.com/bytedance/deer-flow/commit/54a89fd1e94e75b34f670a49325ebe7d30e19dd0',
      change: '【T-140-E2 演进】两次派发共用 call_0，为什么历史要按派发隔离？ 本轮复核默认分支改动。建议验收：输入同 run 的两次派发及复用调用 ID，检查分页和消息关联只含目标派发。（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
