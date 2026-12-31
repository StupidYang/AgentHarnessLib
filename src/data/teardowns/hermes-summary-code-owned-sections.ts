import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-summary-code-owned-sections',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "compaction",
  commitSha: "d9e2da4380fa3c2d5db4eb029c306a18daab38f1",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Hermes 再次压缩会话时，谁来重建恢复材料？",
  subtitle: "让模型续写摘要正文，让程序保管有上限的原话、索引和恢复提示",
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '历史裁剪', '预算分配'],
  scenarios: ['上下文超长', '历史重复或丢失'],
  difficulty: "进阶",
  readMinutes: 4,
  oneLiner: "第 2 次压缩接到的输入已经有摘要。若旧索引被模型照抄，再由程序附上一份，几轮下来容易把压缩预算耗在重复的附录上，还可能埋掉用户刚发的纠正。",
  keyFindings: [
    "旧摘要正文单独受输入配额约束，余量留给本轮历史。",
    "同一组恢复材料由代码剥离、合并、限额和重建。",
    "解析时按真实段落边界识别摘要包装，保住混在同行的用户输入。"
  ],
  sourceFiles: [
    {
      id: "share",
      path: "agent/compaction/summary.py",
      symbol: "_PREVIOUS_SUMMARY_INPUT_SHARE",
      lines: [174, 176],
      role: "约束上一轮摘要最多占用一半字符预算"
    },
    {
      id: "budget",
      path: "agent/compaction/summary.py",
      symbol: "_bounded_previous_summary",
      lines: [
        1076,
        1097
      ],
      role: "旧摘要剪裁与输入额度"
    },
    {
      id: "rebuild",
      path: "agent/compaction/summary.py",
      symbol: "_augment_summary_lean",
      lines: [
        1107,
        1122
      ],
      role: "附录去重后重新构造"
    },
    {
      id: "repeated",
      path: "tests/agent/compaction/test_summary_snowball_properties.py",
      symbol: "test_compress_rounds_commit_one_bounded_copy_of_each_section",
      lines: [
        172,
        207
      ],
      role: "多轮限额和开场原话测试"
    },
    {
      id: "marker",
      commitSha: "6b281d9d9fccdfd4aa5c88f6179c98dbd93139b4",
      path: "session_rules/summary_markers.py",
      symbol: "live_text_start",
      lines: [
        29,
        55
      ],
      role: "按标记定位活文本"
    },
    {
      id: "quote",
      commitSha: "6b281d9d9fccdfd4aa5c88f6179c98dbd93139b4",
      path: "tests/agent/compaction/test_turn_continuity_properties.py",
      symbol: "test_an_ask_quoted_inside_a_steer_still_counts_as_missing",
      lines: [
        268,
        277
      ],
      role: "纠正中引用开场原话"
    },
    {
      id: "merged",
      commitSha: "6b281d9d9fccdfd4aa5c88f6179c98dbd93139b4",
      path: "tests/agent/compaction/test_turn_continuity_properties.py",
      symbol: "test_a_second_pass_keeps_an_ask_the_summary_was_merged_into",
      lines: [
        301,
        318
      ],
      role: "合并摘要后的第二轮压缩"
    }
  ],
  sections: [
    {
      heading: "把摘要正文与恢复材料分开",
      body: [
        "上一轮摘要已经带锚点、用户原话与恢复提示，整份送给模型会逐轮挤掉正文预算。Lean 路径先去掉由代码生成的段落，再把剩下的内容纳入预算。模型返回后再去掉同类段落，使用旧锚点和本轮真实消息重建，并根据 session_search 是否可用写恢复提示。测试让模型故意带上伪造旧引文，压缩多轮后每个标题只有一份，伪造内容被清走，最初的用户简报和锚点仍保留。",
        "这里还有一个容易漏掉的细节。`_bounded_previous_summary` 限制旧正文最多使用一半输入字符预算，`_turns_input_cap` 扣掉的却是实际保留长度。假设总上限是 10,000 个字符，旧正文剪裁后只占 2,000，新消息就有 8,000 可用。旧摘要和新消息没有各自固定的一半名额。"
      ],
      evidence: [
        "share", "budget",
        "rebuild",
        "repeated"
      ]
    },
    {
      heading: "摘要与原话可能位于同一条消息",
      body: [
        "后续版本读取摘要与活消息合并后的文本。用户可以在纠正里写“刚才说整理合同，现在先列例外”，引用并不等于原始请求仍存在。恢复时按完整请求单元判断，并从真正的标记处读出第一轮已合并进同一行的请求。测试断言最早请求刚好出现一次，而且同一行里的开头请求与后续纠正都保留原来的顺序。"
      ],
      evidence: [
        "marker",
        "quote",
        "merged"
      ]
    }
  ],
  verification: {
    input: "多轮压缩，摘要器回显旧段落。另构造内嵌引用和已与摘要合并的用户请求。",
    assertion: "产生的历史中各代码段只有一份，保住开场任务与旧索引，第二轮压缩仍留有应执行的请求。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "针对 Lean 历史与固定测试形状静态核对。摘要正文的语义充分性仍由模型输出决定。"
  },
  invariants: [
    "把恢复材料的提取、合并、截断交给同一套代码。",
    "对正文额度与附录额度分别设限。",
    "测试复压、回显、正文引用标记和合并摘要的行。"
  ],
  engineeringChecklist: [
    "压缩十轮后，索引段是否仍只有一份？",
    "下一轮用户在纠正里引用旧指令时，系统能否区分引用与待执行文本？"
  ]
};

export default article;
