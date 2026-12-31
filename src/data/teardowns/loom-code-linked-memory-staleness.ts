import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'loom-code-linked-memory-staleness',
  repo: 'ClickHouse/loom',
  repoUrl: 'https://github.com/ClickHouse/loom',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'abf49c32804db201819f50b1b1d1978aa29d3377',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '代码过时的记忆，什么时候该提醒，什么时候该修',
  subtitle: 'Loom 把问答引用与链接维护拆成两种权限和预算',
  domain: '记忆系统',
  mechanisms: ['版本校验', '记忆更新', '预算分配'],
  scenarios: ['记忆过期或串用'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '代码索引已经更新而记忆仍提到旧符号时，Loom 先让问答看见漂移，再让后台依据链接和预算判断是否修正文案。',
  keyFindings: ['问答仅向合成阶段提供可读取链接的过时提醒。', '后台先确认链接对应当前记忆，再按可修订范围和判断预算推进，未完成的记录继续排队。'],
  sourceFiles: [
    {
      id: 'note',
      path: 'server/memory/app/code_grounding.py',
      symbol: '_annotate_stale_code_memories',
      lines: [597, 654],
      role: '从强候选读取可见链接并产出提示',
    },
    {
      id: 'rename',
      path: 'tests/unit/test_memory_code_staleness.py',
      symbol: 'test_two_renames_name_what_the_memory_was_written_against',
      lines: [98, 192],
      role: '更名与同名记忆测试',
    },
    {
      id: 'worker',
      path: 'server/memory/app/code_link_policy.py',
      symbol: 'apply_policies',
      lines: [56, 128],
      role: '处理待判链接和版本状态',
    },
    {
      id: 'mark',
      path: 'tests/unit/test_memory_code_links.py',
      symbol: 'test_only_revise_judges_and_every_other_policy_just_clears_the_mark',
      lines: [252, 273],
      role: '默认和标记策略',
    },
    {
      id: 'request',
      path: 'tests/unit/test_memory_code_links.py',
      symbol: 'test_a_recheck_in_a_callers_request_revises_no_text_and_leaves_it_due',
      lines: [437, 451],
      role: '前台重查不触发修订',
    },
    {
      id: 'budget',
      path: 'tests/unit/test_memory_code_links.py',
      symbol: 'test_revise_suggests_within_the_budget_and_the_rest_stays_due',
      lines: [507, 532],
      role: '判断预算与推迟',
    },
  ],
  sections: [
    {
      heading: '先把记忆写作时的代码位置带到答复里',
      body: [
        '一条记忆写着 `n::fetch_rows`，代码经过中间一次改名后变成 `n::retrieve_rows`。Loom 生成 `code:staleness` 候选时沿链接基准提到写入时的旧符号和当前地址。中间名称没有写入那条记忆，测试要求它不出现在提醒里。',
        '前八条候选中的外部记忆才参与注记；补读链接时只接受主体可读命名空间。另一个用户恰好有同名记忆，或者链接表补读失败，都可能使提示缺席。因此助手既能在有警告时优先引用当前代码，也应允许缺席时仍存有过时风险。',
      ],
      evidence: ['note', 'rename'],
    },
    {
      heading: '后台以写作时的内容为基准，再消耗修订预算',
      body: [
        '维护遍历先按当前头的输入哈希归属链接。旧版残留可以销掉，已提交但还未发布到读侧的头需要等待。随后前台重查即使识别到移动也把待修项留给后台。后台修订可用时先试确定性的链接更名，再对当前链接调用命名空间策略。',
        '两条 `changed` 链接遇到 `REVISE` 且预算只有 1，第一条得到建议，第二条保留待处理。默认和 `FLAG` 的夹具不使用判断模型。给 Agent 的即时提醒解决证据选择，后台的排队与修订控制写入责任和成本。',
      ],
      evidence: ['worker', 'mark', 'request', 'budget'],
    },
  ],
  verification: {
    input: '两个连续重命名，另一个用户有同名记忆，后台同时面对两条改动和 1 次判断预算。',
    assertion: '提醒给出写入时符号和当前地址；另一个用户的连接状态不会借给当前记忆；尚未判断的链接仍待处理。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核对迁移、同名隔离、调用方重查与后台判断预算断言。',
    limit: '仅覆盖注记和维护夹具，未实测发布队列吞吐、模型建议质量或完整答复。',
  },
  invariants: ['答复注记和持久化维护分别归属于各自的入口。', '维护只在链接与内容版本对齐后处理其判断状态。'],
  engineeringChecklist: ['给一条记忆造两次连续更名，检查摘要采用写作时版本。', '让前台重查执行并断言无修订；让后台判断预算为一，确认其余待处理不丢失。', '为受限代码命名空间和未发布的新记忆头各留一个反例。'],
};

export default teardown;
