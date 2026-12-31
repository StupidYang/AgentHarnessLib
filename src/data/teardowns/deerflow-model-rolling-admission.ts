import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-model-rolling-admission',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'e7451e1b30fd6edfbaac2a2f9108657438b763d8',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'DeerFlow 怎样让多个模型调用循环共享一次发送预算？',
  subtitle: '在同一限制器内同时扣减请求额度和滚动 Token 额度',
  domain: '成本与预算',
  mechanisms: ['预算分配', '并发控制', '队列调度'],
  scenarios: ['任务排队与阻塞', '控制调用成本'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '八个调用者来自线程和各自的事件循环，一共只剩 10 Token，每个估算要 6。让它们共用一个 RequestAdmission 实例时，只有一个能立即发送，即使把每分钟请求上限调到 6000。',
  keyFindings: [
    "同步和异步调用竞争同一把线程锁、同一个 FIFO 等待队列和同一份预算。",
    "每次准入把下一次请求时间向后推进，并为这次估算保留整整 60 秒的 Token。",
    "等待者排到队头且双重预算都满足才扣额度，取消或超时只移除队列项。"
  ],
  sourceFiles: [
    {
      id: 'take',
      path: 'backend/packages/harness/deerflow/models/request_admission.py',
      symbol: '_take',
      lines: [
        42,
        97
      ],
      role: '计算滚动余额并同时消耗两种预算'
    },
    {
      id: 'contenders',
      path: 'backend/tests/test_model_request_admission.py',
      symbol: 'test_sync_and_foreign_loops_share_one_budget',
      lines: [
        109,
        124
      ],
      role: '混合线程和事件循环对同一限制器争用'
    },
    {
      id: 'rolling',
      path: 'backend/tests/test_model_request_admission.py',
      symbol: 'test_rolling_tokens_expire_individually_and_share_rpm_and_cooldown',
      lines: [
        127,
        148
      ],
      role: '比较个别预约到期和冷却叠加'
    },
    {
      id: 'wait',
      path: 'backend/packages/harness/deerflow/models/request_admission.py',
      symbol: 'aacquire',
      lines: [
        99,
        152
      ],
      role: '冷却合并及排队退出清理'
    },
    {
      id: 'head',
      path: 'backend/tests/test_model_request_admission.py',
      symbol: 'test_token_waiter_blocks_smaller_requests_until_removed',
      lines: [
        151,
        177
      ],
      role: '检验队首取消与超时后能接纳小请求'
    }
  ],
  sections: [
    {
      heading: '把额度扣在同一个临界区',
      body: [
        "请求上限为每分钟 60 次时，两次发送至少相隔一秒。Token 额度为 10 时，假时钟第 0 秒发送估算为 6 的请求，第 10 秒发送估算为 4 的请求。到 59.999 秒仍然没有余额，第 60 秒只归还第一笔的 6，第二笔要到第 70 秒才恢复。",
        "同步调用用 time.sleep，异步调用用 asyncio.sleep。它们都在同一临界区检查是否排在队头，并一起更新请求时间和 Token 记录。测试用八个同步或异步线程抢同一对象，分别用请求间隔和 Token 上限单独卡住，两个场景都只有一个调用获准。"
      ],
      evidence: [
        "take",
        "contenders",
        "rolling"
      ]
    },
    {
      heading: '等待顺序可能挡住能发出去的小请求',
      body: [
        "6 Token 已预约，队首还要 5，后来的请求只要 4。非阻塞快路径也尊重排队，所以这次返回未获准。实现接受这点吞吐损失来维持先来先服务。队首被取消或超时后，4 才能立即占到剩余窗口。已经获准的请求不经过这条回退路径。",
        "上游给出的冷却提示只会把共同发送时间往后推。第 60 秒接到 15 秒冷却，再接到 1 秒提示，下一轮仍需等到第 75 秒。已在途请求继续执行。"
      ],
      evidence: [
        "wait",
        "head"
      ]
    }
  ],
  verification: {
    input: '同一 limiter 启动八个混合同步、异步调用者，再用假时钟制造 6、4、5 Token 的相邻请求。',
    assertion: '线程竞争时恰有一个获准，滚动窗口单笔归还额度，取消或超时后余额不变，较短冷却不会提前开闸。',
    result: '静态核对固定提交的实现与测试断言，未运行上游测试。',
    limit: '限制器实例内的估算与排队行为，未验证跨进程限流、供应商真实余量或计费。',
    command: 'uv run pytest tests/test_model_request_admission.py -k \'sync_and_foreign_loops or rolling_tokens or token_waiter\''
  },
  invariants: [
    "准入成功之前不预扣两类额度。",
    "Token 预算启用时，缺估算、非正整数或单次超过整分钟额度会立即失败。"
  ],
  engineeringChecklist: [
    "在同一对象上混合线程与事件循环复跑一次，记录获准次数。",
    "用 59.999 和 60 秒断言只归还应过期的预约。",
    "让队首等不到 Token，再取消它，核对第二个请求仍可用原有余额。"
  ]
} satisfies SourceTeardown;
