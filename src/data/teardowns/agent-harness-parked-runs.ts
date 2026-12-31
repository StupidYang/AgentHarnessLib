import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agent-harness-parked-runs',
  repo: 'ramannanda9/agent-harness',
  repoUrl: 'https://github.com/ramannanda9/agent-harness',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '67e6e842d2342a2ab8dd29dd679030bc0e671a50',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'Agent Harness 等待审批时，如何把 worker 让给别的任务？',
  subtitle: '用一次事件等待和两笔模拟扣款检查恢复范围',
  domain: '任务调度',
  mechanisms: ['检查点', '锁与租约', '幂等与去重'],
  scenarios: ['审批后继续执行', '运行中断后继续'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '一次扣款需要等人确认。运行先留下检查点，审批回来后再恢复，期间无须让执行它的 worker 一直等待。',
  keyFindings: ['事件按名称匹配，定时任务需要调用方主动扫描。', '等待审批时不应提前执行受限操作。', '恢复用例观察了已完成动作的次数，无法替代外部支付系统的幂等控制。'],
  sourceFiles: [
    {
      id: 'agent-harness-parked-ops',
      path: 'harness/runtime.py',
      symbol: 'signal',
      lines: [631, 705],
      role: '实现 `pause`、`parked` 索引查询、`answer` 审批应答、`signal` 事件唤醒与 `wake_due` 到期唤醒，按事件重新获取租约续跑。',
    },
    {
      id: 'test-agent-harness-parking',
      path: 'tests/test_parking.py',
      symbol: 'test_a_wait_in_a_batch_lets_the_rest_run_once',
      lines: [136, 265],
      role: '覆盖事件挂起恢复、定时唤醒、同批工具不重复跑、恢复后移出 parked 索引以及延迟审批释放 worker。',
    },
  ],
  diagramTitle: 'ramannanda9/agent-harness 挂起任务（Parked Runs）：释放租约 + 按事件重取租约',
  diagramCaption: '等待期不占 worker 槽位；非匹配事件或未到期均不唤醒，匹配后重新领租约且不重跑同批已完成工具。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="Agent Harness 挂起任务释放与重取 worker 租约">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="218" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="127" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">1. 步骤边界挂起 (Park)</text>
  <text x="127" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">遇到 wait / deferred approval</text>
  <text x="127" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">落盘检查点 + 写入 parked 索引</text>
  <text x="127" y="132" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--accent)">释放 worker 租约去跑别的任务</text>

  <path d="M240 94h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="272" y="24" width="256" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="400" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">2. 信号 / 审批 / 到期匹配</text>
  <text x="400" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">signal(event) / answer() / wake_due()</text>
  <text x="400" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">非匹配事件 / 未到期 → 保持 parked</text>
  <text x="400" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">匹配成功 → 重新取租约调用 _wake_each</text>

  <path d="M532 94h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="564" y="24" width="238" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="683" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">3. 续跑且不重放已完成工具</text>
  <text x="683" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">从 parked() 列表移除</text>
  <text x="683" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">同批其余工具只执行 1 次</text>
  <text x="683" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">被拒审批跳过对应调用</text>

  <rect x="18" y="180" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="203" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">对比常驻 worker：Parked Runs 用“步骤边界检查点 + 释放/重取租约”换取高并发等待能力。</text>
</svg>`,
  sections: [
    {
      heading: '按什么条件找到等待者？',
      body: [
        '同样是暂停，事件、截止时间和审批的唤醒方式不同。上游给一个运行设置等待事件，先发送另一个事件，返回的结果字典为空。换成匹配事件后，查询工具执行一次，等待列表不再包含它。`signal` 还能把载荷传回等待点。',
        '定时等待要由调用方定期执行 `wake_due`。`_wake_each` 遍历候选并调用 `resume_agent`。因此“已经到点”和“已经有人调度恢复”是两件事。',
      ],
      evidence: ['agent-harness-parked-ops', 'test-agent-harness-parking'],
    },
    {
      heading: '恢复不能把整批工具从头执行',
      body: [
        '批处理测试把等待操作和查询、扣款放在一起。挂起时查询已执行一次，扣款记录只有一笔 5。唤醒后再查，仍是一次查询和一笔 5。只看最后的回答无法发现重复扣款。',
        '另一组测试让金额为 7 的请求等待审批。等候时没有扣款，回答后只有一笔 7，审批器也只被询问了一次。接入时应保存审批标识和已执行动作，不能只存一段“请继续”的文本。',
      ],
      evidence: ['test-agent-harness-parking'],
    },
  ],
  verification: {
    input: '事件等待与金额 5 的动作同批执行，另一场景让金额 7 的操作等待审批。',
    assertion: '第一笔恢复前后各只有一条记录；第二笔在批准前没有执行，批准后只执行一次。',
    result: '67e6e842 的事件等待、批量动作与延迟审批用例分别核对了触发条件和调用次数。',
    limit: '本次未运行上游测试。未测试 Postgres 的并发抢占或进程资源占用。',
  },
  invariants: ['恢复必须区分已经完成的动作和仍在等待答复的动作。'],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '67e6e84',
      url: 'https://github.com/ramannanda9/agent-harness/commit/67e6e842d2342a2ab8dd29dd679030bc0e671a50',
      change: '拆解 `ramannanda9/agent-harness` 的 Parked Runs 机制：步骤边界落检查点释放 worker 租约、按事件/定时/审批重取租约恢复且不重放同批工具。',
    },
    {
      date: '2026.12.24',
      ref: '审校 67e6e842',
      url: 'https://github.com/ramannanda9/agent-harness/commit/67e6e842d2342a2ab8dd29dd679030bc0e671a50',
      change: '事件、定时和审批测试分别检查了恢复条件与工具调用次数。',
    },
  ],
  engineeringChecklist: ['在同批动作中加入等待，再分别投递错误和正确事件。', '比较唤醒前后的查询与扣款次数，并检查已恢复的键是否离开等待列表。'],
  relatedLessonIds: ['background-tasks', 'memory-and-long-running'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
