import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'loom-curator-recovery-version-guard',
  repo: 'ClickHouse/loom',
  repoUrl: 'https://github.com/ClickHouse/loom',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'e9a1b4de72af8a1beef9e0719b7c9580f1eaf193',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'Curator 的撤销回执遇到同文新版本，应该恢复哪一次决定？',
  subtitle: '只撤销能证明由本次工具写入的审批与到期设置',
  domain: '记忆系统',
  mechanisms: ['版本校验', '事务与回滚', '记忆更新'],
  scenarios: ['并发写入冲突', '记忆过期或串用'],
  difficulty: '专家',
  readMinutes: 5,
  oneLiner: 'Curator 把一条偏好设为一小时后过期。另一位审阅人保持原文，但重新设了期限。团队想撤销第一次整理时，只比较正文摘要会误删后来设置。',
  keyFindings: ['回执只记录写接口自己返回的版本，避免用稍后的读结果认领别人的写。', '撤销前核对当前 head 和可见历史，执行时把版本继续作为服务器前置条件。'],
  sourceFiles: [
    {
      id: 'guard',
      path: 'sdk/python/loom/curator_run.py',
      symbol: '_fresh',
      lines: [453, 465],
      role: '按 ID 取当前版本并核对空间和原文身份',
    },
    {
      id: 'reopen',
      path: 'sdk/python/loom/curator_run.py',
      symbol: '_decision',
      lines: [468, 492],
      role: '以含 ID、版本和内容摘要的 `approved_rows` 写审阅决议',
    },
    {
      id: 'before',
      path: 'sdk/python/loom/curator_run.py',
      symbol: '_check_recovery',
      lines: [993, 1016],
      role: '核对写版本来源、期限和历史上下两项',
    },
    {
      id: 'execute',
      path: 'sdk/python/loom/curator_run.py',
      symbol: '_change',
      lines: [1019, 1053],
      role: '保存写回执，并发出带版本约束的清理',
    },
    {
      id: 'convert',
      path: 'sdk/python/loom/curator_run.py',
      symbol: 'saved_version',
      lines: [1128, 1155],
      role: '撤销时从回执构造反操作，预览亦核对',
    },
    {
      id: 'racer-test',
      path: 'tests/integration/test_curator_run.py',
      symbol: 'test_recovery_cannot_undo_a_later_review_of_the_same_text',
      lines: [178, 266],
      role: '真接口夹具分别在回执前和撤销写入前更新决定',
    },
    {
      id: 'timer-test',
      path: 'tests/integration/test_memory_touch.py',
      symbol: 'test_a_versioned_clear_cannot_remove_a_later_timer',
      lines: [46, 75],
      role: '旧版本 409、准确版本清理成功及重试安全',
    },
    {
      id: 'receipt-test',
      path: 'tests/unit/test_curator_run.py',
      symbol: 'test_a_receipt_keeps_the_version_written_even_when_the_head_advances',
      lines: [337, 385],
      role: '预设随后 head 已推进，断言 CLI 只取写返回版本',
    },
    {
      id: 'conditional-test',
      path: 'tests/unit/test_curator_run.py',
      symbol: 'test_recovery_sends_only_the_versioned_operation',
      lines: [419, 459],
      role: '拦截发往服务端的两个反操作参数',
    },
  ],
  sections: [
    {
      heading: '回执里的版本到底是谁写的？',
      body: [
        '假设预览读到版本 10，Curator 写入拒绝提案、或计划到期后，服务回复它写了 11。审阅人随后把它改成 12，原文字节完全相同。如果工具在写回执时补读 head，它可能错误记下 12。CLI 直接使用决议的 `version_text` 或到期写回执中的 `version`，把它保存为十进制字符串并记录 `version_source=write`。测试把稍后的 head 12 放进假调用序列，断言只做两次调用，回执仍是 11。',
      ],
      evidence: ['guard', 'execute', 'receipt-test'],
    },
    {
      heading: '恢复预览与写入间，还会发生一次竞争',
      body: [
        '`recover` 只为已应用的拒绝和到期操作构造反操作。回执标为 11，当前 head 是 12 时，直接返回 `check`。假设旧工具因事后补读误记为 12，仍须满足较早的可见历史版本 ≤ 最初审阅版本 < 恢复目标版本。集成用例把同文二次审阅的回执改成后来版，核对两次恢复仍返回 `check`。',
        '即使预览刚通过，另一位审阅人仍可在执行前改动。重开提案使用 `approved_rows` 的版本和摘要，撤销定时器使用 `clear_expiry_at_version`。对已更新计时器传旧版本会返回前置条件失败，原计时器和版本保留。若历史少于两项、被屏蔽或旧回执没有写来源，则要求人工检查。',
      ],
      evidence: ['reopen', 'before', 'execute', 'convert', 'racer-test', 'timer-test', 'conditional-test'],
    },
  ],
  verification: {
    input: '预览看到版本 10；工具写 11；另一审阅人保持文本并更新成 12，分别插到初始回执生成前或恢复写入前。',
    assertion: '回执仍持有 11，自动恢复结果为 check；带正确当前版本的显式定时器清理仍可完成。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核对集成时序模拟与 CLI Mock 的版本、状态、请求参数等断言。',
    limit: '未执行上游服务、定时任务和客户端跨语言的大整数往返；十进制字符串为源码约定，不能从小版本夹具推断所有外部客户端保真。',
  },
  invariants: ['当前正文相同不能证明还是同一项决定。', '恢复预检查与最终反操作的版本条件都要成立。'],
  engineeringChecklist: ['在记录回执之前注入同文本版本升级，验证 `saved_version` 取自写结果。', '在预览通过后再调一次 `memory.touch`，确认以旧版本清理失败且新期限仍在。'],
};

export default teardown;
