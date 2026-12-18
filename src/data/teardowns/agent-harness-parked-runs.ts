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
  title: 'Agent Harness 挂起任务（Parked Runs）为什么可以把 worker 租约还回去？',
  subtitle: '拆解 `harness/runtime.py` 与 `tests/test_parking.py`：在步骤边界释放 worker 租约并索引等待条件，按匹配事件或到期时间重新领租约续跑。',
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    '如果一个 Agent 正在等人类审批、等 webhook 事件或等 10 分钟后的定时唤醒，让 worker 线程/协程一直占着槽位死等会迅速耗光并发配额。`ramannanda9/agent-harness` 将等待态做成“挂起检查点（parked run）”：在步骤边界写下等待条件并**归还 worker 租约**，等匹配信号（`signal`）或到期时间（`wake_due`）到来后再重新领租约恢复，与常驻 worker 长驻内存模式形成鲜明对照。',
  keyFindings: [
    '`harness/runtime.py`（L631-705）提供 `pause()`、`parked()`、`answer()`、`signal(event, payload)` 与 `wake_due(now)`：挂起时记录检查点与等待事件/截止时间并释放当前 worker；外部投递匹配事件或到达时间时再由 `_wake_each()` 重新驱动 `resume_agent()` 恢复执行，恢复后该运行立即从 `parked()` 索引中移除。',
    '`tests/test_parking.py`（L136-265）覆盖了事件挂起与信号载荷回传、未到期不误唤醒（`test_a_timed_wait_resumes_only_once_due`）、同批其他工具仅运行一次不重复执行（`test_a_wait_in_a_batch_lets_the_rest_run_once`）、恢复后从 parked 列表移除、延迟审批释放 worker 直到作答以及拒绝审批跳过调用。',
    '区别于本站已拆解的常驻 worker 方案（如 Deer-Flow 常驻 worker 保持会话驻留），`parked runs` 通过“步骤边界落检查点 + 释放租约 + 按事件重新取租约”将等待期内存与 worker 占用降至最低；注意其 Postgres 后端测试需要真实 DSN，本轮未运行。',
  ],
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
      heading: '为什么等待外部事件或人工审批时，不应该让 worker 一直占着租约',
      body: [
        '长周期 Agent 运行里，80% 的挂钟时间可能都在等人类审批或外部异步事件。如果采用常驻 worker 挂起协程的方式，几百个等待中的任务就能把进程内存和并发 worker 池占满。',
        '`ramannanda9/agent-harness` 在 `harness/runtime.py` 中把“挂起”做成了显式持久化状态：当执行在步骤边界遇到 `wait`（事件或定时）或延迟审批（deferred approval）时，运行时保存检查点并写入 `parked()` 状态索引，随即**把 worker 租约还回去**去服务其他活跃运行。等到 `signal(event, payload)`、`answer()` 或 `wake_due(now)` 命中等待条件后，再通过 `_wake_each()` 重新申请租约唤醒 `resume_agent()`，同时把该运行移出 `parked()` 索引。',
        '`tests/test_parking.py`（L136-265）完整验证了非匹配/未到期不唤醒、信号载荷回传、同批其余工具只跑一次不重复执行，以及被拒审批直接跳过调用（Postgres 后端测试需要 DSN，本轮未运行）。',
      ],
      evidence: ['agent-harness-parked-ops', 'test-agent-harness-parking'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装依赖或配置 Postgres DSN 运行 pytest；结论基于固定提交 `67e6e842` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `67e6e842` 的 `harness/runtime.py` 与 `tests/test_parking.py`：在步骤边界挂起后，对照非匹配事件、匹配事件、未到期/到期定时以及延迟审批。',
    assertion:
      '挂起释放 worker 租约并进入 `parked()` 索引；匹配事件或到期后重新领租约恢复并移出索引；同批其余工具仅执行 1 次；拒绝审批跳过调用。',
    result:
      '本轮未在本地运行 pytest（Postgres 测试亦需 DSN）；结论基于固定提交 `67e6e842d2342a2ab8dd29dd679030bc0e671a50` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未验证高并发 Postgres 锁竞争或跨节点时钟漂移下的 `wake_due` 行为。',
    command:
      '在 agent-harness 仓库安装依赖后运行：pytest -q tests/test_parking.py（Postgres 用例需配置测试 DSN）',
  },
  invariants: [
    '在步骤边界进入挂起态时必须先持久化检查点与等待条件索引再释放 worker 租约，避免信号提前到达时丢失唤醒。',
    '恢复后的运行必须从 `parked()` 索引移除，且同一批次中已完成的工具不得在恢复时重复执行。',
  ],
  codeExcerpts: [
    {
      title: '按事件信号或到期时间重新唤醒挂起运行',
      lang: 'python',
      code: `async def signal(self, event: str, payload: Any = None) -> dict[str, dict]:
    entries = await self._store.find_parked_by_event(event)
    return await self._wake_each(entries, wake={"event": event, "payload": payload})`,
      caption: '本站伪代码，提炼 `harness/runtime.py` 按事件重新领取租约并恢复挂起运行的核心路径。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '67e6e84',
      url: 'https://github.com/ramannanda9/agent-harness/commit/67e6e842d2342a2ab8dd29dd679030bc0e671a50',
      change: '拆解 `ramannanda9/agent-harness` 的 Parked Runs 机制：步骤边界落检查点释放 worker 租约、按事件/定时/审批重取租约恢复且不重放同批工具。',
    },
  ],
  engineeringChecklist: [
    '当 Agent 需要长时间等待人工审批或外部 webhook 时，在步骤边界持久化检查点并释放 worker 租约，改由事件索引重新调度，而不是让协程常驻空等。',
    '测试挂起恢复时，务必验证“同批其他已执行工具恢复后只跑了一次”以及“非匹配事件/未到期时间不误唤醒”。',
  ],
  relatedLessonIds: ['background-tasks', 'memory-and-long-running'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
