import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opensandbox-legacy-sse-crlf-framing',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'b856918bda911d90009e7defa199d6cdd8d0cda9',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenSandbox：旧 Python SSE 流的 CRLF 跨块时，记录边界怎么保住？',
  subtitle: '拆解 `sse.py` 与 `test_sse.py`（b856918）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '旧 Python SSE 流的 CRLF 跨块时，记录边界怎么保住？ 本轮复核默认分支改动。建议验收：同一事件分别使用普通换行和 CRLF 并拆成多块，核解码条数与内容。',
  keyFindings: [
    '核心实现位于 `sdks/sandbox/python/src/opensandbox/adapters/sse.py`（`b856918` L15-53，符号 `_LegacyJsonSseNormalizer`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `sdks/sandbox/python/tests/test_sse.py`（`b856918` L100-129，符号 `test_iter_sse_events_keeps_legacy_frame_boundaries`），覆盖最小验收条件与关键反例。',
    '适用边界：不做网络联测。',
  ],
  sourceFiles: [
    {
      id: 't-257-ev-1',
      path: 'sdks/sandbox/python/src/opensandbox/adapters/sse.py',
      symbol: '_LegacyJsonSseNormalizer',
      lines: [15, 53],
      role: '实现 b856918（`b856918`）：围绕 `_LegacyJsonSseNormalizer` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-257-ev-2',
      path: 'sdks/sandbox/python/tests/test_sse.py',
      symbol: 'test_iter_sse_events_keeps_legacy_frame_boundaries',
      lines: [100, 129],
      role: '测试 b856918（`b856918`）：围绕 `test_iter_sse_events_keeps_legacy_frame_boundaries` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '旧 Python SSE 流的 CRLF 跨块时，记录边界怎么保住？',
      body: [
        '本轮复核默认分支改动。建议验收：同一事件分别使用普通换行和 CRLF 并拆成多块，核解码条数与内容。',
        '从固定提交（`b856918`）源码可以看到，实现侧在 `sdks/sandbox/python/src/opensandbox/adapters/sse.py`（`_LegacyJsonSseNormalizer`）明确收口了这一边界，并由 `sdks/sandbox/python/tests/test_sse.py` 中的 `test_iter_sse_events_keeps_legacy_frame_boundaries` 提供确定性对照测试。在工程落地时务必注意其适用范围：不做网络联测。',
      ],
      evidence: ['t-257-ev-1', 't-257-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `b856918` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不做网络联测。',
      },
    },
  ],
  verification: {
    input: '固定提交 `b856918` 的 `sse.py` 与 `test_sse.py`：本轮复核默认分支改动。建议验收：同一事件分别使用普通换行和 CRLF 并拆成多块，核解码条数与内容。',
    assertion: '实现路径（`_LegacyJsonSseNormalizer`）与对照用例（`test_iter_sse_events_keeps_legacy_frame_boundaries`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `b856918` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不做网络联测。',
  },
  invariants: [
    '围绕 `_LegacyJsonSseNormalizer` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不做网络联测。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-257 (b856918)',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/b856918bda911d90009e7defa199d6cdd8d0cda9',
      change: '【T-257 首次建立】拆解 OpenSandbox「旧 Python SSE 流的 CRLF 跨块时，记录边界怎么保住？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
