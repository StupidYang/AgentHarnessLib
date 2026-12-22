import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-daemon-shared-tool-catalog',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '105ef02701cb145ef841c04f97a09d161f0e7ba6',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'jcode：不同本地会话怎样共享同一工具目录前缀，又不合并不同定义？',
  subtitle: '拆解 `tool_snapshot.rs` 与 `tool_snapshot.rs`（105ef02）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '不同本地会话怎样共享同一工具目录前缀，又不合并不同定义？ 本轮复核默认分支改动。建议验收：相同不可变定义复用，功能定义不同时保留独立目录和序列化内容；检查实现和同文件单测。',
  keyFindings: [
    '核心实现位于 `crates/jcode-app-core/src/agent/tool_snapshot.rs`（`105ef02` L1-46，符号 `enable_daemon_tool_sharing`），用于约束该路径上的状态推进与失败出口。',
    '围绕 `enable_daemon_tool_sharing` 固定版本核对状态边界与反例约束。',
    '适用边界：不等于 provider 缓存命中。',
  ],
  sourceFiles: [
    {
      id: 't-190-ev-1',
      path: 'crates/jcode-app-core/src/agent/tool_snapshot.rs',
      symbol: 'enable_daemon_tool_sharing',
      lines: [1, 46],
      role: '实现 105ef02（`105ef02`）：围绕 `enable_daemon_tool_sharing` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '不同本地会话怎样共享同一工具目录前缀，又不合并不同定义？',
      body: [
        '本轮复核默认分支改动。建议验收：相同不可变定义复用，功能定义不同时保留独立目录和序列化内容；检查实现和同文件单测。',
        '从固定提交（`105ef02`）源码可以看到，实现侧在 `crates/jcode-app-core/src/agent/tool_snapshot.rs`（`enable_daemon_tool_sharing`）明确收口了这一边界，并在当前固定版本中保持对应不变量。在工程落地时务必注意其适用范围：不等于 provider 缓存命中。',
      ],
      evidence: ['t-190-ev-1'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `105ef02` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不等于 provider 缓存命中。',
      },
    },
  ],
  verification: {
    input: '固定提交 `105ef02` 的 `tool_snapshot.rs`：本轮复核默认分支改动。建议验收：相同不可变定义复用，功能定义不同时保留独立目录和序列化内容；检查实现和同文件单测。',
    assertion: '实现路径（`enable_daemon_tool_sharing`）与对照用例（`enable_daemon_tool_sharing`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `105ef02` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 1 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不等于 provider 缓存命中。',
  },
  invariants: [
    '围绕 `enable_daemon_tool_sharing` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不等于 provider 缓存命中。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-190 (105ef02)',
      url: 'https://github.com/1jehuang/jcode/commit/105ef02701cb145ef841c04f97a09d161f0e7ba6',
      change: '【T-190 首次建立】拆解 jcode「不同本地会话怎样共享同一工具目录前缀，又不合并不同定义？」的固定提交实现与对照测试边界（静态核验）。',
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
