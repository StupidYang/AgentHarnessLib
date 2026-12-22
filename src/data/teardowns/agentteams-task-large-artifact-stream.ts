import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentteams-task-large-artifact-stream',
  repo: 'agentscope-ai/AgentTeams',
  repoUrl: 'https://github.com/agentscope-ai/AgentTeams',
  language: 'Go',
  subsystem: 'runtime-protocol',
  commitSha: 'a700abae33553b5044b1a19a276f7c3b8c1a9cbf',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'AgentTeams：大附件如何在任务发布时按限制读取，而不是全读入内存？',
  subtitle: '拆解 `task_file_publish_cmd.go` 与 `task_file_publish_cmd_test.go`（a700aba）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '大附件如何在任务发布时按限制读取，而不是全读入内存？ 本轮复核默认分支改动。建议验收：用接近上限与超限文件，核上传元数据和拒绝分支；与存储分段读取区分。',
  keyFindings: [
    '核心实现位于 `agentteams-controller/cmd/agt/task_file_publish_cmd.go`（`a700aba` L1-44，符号 `taskFilePutCmd`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `agentteams-controller/cmd/agt/task_file_publish_cmd_test.go`（`a700aba` L72-99，符号 `TestTaskFileLimitRefreshAndCompatibility`），覆盖最小验收条件与关键反例。',
    '适用边界：不报线上吞吐。',
  ],
  sourceFiles: [
    {
      id: 't-231-ev-1',
      path: 'agentteams-controller/cmd/agt/task_file_publish_cmd.go',
      symbol: 'taskFilePutCmd',
      lines: [1, 44],
      role: '实现 a700aba（`a700aba`）：围绕 `taskFilePutCmd` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-231-ev-2',
      path: 'agentteams-controller/cmd/agt/task_file_publish_cmd_test.go',
      symbol: 'TestTaskFileLimitRefreshAndCompatibility',
      lines: [72, 99],
      role: '测试 a700aba（`a700aba`）：围绕 `TestTaskFileLimitRefreshAndCompatibility` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '大附件如何在任务发布时按限制读取，而不是全读入内存？',
      body: [
        '本轮复核默认分支改动。建议验收：用接近上限与超限文件，核上传元数据和拒绝分支；与存储分段读取区分。',
        '从固定提交（`a700aba`）源码可以看到，实现侧在 `agentteams-controller/cmd/agt/task_file_publish_cmd.go`（`taskFilePutCmd`）明确收口了这一边界，并由 `agentteams-controller/cmd/agt/task_file_publish_cmd_test.go` 中的 `TestTaskFileLimitRefreshAndCompatibility` 提供确定性对照测试。在工程落地时务必注意其适用范围：不报线上吞吐。',
      ],
      evidence: ['t-231-ev-1', 't-231-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `a700aba` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不报线上吞吐。',
      },
    },
  ],
  verification: {
    input: '固定提交 `a700aba` 的 `task_file_publish_cmd.go` 与 `task_file_publish_cmd_test.go`：本轮复核默认分支改动。建议验收：用接近上限与超限文件，核上传元数据和拒绝分支；与存储分段读取区分。',
    assertion: '实现路径（`taskFilePutCmd`）与对照用例（`TestTaskFileLimitRefreshAndCompatibility`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `a700aba` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不报线上吞吐。',
  },
  invariants: [
    '围绕 `taskFilePutCmd` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不报线上吞吐。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-231 (a700aba)',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/a700abae33553b5044b1a19a276f7c3b8c1a9cbf',
      change: '【T-231 首次建立】拆解 AgentTeams「大附件如何在任务发布时按限制读取，而不是全读入内存？」的固定提交实现与对照测试边界（静态核验）。',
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
