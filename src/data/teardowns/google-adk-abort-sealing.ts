import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-abort-sealing',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '41368ebb9f7633e159c111998da839af4a1d4a29',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'Google ADK 为什么要先刷新会话，再补齐中止事件？',
  subtitle: '在缓冲写入和中止事件生成之间检查会话版本',
  domain: '会话与持久化',
  mechanisms: ['调用配对', '并发控制', '取消传播'],
  scenarios: ['用户中途打断', '历史重复或丢失'],
  difficulty: '专家',
  readMinutes: 2,
  oneLiner: '工具结果刚进入缓冲区，用户就按下停止。如果直接从旧历史查找悬空调用，运行器可能为已经完成的工具再补一条中断结果。',
  keyFindings: ['只有提供会话级刷新能力的服务才会在中止前进入刷新路径。', '中止清理遇到更新的会话版本时，应避免覆盖后来的回合。'],
  sourceFiles: [
    {
      path: 'src/google/adk/utils/_runner_utils.py',
      symbol: 'flush_session_for_abort_seal',
      role: '按会话 ID 与方法覆写条件刷新',
      id: 'ref-1',
      lines: [188, 239],
    },
    {
      path: 'src/google/adk/utils/_runner_utils.py',
      symbol: '_seal_aborted_invocation',
      role: '先刷新再合成事件，遇到更新的回合时跳过',
      id: 'ref-2',
      lines: [242, 291],
    },
    {
      path: 'src/google/adk/runners.py',
      symbol: 'build_abort_events',
      role: '对照运行器中的已处理标记和取消恢复',
      id: 'ref-3',
      lines: [929, 948],
    },
  ],
  sections: [
    {
      heading: '先确定能刷新哪一段历史',
      body: [
        '实现先检查是否有会话和非空 ID，再看服务类型有没有覆写 `flush_session`。只提供全局 flush 的服务不会因此被要求刷新所有用户。内置缓冲服务走活动会话专用路径。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '刷新时又来了新回合怎么办？',
      body: [
        '清理函数先刷新，再根据需要保留的调用生成中止事件。若新回合已推进会话，旧写入冲突会让清理跳过，避免覆盖更新的历史。',
        '另一入口先设置已处理标记。刷新被取消或生成器关闭时，会恢复标记并继续抛出异常，防止下次把未完成的清理当成已结束。',
      ],
      evidence: ['ref-2', 'ref-3'],
    },
  ],
  invariants: ['判定哪些调用尚未结束之前，先取得当前会话可见的最新结果。'],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: '41368ebb',
      url: 'https://github.com/google/adk-python/commit/41368ebb9f7633e159c111998da839af4a1d4a29',
      change: '【T-27 首次建立】拆解 Google ADK `Runner.run_async` 中止封口前的定向 `flush_session()`、延后中断检查、旧快照跳过与生成器关闭/Live 流独立路径边界。',
    },
    {
      date: '2026.12.24',
      ref: '审校 41368ebb',
      url: 'https://github.com/google/adk-python/commit/41368ebb9f7633e159c111998da839af4a1d4a29',
      change: '只有提供会话级刷新能力的服务才会在中止前进入刷新路径。',
    },
  ],
  engineeringChecklist: ['用只有全局 flush 和提供会话刷新方法的两个服务作对照。', '刷新期间推进会话版本，检查旧回合不会补写过期结果。'],
  relatedLessonIds: ['agent-loop-protocol', 'background-tasks'],
  relatedArticleIds: ['google-adk-context-architecture', 'anthropic-harness-long-running-apps'],
  verification: {
    input: '比较只实现全局刷新的服务与支持会话刷新的服务，再让更新回合抢先写入。',
    assertion: '仅后者执行定向刷新。旧回合遇到明确的过期写入错误时跳过封口。',
    result: '已在固定版本 41368ebb 核对 flush_session_for_abort_seal、_seal_aborted_invocation、build_abort_events。',
    limit: '本次未运行上游测试。这是可执行清理的中止路径，不能覆盖掉电。',
  },
};

export default teardown;
