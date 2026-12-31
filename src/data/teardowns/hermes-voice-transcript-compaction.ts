import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-voice-transcript-compaction',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "compaction",
  commitSha: "3100e5a64311078763c5db224b470c5523601118",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "压缩语音对话时，怎么留下用户真正说过的话？",
  subtitle: "对齐相邻语音窗口并分辨运行时插入的续写提示",
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '幂等与去重', '结果校验'],
  scenarios: ['历史重复或丢失', '上下文超长'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "用户的语音消息正文只有“是”，前面的通话却明确要求预算低于两千美元。历史压缩需要看见真正的约束，同时不能把重叠字幕或系统续写提醒当作用户说了第二遍。",
  keyFindings: [
    "摘要和本地兜底均可提取语音中的用户约束，答复格式提示排除。",
    "滚动语音窗口只消除相邻且至少两行的重合，单独重复的一句仍可保留。",
    "运行时 nudge 可以容忍尾括号截断，用户附加的真实文字需要保留。"
  ],
  sourceFiles: [
    {
      id: "voice-envelope-replay",
      commitSha: "a5e89165878806671c76962287db195c469dae09",
      path: "agent/message_metadata.py",
      symbol: "replay_metadata_fields",
      lines: [220, 230],
      role: "保留语音用户行自己的转写字段供压缩读取。",
    },
    {
      id: "voice-envelope-test",
      commitSha: "a5e89165878806671c76962287db195c469dae09",
      path: "tests/agent/test_compaction_voice_transcript.py",
      symbol: "_hud_surface_note",
      lines: [82, 98],
      role: "排队语音、键盘输入和内部回合不共享转写。",
    },
    {
      id: "quote",
      path: "agent/context_compressor.py",
      symbol: "_build_verbatim_user_section",
      lines: [
        815,
        842
      ],
      role: "逐条挑选真实用户文本并在字符预算内引用"
    },
    {
      id: "extract",
      path: "agent/context_compressor.py",
      symbol: "_fallback_anchors",
      lines: [
        3134,
        3174
      ],
      role: "摘要和本地兜底各自使用的输入入口"
    },
    {
      id: "example",
      path: "tests/agent/test_compaction_voice_transcript.py",
      symbol: "test_summary_input_and_fallback_see_the_spoken_constraints",
      lines: [
        8,
        33
      ],
      role: "确认语音约束进入摘要／兜底且助手转写不入用户原话"
    },
    {
      id: "merge",
      commitSha: "b854b8c2a64431c9e3ffb153e5575f62531189d3",
      path: "session_rules/turns.py",
      symbol: "_merge_voice_windows",
      lines: [
        819,
        855
      ],
      role: "按相邻窗口的两行以上重叠合并语音"
    },
    {
      id: "window",
      commitSha: "b854b8c2a64431c9e3ffb153e5575f62531189d3",
      path: "tests/agent/test_compaction_voice_transcript.py",
      symbol: "merged_batch_display_metadata",
      lines: [
        99,
        128
      ],
      role: "相邻窗口和有意义的一行重复"
    },
    {
      id: "shape",
      commitSha: "78ad0a05d1da5280d87a7be15770fae61e53e9b0",
      path: "session_rules/turns.py",
      symbol: "LENGTH_CONTINUATION_NUDGE",
      lines: [
        242,
        250
      ],
      role: "完整块接受尾端没有闭合但不允许嵌套括号"
    },
    {
      id: "classify",
      commitSha: "78ad0a05d1da5280d87a7be15770fae61e53e9b0",
      path: "agent/compaction/_scaffolding.py",
      symbol: "is_user_role_scaffolding",
      lines: [
        69,
        97
      ],
      role: "单一 provenance 来源和旧环境回退"
    },
    {
      id: "contrast",
      commitSha: "78ad0a05d1da5280d87a7be15770fae61e53e9b0",
      path: "tests/agent/compaction/test_user_scaffolding_classifier_parity.py",
      symbol: "test_words_typed_after_a_quoted_nudge_keep_the_row_a_person",
      lines: [
        93,
        114
      ],
      role: "用户追问、合并和重开括号反例"
    },
    {
      id: "rolling",
      commitSha: "c46d79406d72614503b40f3f1c350cb9dc991aac",
      path: "tests/agent/compaction/test_folded_helpers_rolling_update.py",
      symbol: "test_scaffolding_beside_a_cached_pre_provenance_turns_still_rejects_every_nudge",
      lines: [
        162,
        207
      ],
      role: "缓存旧分类器仍保持用户与运行时区别"
    }
  ],
  sections: [
    {
      heading: "保留这句“是”背后的预算",
      body: [
        "夹具给用户消息正文“yes”，在语音上下文中写有出发日期与预算。固定版在摘要串行化和 fallback 用户请求提取里都能保留“under two thousand dollars”。原话区域选真人行，测试确认相同语音滚动字幕只出现一次，语音助手复述没有被引用成用户的话。另一版本在回放时保留单条消息自己的转写元数据。排队的语音请求保有“靠过道”的字幕，后来的键盘输入不带这个字段。即使会话里有陈旧的语音上下文，不含语音封包的内部回合也不会继承。"
      ],
      evidence: [
        "quote",
        "extract",
        "example",
        "voice-envelope-replay",
        "voice-envelope-test"
      ]
    },
    {
      heading: "重叠字幕与刻意重复不是同一个事件",
      body: [
        "后续实现处理多个滚动窗口时按提交顺序连接，只用前一个窗口的后缀与本窗前缀寻找重合。至少两行重合才消除。于是用户在相邻转写中都带着同两句约束时可归并，两次独立说 yes 的情形仍保留两句。若有一个空窗口，匹配清零，再出现的同一句不会跨空白历史被吞掉。"
      ],
      evidence: [
        "merge",
        "window"
      ]
    },
    {
      heading: "先确认内容来自用户还是运行时",
      body: [
        "截断后系统可生成一个专门的续写提示。分类器按整块匹配，允许它没有最终闭括号。如果用户引用这个提示再写自己的问题，或内容出现重新打开的括号，测试保留真实问题。滚动更新的夹具替换为旧版的 `turns` 模块，压缩仍有独立的兼容回退，拒收裸续写提醒却保留用户尾文。这条来源判断与字幕重合仍是独立阶段。"
      ],
      evidence: [
        "shape",
        "classify",
        "contrast",
        "rolling"
      ]
    }
  ],
  verification: {
    input: "短正文配较长语音约束，再构造相邻重合、单行重复和用户引用续写提醒的历史。",
    assertion: "摘要与兜底都含预算约束，窗口重叠消除按相邻规则，真正的用户尾文不被当作提示丢弃。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "不同版本的合成语音文字与固定字符串测试。未运行真实转写、摘要模型或语音输入。"
  },
  invariants: [
    "用户正文不必等于这轮已记录的全部说话内容。",
    "字幕重合和内部生成内容需要独立判断。"
  ],
  engineeringChecklist: [
    "对照 API 组包、原话区域和兜底锚点放入的真实用户句子。",
    "给相邻窗口一行、两行和非相邻重复，核对留下哪些句子。",
    "在提示闭括号后附加一段用户问题，验证所有读取入口一致保留。"
  ]
};

export default article;
