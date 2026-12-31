import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-terminal-subagent-under-read-pressure',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'subagent',
  commitSha: 'af5889b83415c6279e04170626180e40bb1d4c54',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'OpenClaw 会话读取队列满了，子任务完成状态会不会丢掉？',
  subtitle: '让读取队列暂时满载，再让它一直无法排空',
  domain: '会话与持久化',
  mechanisms: ['队列调度', '重试与退避', '幂等与去重'],
  scenarios: ['任务排队与阻塞', '子任务协作异常'],
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '一次读取被拒后，目标可能尚未写入终态。测试分别观察队列释放后的完成通知和持续拥堵时返回的原始错误。',
  keyFindings: [
    '`src/gateway/session-lifecycle-state.ts`（`af5889b8` L58-160）将子任务生命周期事件拆为 `prepareGatewaySessionLifecycleEvent` 与 `persistPreparedGatewaySessionLifecycleEvent`，使终态持久化在面对会话读队列背压时能受控等待并幂等提交。',
    '`session-lifecycle-state.capacity.test.ts`（L79-125）设置两组对照：① 读队列满载超过读等待阈值后最终释放，验证子任务终态准确且仅落盘一次；② 读队列始终不排空时，以原始拒绝错误退出而不假装成功。',
    '需区分“本地网关生命周期状态持久化成功”与“外部客户端或通知通道已送达”，两者并不等价。',
  ],
  sourceFiles: [
    {
      id: 'openclaw-lifecycle-persist',
      path: 'src/gateway/session-lifecycle-state.ts',
      symbol: 'persistGatewaySessionLifecycleEvent',
      lines: [58, 160],
      role: '网关会话生命周期事件准备与持久化入口，在读队列背压下保护子任务终态写入不丢不重。',
    },
    {
      id: 'test-openclaw-lifecycle-capacity',
      path: 'src/gateway/session-lifecycle-state.capacity.test.ts',
      symbol: 'persists a subagent end once when the session read queue stays full past the read wait',
      lines: [79, 128],
      role: '容量边界对照测试：读池满载超等待后释放仅落一次终态，永不排空则返回原始拒绝。',
    },
  ],
  sections: [
    {
      heading: '拒绝一次读取后，先别把子任务标成已完成',
      body: [
        '用例先把读取队列占满到 128 个待处理任务。第一次遭到拒绝时，目标会话还没有结束状态，完成回调也没有执行。队列释放后，测试才检查状态和一次完成通知。',
        '另一组用例一直不释放队列。最终返回带有 `overloaded` 的原始拒绝错误。调用者可以据此安排后续处理，不能把本次返回当作终态已经持久化。',
      ],
      evidence: ['openclaw-lifecycle-persist', 'test-openclaw-lifecycle-capacity'],
    },
  ],
  verification: {
    input: '固定提交 `af5889b8` 的 `session-lifecycle-state.ts` 与 `session-lifecycle-state.capacity.test.ts`：读池压满超过等待时间后释放 vs 读池永不排空对照。',
    assertion: '读池释放后子任务终态仅持久化一次；读池永不排空时返回原始拒绝而不静默丢弃或假成功。',
    result: '本轮未在本地安装 OpenClaw 依赖运行 Vitest；结论基于固定提交 `af5889b8` 源码与容量测试静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地测试，且不把本地状态落盘等同于外部通知通道送达。',
    command: '在 openclaw 仓库根目录安装依赖后运行：pnpm vitest run src/gateway/session-lifecycle-state.capacity.test.ts',
  },
  invariants: [
    '会话读队列短期满载超过读等待阈值时，子任务终态在队列释放后必须恰好持久化一次。',
    '读队列永不排空时必须返回明确拒绝，不得静默丢失终态或把写成功等同于外部通知送达。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'af5889b',
      url: 'https://github.com/openclaw/openclaw/commit/af5889b83415c6279e04170626180e40bb1d4c54',
      change: '【T-153 首次建立】拆解 OpenClaw 读队列满载下子任务终态持久化与拒绝边界（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 af5889b8',
      url: 'https://github.com/openclaw/openclaw/commit/af5889b83415c6279e04170626180e40bb1d4c54',
      change: '补上读队列满载时的两个可区分结果。',
    },
  ],
  engineeringChecklist: [
    '把终态写入和普通读查询的背压策略分开验证，补测“超等待后释放”和“永不排空”两组边界。',
    '在日志与接口文档中明确区分“本地状态已落盘”与“外部通知已送达”。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
