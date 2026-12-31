import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-db-rebuilt-image-compaction',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "compaction",
  commitSha: "cc83fe1dde2ff18e9b8e006110c0079b5f2580fb",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "压缩时看到的是文本，为什么模型请求里仍带六张截图？",
  subtitle: "存档中的回放提示也要参与图片窗口淘汰",
  domain: '上下文工程',
  mechanisms: ['历史裁剪', '预算分配', '协议适配'],
  scenarios: ['上下文超长'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "Hermes 从数据库重建历史后，工具结果看上去是文本。其截图标记会在组装模型请求时重新挂回图片。压缩必须算上这种延迟重建的载荷，否则缩短后的请求仍会发送旧图。",
  keyFindings: [
    "工具图可能在内容数组、工具多模态包装和可还原的文本行中。",
    "淘汰时替换可还原标记，同时清除过期请求内容副本。",
    "测试在真正的请求数据里数图片，先从 6 降到 3，再用历史切窗保留最后一张。"
  ],
  sourceFiles: [
    {
      id: "rewrite",
      path: "agent/compaction/media.py",
      symbol: "_strip_images_from_tool_msg",
      lines: [
        113,
        150
      ],
      role: "识别存档文本标记并切断重新挂图的数据链"
    },
    {
      id: "retire",
      path: "agent/compaction/media.py",
      symbol: "_retire_stale_tool_result_images",
      lines: [
        153,
        174
      ],
      role: "逆序淘汰工具结果图片并保留指定窗口"
    },
    {
      id: "window",
      path: "agent/compaction/media.py",
      symbol: "_strip_historical_media",
      lines: [
        232,
        273
      ],
      role: "选择切窗中的最新用户／工具图片和暂时保留区域"
    },
    {
      id: "replay",
      path: "tests/agent/test_vision_tool_image_replay.py",
      symbol: "test_next_turn_repeats_every_tool_image_byte_identical",
      lines: [
        58,
        77
      ],
      role: "对照现场历史及持久化重建后的模型请求"
    },
    {
      id: "checks",
      path: "tests/agent/test_vision_tool_image_replay.py",
      symbol: "test_compaction_retires_tool_images_of_a_rebuilt_history",
      lines: [
        80,
        115
      ],
      role: "检查压缩前后图数量和供应商路由能力"
    }
  ],
  sections: [
    {
      heading: "从数据库读出来的字数低估了请求体",
      body: [
        "工具返回截图后，保存在历史中的文本带有可重新挂图的提示。恢复后模型发送路径能用它构造多模态内容。原回归将十二个工具结果落入临时数据库，对照相同追问，内存和重建历史得到的请求一致。因此压缩决定该保留多少图时，必须检查文本里可还原的部分。"
      ],
      evidence: [
        "rewrite",
        "replay"
      ]
    },
    {
      heading: "沿着六张截图看两次淘汰",
      body: [
        "一般工具图清理由新到旧保留指定数量的含图工具消息，待处理轮指定的索引可例外保留。旧文本中的截图标记替换为占位，已构造的 `api_content` 副本清掉，下一次组包才不会补回旧图。测试的六张旧图先丢前三张。历史媒体切窗再保留最后一张工具图，因此同一请求构造器依次观察到 `6 → 3 → 1`。"
      ],
      evidence: [
        "rewrite",
        "retire",
        "window",
        "checks"
      ]
    },
    {
      heading: "以线路输出为准核对这个现象",
      body: [
        "回归换到明确拒收工具图的模型路由，带截图提示的历史得到不含 base64 的请求。这个对照说明，同一存储行可能因模型路由和压缩决定产生不同的发送内容。要验证压缩实际减掉什么，应在相同路由下检查载荷，而非只数存储中的文字或消息数。"
      ],
      evidence: [
        "checks"
      ]
    }
  ],
  verification: {
    input: "用可回放截图提示构造 6 条工具结果，逐次组装原始请求、保留最新 3 条请求及历史媒体切窗请求。",
    assertion: "序列化请求中的 base64, 次数为 6、3、1，最后一张来自最新工具结果，拒绝工具图的路由则为零。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "只核请求数据组装、未发真实模型请求，未测 token 计费、视觉质量或磁盘回收。"
  },
  invariants: [
    "重新挂图所需的存储提示也属于压缩时可裁剪的工具图载荷。",
    "工具消息中图被替换时，旧的 API 内容副本需要同步清除。"
  ],
  engineeringChecklist: [
    "为内存中的多模态结果和 DB 恢复出的文本结果各建压缩样本。",
    "在请求构造器出口数实际图片，确认被换成占位的旧工具图不会复现。",
    "用拒绝工具图的模型路由作对照，避免把线路过滤错算进压缩收益。"
  ]
};

export default article;
