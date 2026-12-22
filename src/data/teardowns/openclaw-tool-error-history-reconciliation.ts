import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-tool-error-history-reconciliation',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: 'ef92007796e65d5721d96971f867ff309f2b6ceb',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'OpenClaw：发下一条消息时，上个工具失败为什么不该立即消失？',
  subtitle: '拆解 `tool-stream-state.ts` 与 `chat-send.test.ts`（ef92007）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '发下一条消息时，上个工具失败为什么不该立即消失？ 本轮复核默认分支改动。建议验收：完成错误后发送下一条，等归档历史带匹配 run 和 call ID 才移除临时项；重放旧进度不覆盖错误。',
  keyFindings: [
    '核心实现位于 `ui/src/pages/chat/tool-stream-state.ts`（`ef92007` L154-180，符号 `resetToolStream`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `ui/src/pages/chat/chat-send.test.ts`（`ef92007` L1923-2029，符号 `adopts a steer-mode ACK when no run is active`），覆盖最小验收条件与关键反例。',
    '适用边界：不测服务端重试。',
  ],
  sourceFiles: [
    {
      id: 't-166-ev-1',
      path: 'ui/src/pages/chat/tool-stream-state.ts',
      symbol: 'resetToolStream',
      lines: [154, 180],
      role: '实现 ef92007（`ef92007`）：围绕 `resetToolStream` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-166-ev-2',
      path: 'ui/src/pages/chat/chat-send.test.ts',
      symbol: 'adopts a steer-mode ACK when no run is active',
      lines: [1923, 2029],
      role: '测试 ef92007（`ef92007`）：围绕 `adopts a steer-mode ACK when no run is active` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '发下一条消息时，上个工具失败为什么不该立即消失？',
      body: [
        '本轮复核默认分支改动。建议验收：完成错误后发送下一条，等归档历史带匹配 run 和 call ID 才移除临时项；重放旧进度不覆盖错误。',
        '从固定提交（`ef92007`）源码可以看到，实现侧在 `ui/src/pages/chat/tool-stream-state.ts`（`resetToolStream`）明确收口了这一边界，并由 `ui/src/pages/chat/chat-send.test.ts` 中的 `adopts a steer-mode ACK when no run is active` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测服务端重试。',
      ],
      evidence: ['t-166-ev-1', 't-166-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `ef92007` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测服务端重试。',
      },
    },
  ],
  verification: {
    input: '固定提交 `ef92007` 的 `tool-stream-state.ts` 与 `chat-send.test.ts`：本轮复核默认分支改动。建议验收：完成错误后发送下一条，等归档历史带匹配 run 和 call ID 才移除临时项；重放旧进度不覆盖错误。',
    assertion: '实现路径（`resetToolStream`）与对照用例（`adopts a steer-mode ACK when no run is active`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `ef92007` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测服务端重试。',
  },
  invariants: [
    '围绕 `resetToolStream` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测服务端重试。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-166 (ef92007)',
      url: 'https://github.com/openclaw/openclaw/commit/ef92007796e65d5721d96971f867ff309f2b6ceb',
      change: '【T-166 首次建立】拆解 OpenClaw「发下一条消息时，上个工具失败为什么不该立即消失？」的固定提交实现与对照测试边界（静态核验）。',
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
