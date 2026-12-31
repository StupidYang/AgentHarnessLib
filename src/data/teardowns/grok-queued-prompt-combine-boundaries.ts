import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'grok-queued-prompt-combine-boundaries',
  repo: 'xai-org/grok-build',
  repoUrl: 'https://github.com/xai-org/grok-build',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '2bdd1d6a6369de0e8c68132ea4539e9abd9e14a8',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '多人改待执行提示时，队列怎样避免先跑旧文本',
  subtitle: 'Grok Build ACP 的合并、编辑与清理语义',
  domain: '任务调度',
  mechanisms: ['队列调度', '并发控制', '身份绑定'],
  scenarios: ['任务排队与阻塞', '并发写入冲突'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: 'ACP 多客户端可以在 Agent 忙时排入、编辑和组合提示，队列需要同时解释执行载荷、原始所有者、合并后的应答。',
  keyFindings: ['合并只折叠满足条件的连续前缀并送出明确的移除回执。', '编辑锁护住待写文本，改完同步执行内容与客户端投影，原所有者保留。'],
  sourceFiles: [
    {
      id: 'combine',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_impl/prompt_queue.rs',
      symbol: 'combine_front_pending_inputs',
      lines: [1072, 1146],
      role: '筛选连续前缀并解决被合并应答',
    },
    {
      id: 'tests',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_tests/prompt_queue_actor_tests.rs',
      symbol: 'combine_front_stops_at_bash',
      lines: [76, 215],
      role: '同一所有者的合并回执，以及保护项、命令、展开技能和编辑锁边界',
    },
    {
      id: 'reorder',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_impl/prompt_queue.rs',
      symbol: 'handle_clear_queue',
      lines: [904, 985],
      role: '保护运行与内部行、按 owner 清理',
    },
    {
      id: 'edit',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_impl/prompt_queue.rs',
      symbol: 'handle_edit_queued_prompt',
      lines: [987, 1069],
      role: '执行编辑、元数据和锁',
    },
    {
      id: 'edited',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_tests/prompt_queue_actor_tests.rs',
      symbol: 'edit_queued_prompt_replaces_text_and_bumps_version',
      lines: [455, 539],
      role: '所有权、版本、真实执行和编辑锁',
    },
    {
      id: 'override',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_tests/prompt_queue_actor_tests.rs',
      symbol: 'combine_front_stops_at_a_per_turn_override_follower',
      lines: [230, 275],
      role: '保有独立回合配置的前项和后项均单独执行',
    },
    {
      id: 'mutation-tests',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_tests/prompt_queue_actor_tests.rs',
      symbol: 'clear_queue_is_owner_scoped',
      lines: [342, 454],
      role: '保护行、按所有者清空、删除回执',
    },
  ],
  sections: [
    {
      heading: '第二条提示并进第一条，客户端仍收到完成回执',
      body: [
        '两条排队的同类普通提示连在一起，Actor 通过约束算出可合并的前缀，将文字追加到领头输入。第二条原先单独等待的请求完成为 `RemovedFromQueue`，消费侧依据提升通知恢复组合文本。队列里出现 bash、系统保护项或正被编辑的行，组合前缀便在边界停下。',
        '文本最终只进入领头回合的模型输入，被吸收的请求得到可区分的完成结果。携带本轮工具覆盖配置的输入必须单独执行。测试把覆盖项放在第二行，前缀在它前面停住；再把覆盖项放第一行，它也不吸收后续输入。否则合并会使独立回合的工具配置丢失或影响其他输入。',
        '实现的可合并资格里没有 owner 条件。合并回执用例的普通提示来自同一 owner；清空测试才让两个 owner 交错入队。在被吸收行已完成后，队列操作测试验收的是当前仍在队列里的行。',
      ],
      evidence: ['combine', 'tests', 'override'],
    },
    {
      heading: '编辑人、所有者和真正执行的内容各得其位',
      body: [
        'Alice 排入一条提示，Bob 提交编辑。测试检查版本升为 1、编辑人是 Bob、所有者仍是 Alice，实际发送给 Agent 的提示块换成新文案，发送给 UI 的队列投影也一致。编辑时的 hold 使队列推进等到新文本落下，提交编辑后在锁内撤销 hold。',
        '`clear_queue(owner=Alice)` 匹配原所有者，测试清理 A 后仍留下 B 的提示。保护行在删除、编辑、重排和清空后仍保持原槽位或继续存在；普通行显式删除则给原等待方发 `RemovedFromQueue`。这些断言与编辑人可以不同于所有者共同解释了为什么 Bob 的修改不会让 Bob 获得清空 Alice 输入的权限。',
      ],
      evidence: ['reorder', 'edit', 'edited', 'mutation-tests'],
    },
  ],
  verification: {
    input: 'Alice 从一个 ACP 客户端排队，Bob 编辑，同一队列中有另一个普通提示及 bash，等待中的输入可能被合并。',
    assertion: '编辑后内容、投影及版本一致，所有者稳定；bash 或回合覆盖项截断合并；保护行抗普通变更，按 owner 清空仅清该 owner；被吸收或显式删除的请求收到明确完成。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核读合并边界、应答归属和编辑对投影及执行块的断言。',
    limit: '测试使用 Actor 队列夹具，未运行多个真实 ACP 客户端或文本无缝渲染。',
  },
  invariants: ['等待中的提示要么保持队列行和应答，要么按移除协议完成。', '编辑持有者、原所有者和执行权按队列各自的约束处理。'],
  engineeringChecklist: ['在编辑写入前推进队列，检查是否读取滞后的提示文本。', '为 bash、保护行、编辑锁和回合覆盖项构造合并边界。', '对交错的两个 owner 验证清理结果，再核对各条提示的完成回执。'],
};

export default teardown;
