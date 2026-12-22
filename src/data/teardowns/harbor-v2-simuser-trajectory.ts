import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'harbor-v2-simuser-trajectory',
  repo: 'harbor-framework/harbor',
  repoUrl: 'https://github.com/harbor-framework/harbor',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '3e5af0ba5fa57b180c8b1b088aac24e4f3501958',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'Harbor：只有 ATIF v2 时，为什么任务有轨迹但交互页没用户步骤？',
  subtitle: '拆解 `server.py` 与 `test_interaction.py`（3e5af0b）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '只有 ATIF v2 时，为什么任务有轨迹但交互页没用户步骤？ 本轮合入的行为变化。构造无 v1 的模拟用户任务，核对交互步骤和运行事件不混显示；另测非 JSON 对象与 v1/v2 同在，不把 UI 补齐当轨迹重放。',
  keyFindings: [
    '核心实现位于 `src/harbor/viewer/server.py`（`3e5af0b` L92-127，符号 `SummarizeRequest`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/unit/viewer/test_interaction.py`（`3e5af0b` L1-38，符号 `_make_trial`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-106-ev-1',
      path: 'src/harbor/viewer/server.py',
      symbol: 'SummarizeRequest',
      lines: [92, 127],
      role: '实现 3e5af0b（`3e5af0b`）：围绕 `SummarizeRequest` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-106-ev-2',
      path: 'tests/unit/viewer/test_interaction.py',
      symbol: '_make_trial',
      lines: [1, 38],
      role: '测试（`3e5af0b`）：围绕 `_make_trial` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '只有 ATIF v2 时，为什么任务有轨迹但交互页没用户步骤？',
      body: [
        '本轮合入的行为变化。构造无 v1 的模拟用户任务，核对交互步骤和运行事件不混显示；另测非 JSON 对象与 v1/v2 同在，不把 UI 补齐当轨迹重放。',
        '从固定提交（`3e5af0b`）源码可以看到，实现侧在 `src/harbor/viewer/server.py`（`SummarizeRequest`）明确收口了这一边界，并由 `tests/unit/viewer/test_interaction.py` 中的 `_make_trial` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-106-ev-1', 't-106-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `3e5af0b` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `3e5af0b` 的 `server.py` 与 `test_interaction.py`：本轮合入的行为变化。构造无 v1 的模拟用户任务，核对交互步骤和运行事件不混显示；另测非 JSON 对象与 v1/v2 同在，不把 UI 补齐当轨迹重放。',
    assertion: '实现路径（`SummarizeRequest`）与对照用例（`_make_trial`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `3e5af0b` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `SummarizeRequest` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-106 (3e5af0b)',
      url: 'https://github.com/harbor-framework/harbor/commit/3e5af0ba5fa57b180c8b1b088aac24e4f3501958',
      change: '【T-106 首次建立】拆解 Harbor「只有 ATIF v2 时，为什么任务有轨迹但交互页没用户步骤？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-demystifying-evals'],
};

export default teardown;
