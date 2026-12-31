import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'pydantic-boxlite-cancelled-boot-cleanup',
  repo: 'pydantic/pydantic-ai',
  repoUrl: 'https://github.com/pydantic/pydantic-ai',
  language: 'Python',
  subsystem: 'sandbox',
  commitSha: '5985b558eba9e643640e5f7343d8386e7928db17',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'Pydantic AI 取消 BoxLite 启动后，删不掉的箱子怎么收尾？',
  subtitle: '创建与启动的取消边界，以及拒绝删除时的有界重试',
  domain: '沙箱与运行环境',
  mechanisms: ['资源回收', '取消传播', '重试与退避'],
  scenarios: ['环境启动或退出', '用户中途打断'],
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '调用者取消等待时，SDK 的启动操作可能还在退出。立刻删箱子得到 InvalidStateError。如果把该异常当成已经删掉，下一轮就可能留下一个没有跟踪的箱子。',
  keyFindings: [
    '先记录箱子名称再创建，失败路径仍知道该删哪个对象。',
    '删除在独立的受保护任务中运行，启动收尾导致的 InvalidStateError 在窗口内重试。',
    '删除成功才清引用；持久拒绝时对象仍可能存在。',
  ],
  sourceFiles: [
    {
      id: 'acquire',
      path: 'src/pydantic_ai_harness/pydantic_ai_harness/boxlite_sandbox/_backend.py',
      symbol: 'async def _acquire',
      lines: [527, 558],
      role: '先记录引用，创建或启动失败后尝试删除并决定是否保留引用。',
    },
    {
      id: 'shield',
      path: 'src/pydantic_ai_harness/pydantic_ai_harness/boxlite_sandbox/_backend.py',
      symbol: 'async def _finish',
      lines: [276, 314],
      role: '通过独立受保护的任务等待 SDK 调用，设超时并保留失败。',
    },
    {
      id: 'retry',
      path: 'src/pydantic_ai_harness/pydantic_ai_harness/boxlite_sandbox/_backend.py',
      symbol: 'async def _remove',
      lines: [329, 352],
      role: '等待正在获取的箱子，丢弃未找到，限定 InvalidStateError 重试。',
    },
    {
      id: 'limits',
      path: 'src/pydantic_ai_harness/pydantic_ai_harness/boxlite_sandbox/_backend.py',
      symbol: '_REMOVE_RETRY_TIMEOUT',
      lines: [158, 168],
      role: '区分 SDK 等待上限和删除忙状态的重试时长。',
    },
    {
      id: 'test',
      path: 'tests/harness/boxlite_sandbox/test_boxlite_sandbox.py',
      symbol: 'test_a_creation_cancelled_mid_boot_retries_a_refused_deletion',
      lines: [318, 367],
      role: '模拟启动中取消两次、取消 attach 后 destroy、持久拒绝。',
    },
  ],
  sections: [
    {
      heading: '取消等待和完成删除之间还有一段时间',
      body: [
        'backend 在创建前分配并保存箱子引用。创建 API 经 _finish 在独立受保护任务里等待，返回后才 start。若 start 过程中调用者取消，失败路径仍按原名字尝试删除。BoxLite 的启动操作未完全退出时可以拒绝 force remove，删除便按短间隔重试 InvalidStateError；不存在视为已清理。删除正常完成才清掉引用。若 BoxLite 返回清理错误，记录告警并保留引用，随后传播原启动或取消错误。',
        '忙状态的重试窗口默认 5 秒、间隔 0.05 秒，外层 SDK 等待预算默认 60 秒。第二次 Task.cancel() 不会直接进入受保护的 SDK 删除任务。超时日志明确留有底层操作仍可能完成的边界。',
      ],
      evidence: [
        'acquire',
        'shield',
        'retry',
        'limits',
      ],
    },
    {
      heading: '让测试在第一次 remove 被拒后再取消一次',
      body: [
        'fake BoxLite 把启动卡在 gate，让第一次取消精确落在创建成功之后。接下来 remove 连续拒绝两次。第一次拒绝发生后，再取消调用者，测试等待调用者仍以 CancelledError 退出，并检查所有拒绝已耗尽、箱子表为空。另一组让 attach 取消后显式 destroy，以复用同一清理路径。',
        '把重试期限改为 0 后，首次拒绝的 destroy 返回 InvalidStateError，表里仍有一个箱子。这里的 invariant 是可观察的清理失败和可追踪对象。上游 fake 用例模拟 0.14.0 起描述的行为，真实版本与宿主机的时序还要另测。',
      ],
      evidence: [
        'test',
        'retry',
      ],
    },
  ],
  verification: {
    input: 'fake BoxLite 阻塞启动且 remove 拒两次，第一次拒绝后再次取消调用者；另设零重试期限。',
    assertion: '取消仍传播且成功路径中箱子表为空。零期限路径抛出 InvalidStateError，箱子仍在。',
    result: '仅静态核对固定版本测试及清理代码，未本地执行。',
    limit: '未启动虚拟机或验证任意真实宿主机上的强制终止、SDK 卡死与进程重启。',
  },
  invariants: [
    '登记对象身份早于 SDK create，成功删除才解除引用。',
    '重试仅针对忙状态错误，实际对象存在性以 SDK 后续读回为准。',
  ],
  engineeringChecklist: [
    '把取消点分别放在 create 与 start，核对用于清理的名称及等待链。',
    '对 remove 注入有限与永久拒绝，检查调用者异常和剩余箱子数。',
  ],
};

export default teardown;
