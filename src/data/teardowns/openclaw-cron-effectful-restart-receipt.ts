import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-cron-effectful-restart-receipt',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: 'fcb45e389e47365c266652b0376ecf3433f23c34',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'OpenClaw 任务超时了，但副作用已经发生，重启还能重跑吗？',
  subtitle: '把运行清理阻塞在副作用上报之后',
  difficulty: '专家',
  readMinutes: 2,
  oneLiner: '重启取消到达时，一次性任务可能已经写入。检查清理完成之前的运行记录，才能发现重复派发的时间窗口。',
  keyFindings: [
    '前序提交 `fcb45e38`（`timer-outcome-finalization.ts` L31-75）建立 `waitForExecutionSettlement` 与 `onReceiptSettlement`，确保一次性任务超时/取消后执行回执不会在清理宽限期结束前过早释放。',
    '后续提交 `b23ce7dc`（L86-135）引入 `restartEffect` 与 `hadPotentialSideEffects`：用 `Promise.race([cleanup, restartEffect.then(() => "effect")])` 监听在重启期间早于清理完成的副作用上报，先把副作用回执持久化记录一次，再在宽限期结束后释放回执，防止重启后把已生效的一次性任务再跑一遍。',
    '需明确边界：该机制依赖执行器主动上报 `restartEffect` / `hadPotentialSideEffects` 信号，绝不声称系统能自动识别任意未经上报的外部写入。',
  ],
  sourceFiles: [
    {
      id: 'openclaw-cron-settlement-base',
      path: 'src/cron/service/timer-outcome-finalization.ts',
      symbol: 'waitForExecutionSettlement',
      lines: [31, 75],
      role: '前序提交（`fcb45e38`）：在取消/超时后的宽限期内跟踪 `executionSettlement` 并保持执行回执直至结算。',
    },
    {
      id: 'openclaw-cron-restart-effect',
      commitSha: 'b23ce7dc78025a086f39dcd7fdd6c858390f210b',
      path: 'src/cron/service/timer-outcome-finalization.ts',
      symbol: 'restartEffect',
      lines: [86, 130],
      role: '演进提交（`b23ce7dc`）：将 `cleanup` 与 `restartEffect` 竞速，使重启期间上报的写副作用在清理结束前即被持久记账，避免重启重跑。',
    },
    {
      id: 'test-openclaw-cron-settlement',
      commitSha: 'b23ce7dc78025a086f39dcd7fdd6c858390f210b',
      path: 'src/cron/service/timer.settlement-cap.test.ts',
      symbol: 'records a write reported during restart before the runner finishes cleanup',
      lines: [158, 215],
      role: '对照重启清理完成前上报写副作用立即记账，以及超时运行已上报变更在宽限期后释放回执。',
    },
  ],
  sections: [
    {
      heading: '写入已发生，清理却还没返回',
      body: [
        '一次性任务收到了重启取消信号，但在退出前报告自己已经写入。若调度器等到整个运行器返回才更新任务状态，下一次启动可能重新派发已经生效的工作。',
        '第一份提交将执行回执保留到结算。后续提交的测试故意阻塞清理，检查 `oneShotEnded` 已置位、下一次执行时间已清空，而且此时回执还存在。',
        '放行清理后，回执才消失。运行记录在前后都只有一条。该确认依赖运行器实际报告变更，无法发现从未上报的外部写入。',
      ],
      evidence: [
        'openclaw-cron-settlement-base',
        'openclaw-cron-restart-effect',
        'test-openclaw-cron-settlement',
      ],
    },
  ],
  verification: {
    input: '固定提交 `fcb45e38` 与 `b23ce7dc` 的 `timer-outcome-finalization.ts` 及 `timer.settlement-cap.test.ts`：一次性任务取消/超时并伴随早于清理完成的重启副作用回执。',
    assertion: '执行回执保持至结算；重启期间上报的写入在 runner 清理完成前即持久记录一次，防止重启后误重跑。',
    result: '本轮未在本地安装 OpenClaw 依赖运行 Vitest；结论基于 `fcb45e38` 与 `b23ce7dc` 两笔固定提交源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地测试，且不声称能自动识别未经执行器上报的任意外部副作用。',
    command: '在 openclaw 仓库根目录安装依赖后运行：pnpm vitest run src/cron/service/timer.settlement-cap.test.ts',
  },
  invariants: [
    '一次性定时任务取消或超时后，执行回执必须保留至结算宽限期结束或副作用已持久记录。',
    '仅对运行时显式上报的副作用提供防重跑记账，不承诺识别任意未上报外部写入。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'fcb45e3 / b23ce7d',
      url: 'https://github.com/openclaw/openclaw/commit/b23ce7dc78025a086f39dcd7fdd6c858390f210b',
      change: '【T-163 首次建立】拆解 OpenClaw 一次性 cron 任务超时/重启伴随副作用时的回执保持与抢先落账机制（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 fcb45e38',
      url: 'https://github.com/openclaw/openclaw/commit/fcb45e389e47365c266652b0376ecf3433f23c34',
      change: '把效果上报、运行清理和回执移除拆成可观察顺序。',
    },
  ],
  engineeringChecklist: [
    '在可取消任务的终态结算路径里，对“清理完成”和“已上报外部副作用”做竞速监听，避免重启窗口漏记已发生写入。',
    '明确标注防重跑依赖显式副作用回执，对不可观测外部写仍需下游业务幂等键兜底。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
