import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-superagent',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'subagent',
  commitSha: '830027f1d03d0bd3c107395f21b0f25a3a7253ed',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'DeerFlow 批量子任务没有环，为什么还会被拒绝？',
  subtitle: '区分依赖关系、执行名额及等待期间的取消',
  difficulty: '专家',
  readMinutes: 2,
  oneLiner: '资料收集 A、核对 B、汇总 C 三项任务中，C 依赖 A 和 B。画出一张合法的依赖图，还回答不了现在能不能开始执行。',
  keyFindings: ['依赖合法只代表任务可以进入调度，等待执行名额又有独立的失败路径。', '等待者刚接到名额就取消时，需要把已经转交的名额释放给下一个任务。'],
  sourceFiles: [
    {
      path: 'backend/packages/harness/deerflow/subagents/batch_dependencies.py',
      symbol: 'batch_dependencies',
      role: '依赖名称、去重与环检测',
      id: 'ref-1',
      lines: [8, 24],
    },
    {
      path: 'backend/packages/harness/deerflow/subagents/capacity.py',
      symbol: '_acquire',
      role: '运行上限、拒绝策略和排队等待',
      id: 'ref-2',
      lines: [72, 95],
    },
    {
      path: 'backend/packages/harness/deerflow/subagents/capacity.py',
      symbol: '_remove_abandoned_waiter',
      role: '处理名额交接与取消的竞争',
      id: 'ref-3',
      lines: [97, 117],
    },
  ],
  sections: [
    {
      heading: '先把依赖写错一次',
      body: [
        '将 C 的依赖写成 A、A、B，构图函数会在保持顺序的同时去重。改成不存在的 D 则会报错。如果 A 又依赖 C，拓扑准备阶段就会发现环。',
        '这里有个容易漏掉的前提。完全没有依赖时，函数直接返回空字典，不能靠它校验所有批次的键是否唯一。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '再让等待者恰好在得到名额时取消',
      body: [
        '运行数未满可以直接取得名额。达到上限后，不愿等待、策略要求拒绝或队列已满，都会立即失败。允许等待时，调用方得到一个 future。',
        '释放者会把名额直接转交给等待者，运行数不变。此时若等待者取消，清理逻辑发现它已离开队列且确实接到了名额，就再释放一次。若只做移出队列，名额会永久少一个。',
      ],
      evidence: ['ref-2', 'ref-3'],
    },
  ],
  verification: {
    input: '先构造环，再让合法任务在刚接到执行名额时取消。',
    assertion: '构图发现环会报错。已接到名额的等待者放弃执行时需要再次释放名额。',
    result: '已在固定版本 830027f1 核对 batch_dependencies、_acquire、_remove_abandoned_waiter。',
    limit: '本次未运行上游测试。这两段说明依赖校验和本进程的容量管理，未检验跨实例调度。',
  },
  invariants: ['名额从一个等待者转给另一个时，总运行数应保持不变。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '830027f',
      url: 'https://github.com/bytedance/deer-flow/commit/830027f1d03d0bd3c107395f21b0f25a3a7253ed',
      change: '首次建立字节跳动 Deer-Flow 2.0 Subagent 执行内核源码拆解：覆盖抗压缩流式证据链、护栏封顶契约、DAG 批依赖与清理栅栏。',
    },
    {
      date: '2026.12.09',
      ref: '79448fc (#8938)',
      url: 'https://github.com/bytedance/deer-flow/commit/79448fc35096cf49acc97427cd42c67fafbc9083',
      change: '【T-18-E1 演进】异步批处理在提交期固定主代理 Skill 视图版本，经 `ThreadSkillViewPin` 在 `OpenSandbox` 上跨父任务结束持续共享至 `execution_done_event` 清理栅栏打开；启动前无 await 复检 pin 活性、防卡顿心跳复活过期 pin，其他未覆盖提供方或 pin 失效时安全回退隔离路径。',
    },
    {
      date: '2026.12.14',
      ref: 'd127ddb7 / 2d7d8f24 (#9102/#9236)',
      url: 'https://github.com/bytedance/deer-flow/commit/2d7d8f24eb5eda7bfeee1163aa1c2dc66e4dcdcf',
      change: '【T-18-E2 演进】自动摘要失败后经 `ContextBudgetMiddleware` 与 `LLMErrorHandlingMiddleware` 仅对出站副本裁剪（预留系统提示与输出上限，超窗仅重试一次，普通 400 不触发，持久历史不变）；裁剪后经 `without_response_chain_id` 清除链式 ID，使预算裁剪与超窗重试的最终 Responses 请求省略 `previous_response_id`、重放保留历史（未裁剪照常沿用，检查点与原响应 ID 保留）。',
    },
    {
      date: '2026.12.14',
      ref: '0e4afd8b (#9020)',
      url: 'https://github.com/bytedance/deer-flow/commit/0e4afd8b1cf6cd07b75e33035ad7b9544abc4ab6',
      change: '【T-18-E3 演进】断点恢复场景（区别于 E1 批处理）将 Skill 名称与投影版本成对存入检查点私有通道；恢复复用前经 `task_tool` 校验并 pin 住同版本，同名同版本才共享沙箱，版本变更/缺失/校验失败一律 Fail-Closed 隔离运行。',
    },
    {
      date: '2026.12.14',
      ref: 'd34d8618 (#9235)',
      url: 'https://github.com/bytedance/deer-flow/commit/d34d8618d9e9a4e13cd638ea973e58018a4615be',
      change: '【T-18-E4 演进】`SubagentTokenCollector` 将子任务模型调用计入父 `RunJournal`（按实际模型归桶）：运行中不提前结算待定项，迟到用量可覆盖缺省记录，明确报零不标缺失，终态缺失记 `missing_usage_calls` 且不编造 Token，重复终态回报按 `source_run_id` 去重不双计（仅本地归集，不推断账单）。',
    },
    {
      date: '2026.12.15',
      ref: 'PR #9261 / #9166 / #9245 / #9022 / #9135 / #9272',
      url: 'https://github.com/bytedance/deer-flow/pull/9261',
      change: '【T-18-E5/E6/E7/E8 演进】跨回合重用工具 ID 时优先按工具名归位最新回合并区分请求路径与历史快照配对差异（#9261）；关停时未启动已领批任务按原 owner 退租保 `attempt`，供应商暂时故障走退避且按 `on_tool_end` 决定是否计次（#9166/#9245/#9022）；主 Agent 问澄清时暂停旧排队输入防抢答，兼容终态退出与未进图失败（#9135）；补充控制台按本地日历日/DST 归日与命名时区 422 回退固定偏移，不把日报口径当计费或 Token 遗失（#9272）。',
    },
    {
      date: '2026.12.17',
      ref: '4e1441f',
      url: 'https://github.com/bytedance/deer-flow/commit/4e1441fe3710c8380d804cb9dddfb5e872f3bd65',
      change: '【T-18-E9 演进】压缩前经 `is_todo_reminder_message` 仅丢弃匹配的内部待办提醒，保留同名调用方消息作为普通历史，避免按名称误删用户输入。',
    },
    {
      date: '2026.12.17',
      ref: 'e01ac22',
      url: 'https://github.com/bytedance/deer-flow/commit/e01ac221afee55d64d1d39d717a92964ac788a97',
      change: '【T-18-E10 演进】在单次模型调用采集时即对 `cache_read` 按 `[0, input_tokens]` 限幅再汇总，防止单条越界记录污染其他调用统计（不代表供应商账单）。',
    },
    {
      date: '2026.12.20',
      ref: '64f6d83',
      url: 'https://github.com/bytedance/deer-flow/commit/64f6d83e43893e6af8abfe3590905537ebe5095c',
      change: '【T-18-E11 演进】`dangling_tool_call_middleware.py` 引入 `_unnamed_result_slots`，具名工具结果优先占槽，剩余才按位置配给早到无名结果，缺证不乱补（静态核验）。',
    },
    {
      date: '2026.12.21',
      ref: '2ca766d',
      url: 'https://github.com/bytedance/deer-flow/commit/2ca766d2c2f745391a2063721ec99ed80fb28aa9',
      change: '【T-18-E12 演进】`journal.py` 将真正完成但缺 Token 的调用记入 `missing_usage_calls`、排除空/失败响应，补报实际 0 时修订同一调用不重复计次（静态核验，不等同外部账单）。',
    },
    {
      date: '2026.12.22',
      ref: 'f8fa22e',
      url: 'https://github.com/bytedance/deer-flow/commit/f8fa22e2e23adef1ad27a17b9a006b7f39b56f8f',
      change: '【T-18-E13 演进】`context_window.py` 的 `_has_tool_calls` 同时覆盖普通、无效与原始工具调用，收紧预算时与对应 `ToolMessage` 成组裁剪不拆散（静态核验，仅测中间件）。',
    },
    {
      date: '2026.12.22',
      ref: '1389653',
      url: 'https://github.com/bytedance/deer-flow/commit/13896534e833fff52022f63ffd7ff44147958351',
      change: '【T-18-E14 演进】`token_collector.py` 在批次存在缺报用量调用时保留 `usage_missing` 状态，与实报 0 区分且不把部分金额当完整成本（静态核验，不是账单对账）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 830027f1',
      url: 'https://github.com/bytedance/deer-flow/commit/830027f1d03d0bd3c107395f21b0f25a3a7253ed',
      change: '依赖合法只代表任务可以进入调度，等待执行名额又有独立的失败路径。',
    },
  ],
  engineeringChecklist: ['分别构造重复依赖、未知依赖和循环依赖。', '在名额移交时取消等待者，检查后来的任务能否取得该名额。'],
  relatedLessonIds: ['multi-agent-and-harness2', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-harness-long-running-apps', 'openai-harness-engineering'],
};

export default teardown;
