import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-tool-output-media-budget',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '8bf3d7a32d5b436156c9afd929a0a9b70c5d9bc8',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '工具返回一张带说明的图和大 JSON，哪部分应该被裁掉？',
  subtitle: '对文本和结构化结果应用预算，同时保留供应商需要的内容块',
  domain: '上下文工程',
  mechanisms: ['预算分配', '历史裁剪', '协议适配'],
  scenarios: ['上下文超长'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '数据工具返回上万个字符的 JSON、图片和图片内 caption。把整个结果转成字符串截断会把媒体字节与模型可读文本一锅处理。DeerFlow 根据块类型聚合需要预算的文本，再保留原图片和可用的文件引用。',
  keyFindings: [
    "标准文本和 JSON 可以被预览替换；有 `text` 字段的图像块仍是 opaque 媒体。",
    "字面呈现为文本的 provider block 可承载替换文本，同时保留原类型与相关元数据。",
    "工具出口可以外置完整 JSON，历史中的同类输出也会在模型请求边界临时裁剪。"
  ],
  sourceFiles: [
    {
      id: 'split',
      path: 'backend/packages/harness/deerflow/agents/middlewares/tool_output_budget_middleware.py',
      symbol: '_split_budgetable_content',
      lines: [
        114,
        176
      ],
      role: '按供应商内容块类型拆预算输入'
    },
    {
      id: 'replace',
      path: 'backend/packages/harness/deerflow/agents/middlewares/tool_output_budget_middleware.py',
      symbol: '_replace_budgeted_content',
      lines: [
        179,
        212
      ],
      role: '保留媒体与 carrier 元数据的重组规则'
    },
    {
      id: 'budget',
      path: 'backend/packages/harness/deerflow/agents/middlewares/tool_output_budget_middleware.py',
      symbol: '_budget_content',
      lines: [
        719,
        752
      ],
      role: '对聚合文本使用工具阈值与外置逻辑'
    },
    {
      id: 'fresh',
      path: 'backend/tests/test_tool_output_budget_middleware.py',
      symbol: 'test_mixed_json_and_captioned_image_externalizes_without_losing_media',
      lines: [
        194,
        248
      ],
      role: '对比文件内容、原图片、caption 和预览'
    },
    {
      id: 'history',
      path: 'backend/tests/test_tool_output_budget_middleware.py',
      symbol: 'test_mixed_json_media_history_is_budgeted_before_mindie',
      lines: [
        250,
        274
      ],
      role: '旧结果的请求副本预算和原正文保留'
    }
  ],
  sections: [
    {
      heading: '预算先按结构类型划边界',
      body: [
        "混合消息中的 JSON 块先序列化，普通 `text`、`input_text` 块加入同一预算。图像和未知块作为 opaque 保留，即使字典上也有 `text: caption`。旧式纯文本与媒体的混合结果若不带 JSON，仍然走以前的直接传递行为。",
        "`text-plain` 和 `output_text` 是供应商会渲染成正文的块。有独立阈值时，只让超过阈值的块进入这次裁剪，较短的块保留。重组时把替换文本放入第一块符合条件的原类型容器，其他有元数据的同类块清空文本但保留元数据。没有可复用的容器时，新建标准文本块放在保留块前面。"
      ],
      evidence: [
        "split",
        "replace"
      ]
    },
    {
      heading: '同一个内容看看文件、ToolMessage 和出站模型输入',
      body: [
        "回归构造拥有一万字符数据的 JSON 与带说明图片，阈值设为 100。工具结果里留有“完整输出已保存”的短文本和原图，caption 仍在图块中，没有进入预览。另一个夹具读 `.tool-results` 文件，将 JSON 解析回原数据，并保留工具 artifact。",
        "对历史里已经存在的大结果，模型入口也会裁剪请求副本，把图块继续传给下一层。MindIE 的文本规范化过程最终只看到字符受限的预览文本，不渲染其中的媒体编码。图片进入哪种供应商模型以及实际能否读取，要看它自己的出站适配层。"
      ],
      evidence: [
        "budget",
        "fresh",
        "history"
      ]
    }
  ],
  verification: {
    input: '构造图块带 `text: caption`、JSON 带尾部标记的混合 ToolMessage，另把未预算版本放入历史。',
    assertion: '外置文件保留完整 JSON，重组块保留图和 caption，预览缺少图片编码。历史请求的模型可见文字变短，原消息数据仍可读取。',
    result: '静态核对固定提交的实现与测试断言，未运行上游测试。',
    limit: '只核对字符预算和假模型请求，未验证真实视觉推理、各供应商 token 计量或外置文件跨服务恢复。',
    command: 'uv run pytest tests/test_tool_output_budget_middleware.py -k \'mixed_json_media or mixed_json_and_captioned\''
  },
  invariants: [
    "含 `text` 字段的字典是否是正文载体由 provider 块类型决定。",
    "历史预算处理作用在模型请求副本，工具外置后仍以可读文件保留原 JSON。"
  ],
  engineeringChecklist: [
    "给图片加明显 caption 和伪编码，确认两者始终留在图块的相应字段。",
    "解析外置 JSON 检查尾部标记，单独核对发送给模型的预览长度。",
    "用不含 JSON 的旧式媒体混合作为边界对照。"
  ]
} satisfies SourceTeardown;
