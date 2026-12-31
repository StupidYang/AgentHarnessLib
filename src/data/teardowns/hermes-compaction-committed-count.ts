import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-compaction-committed-count',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "compaction",
  commitSha: "3f42e3cc713236f7c79b5122cdf85cef5bc3d258",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "历史切换后，哪些运行时数据需要重建",
  subtitle: "压缩计数跟随提交，读取去重跟随所用历史，仪表等新用量",
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '并发控制', '幂等与去重'],
  scenarios: ['并发写入冲突', '上下文超长'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "连接重启或者抢占另一客户端的压缩结果时，三份状态可能仍落在旧历史上：压缩计数、已读文件索引、上次模型用量。它们各由不同事件更新。",
  keyFindings: [
    "压缩次数只有在会话提交成功后持久化，失败尝试回滚。",
    "改用另一写入者已压缩的历史后，清理读文件去重状态。",
    "历史切换后暂时隐藏旧请求占用，收到新用量再展示。"
  ],
  sourceFiles: [
    {
      id: "persist-count",
      path: "agent/compaction/conversation_compression.py",
      symbol: "_persist_compression_count",
      lines: [
        142,
        158
      ],
      role: "恢复和持久化计数"
    },
    {
      id: "count-fence",
      path: "agent/compaction/conversation_compression.py",
      symbol: "_restore_compression_count",
      lines: [
        1260,
        1285
      ],
      role: "提交竞态恢复快照"
    },
    {
      id: "count-tests",
      path: "tests/agent/compaction/test_phase2_a2_modes_persistence.py",
      symbol: "test_a_commit_a_concurrent_writer_defeats_stores_nothing",
      lines: [
        248,
        295
      ],
      role: "保存和拒绝保存的回归"
    },
    {
      id: "rebind",
      path: "tests/agent/compaction/test_phase2_a2_modes_persistence.py",
      symbol: "test_same_session_rebind_keeps_a_higher_memory_count_and_heals_the_row",
      lines: [
        97,
        128
      ],
      role: "重绑定和父子会话延续代码"
    },
    {
      id: "adopted",
      commitSha: "f1cdfad934c7f7cf70281e07a262c35e32db6f5d",
      path: "agent/compaction/conversation_compression.py",
      symbol: "_forget_reads_if_adopted",
      lines: [
        1513,
        1517
      ],
      role: "采纳历史才清去重"
    },
    {
      id: "history-test",
      commitSha: "f1cdfad934c7f7cf70281e07a262c35e32db6f5d",
      path: "tests/agent/test_compression_stale_held_history.py",
      symbol: "test_the_committed_history_is_taken_only_when_every_row_of_the_turn_is_in_it",
      lines: [
        267,
        310
      ],
      role: "按完整 turn 采纳提交历史"
    },
    {
      id: "display",
      commitSha: "50da777769822d5a003e4086cd058902b662ea28",
      path: "agent/compaction/ui/display.py",
      symbol: "engine_snapshot",
      lines: [
        1267,
        1307
      ],
      role: "等待真实用量时的显示快照"
    },
    {
      id: "usage-test",
      commitSha: "50da777769822d5a003e4086cd058902b662ea28",
      path: "tests/agent/compaction/test_phase2_b_downstream_facts.py",
      symbol: "test_a_compaction_never_leaves_the_pre_compaction_figure_on_any_meter",
      lines: [
        54,
        77
      ],
      role: "仪表隐藏旧用量并恢复"
    }
  ],
  sections: [
    {
      heading: "压缩尝试先经历提交判决",
      body: [
        "摘要已经生成并将次数从 0 加到 1，但真正改写历史以前，另一个 Worker 拿走压缩锁。测试要求沿用原历史，内存和持久计数都留在 0。成功提交的对照缩短当前历史，内存和持久计数同时为 1，重建 Agent 后仍为 1。另一个夹具让会话重绑定同一 ID，已有可靠计数更高时会保留它并补齐存储。"
      ],
      evidence: [
        "persist-count",
        "count-fence",
        "count-tests",
        "rebind"
      ]
    },
    {
      heading: "去重只对当前能看到的历史成立",
      body: [
        "一个 Read 已返回文件，重复读取可以略去已知正文。但另一客户端提交压缩后，正文可能离开模型窗。当前回合先检查候选历史是否仍完整包含它的所有行；缺一行就沿用旧历史，保留当前去重。只有真的改用外部提交历史时才按新消息列表清理读取记录，以便后来取得完整文件内容。"
      ],
      evidence: [
        "adopted",
        "history-test"
      ]
    },
    {
      heading: "恢复仪表需要新请求的用量",
      body: [
        "另一版本在等新模型用量时继续保留窗口大小和压缩次数，usage_fields 暂时为空，因为上一份输入占用属于旧历史。第一次真实用量回来后才恢复显示，展示的占用不超过当前窗口。该状态可与模型明确返回 0 token 的情况区分。"
      ],
      evidence: [
        "display",
        "usage-test"
      ]
    }
  ],
  verification: {
    input: "压缩存盘时并发写入，重新绑定会话，接管压缩历史，以及等待下一笔用量期间读取仪表。",
    assertion: "拒绝提交不入账，自动恢复要包含 turn 里的各行，旧上下文读数被抑制，新真实读数可见。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "计数、去重、仪表分别按固定版本核对，未验证任意引擎或多宿主界面。"
  },
  invariants: [
    "给计数定义明确的提交点与回滚快照。",
    "让去重的作用域跟实际可见的工具历史一致。",
    "在界面区分零占用与暂未获得新测量。"
  ],
  engineeringChecklist: [
    "失去写入权的一次压缩会计入下次提交吗？",
    "接管别人写入的历史后，模型能否重读已被摘要替换的文件结果？",
    "压缩后和首笔新用量抵达前，用户看到的是什么？"
  ]
};

export default article;
