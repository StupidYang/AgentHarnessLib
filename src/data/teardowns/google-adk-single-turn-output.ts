import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-single-turn-output',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'c8d13ae90bc9dde43efb6c6b04b44d8aff31acb7',
  analyzedDate: '2026.12',
  sortOrder: 20261216,
  title: 'Google ADK 工作流单轮节点先收到思考片段，为什么不能马上写空答案？',
  subtitle: '拆解 `_llm_agent_wrapper.py` 的 `process_llm_agent_output`：过滤纯思考/空事件、放行可见媒体，并用 `model_copy` 防浅拷贝串改。',
  domain: '执行循环',
  mechanisms: ['结果校验', '状态机'],
  scenarios: ['流式输出不完整', '判断任务是否完成'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    '在推理模型驱动的 `single_turn` 工作流节点里，模型往往先产出一条只有 `thought=True` 的事件，随后才产出真正答案或触发工具调用。如果节点一看到无正文文本的模型事件就把 `event.output` 和 `output_key` 写成空字符串，要么会覆盖后续真实结果，要么会在流式浅复制对象上把 `message_as_output=True` 污染给后续 chunk。',
  keyFindings: [
    '`process_llm_agent_output()`（`_llm_agent_wrapper.py` L454-503）先跳过带工具调用、partial 或非 model 角色事件，再用 `not p.thought` 提取可见文本；在无 `output_schema` 且 `text` 为空时，进一步检查是否存在非 thought 的 `inline_data` 或 `file_data` 媒体载荷——若也没有，直接 `return`，绝不把纯思考或空事件写成空答案。',
    '标记 `message_as_output=True` 时，采用 `event.node_info = event.node_info.model_copy(update={"message_as_output": True})` 而不是原地修改属性，因为 `base_llm_flow` 会在流式分片间浅复用同一个 `model_response_event`，原地修改会污染后续分片。',
    '单测 `test_single_turn_thought_before_skip_summarization_preserves_output_key` 及其前一条测试验证：先产出 `thought=True` 思考事件、再产出最终文本或工具 `skip_summarization` 时，`output_key` 保留真实答案而不被空思考覆盖。',
  ],
  sourceFiles: [
    {
      id: 'adk-process-node-output',
      path: 'src/google/adk/workflow/_llm_agent_wrapper.py',
      symbol: 'process_llm_agent_output',
      lines: [454, 503],
      role: '过滤纯思考/空事件、保留非思考媒体载荷、写入 `output_key` 并通过 `node_info.model_copy` 避免流式浅复制串改。',
    },
    {
      id: 'test-adk-thought-output',
      path: 'tests/unittests/workflow/test_llm_agent_as_node.py',
      symbol: 'test_single_turn_thought_before_skip_summarization_preserves_output_key',
      lines: [4082, 4135],
      role: '对照“先思考再出最终文本”与“先思考再触发 `skip_summarization` 工具”，确认思考事件不写空答案、不覆盖 `output_key`。',
    },
  ],
  diagramTitle: 'Google ADK single_turn 节点输出契约：可见输出准入与不可变 node_info 更新',
  diagramCaption: '纯思考与空事件在入口直接跳过；只有可见文本或非思考媒体才会落成节点输出，且不原地篡改共享 node_info。',
  diagramSvg: `<svg viewBox="0 0 820 242" width="820" height="242" role="img" aria-label="Google ADK single_turn 节点输出过滤流程">
  <rect x="1" y="1" width="818" height="240" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="188" height="146" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="112" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">收到 model 事件</text>
  <text x="112" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">排除 function_call /</text>
  <text x="112" y="106" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">partial / 非 model</text>
  <text x="112" y="132" font-size="11.5" text-anchor="middle" fill="var(--text)">过滤掉 part.thought</text>

  <path d="M210 64h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M210 132h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="242" y="24" width="560" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="258" y="46" font-size="12" font-weight="700" fill="var(--accent)">无可见文本且无非思考媒体（纯思考 / 空内容 / 纯代码执行）</text>
  <text x="258" y="68" font-size="11.5" fill="var(--text-secondary)">直接 return：不写 event.output，不污染 state_delta[output_key]</text>

  <rect x="242" y="100" width="560" height="70" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="258" y="122" font-size="12" font-weight="700" fill="var(--accent)">含可见文本 或 非思考 inline_data / file_data</text>
  <text x="258" y="142" font-size="11.5" fill="var(--text-secondary)">写入 event.output 与 output_key（若配置）</text>
  <text x="258" y="160" font-size="11.5" fill="var(--text-secondary)">event.node_info = event.node_info.model_copy(update={"message_as_output": True})</text>

  <rect x="18" y="186" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="209" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">注意：带 output_schema 的路径走 validate_schema 分支，未在本文全量覆盖其全部校验边界。</text>
</svg>`,
  sections: [
    {
      heading: '为什么把 `thought=True` 当成“空文本答案”会毁掉工作流下游',
      body: [
        '在推理模型普及之后，一次模型回复常常拆成多个事件：第一条事件只有 `Part(text="planning...", thought=True)`，第二条才是真正面向用户的 `"Final answer."` 或工具调用。如果工作流节点对每条 model 事件都无条件提取非思考文本并直接赋值 `event.output = ""`，不仅会把下游消费者提前喂进空答案，还会把 `ctx.actions.state_delta[agent.output_key]` 覆盖成空串。',
        '`process_llm_agent_output()`（`_llm_agent_wrapper.py` L467-482）专门拦住这类非可见事件：剔除 `p.thought` 后如果 `text` 为空且没有配置 `output_schema`，会再检查是否存在非思考的媒体片段（`inline_data` 或 `file_data`）；两者都没有就直接 `return`，既不写 `event.output`，也不动 `state_delta[output_key]`。',
      ],
      evidence: ['adk-process-node-output', 'test-adk-thought-output'],
    },
    {
      heading: '为什么标记 `message_as_output` 必须用 `model_copy` 而不是原地赋值',
      body: [
        '源码 L495-502 揭示了一个非常隐蔽的流式 Bug：底层 `base_llm_flow` 在流式分片之间通过浅拷贝（shallow `model_copy`）复用同一个 `model_response_event` 及其内部的 `node_info` 对象。如果直接写 `event.node_info.message_as_output = True`，就会顺着共享引用把后续 `partial` 分片也标成 `message_as_output=True` 且 `event.output=None`。',
        '改为 `event.node_info = event.node_info.model_copy(update={"message_as_output": True})` 后，只在当前最终事件上替换出新的 `node_info` 实例，彻底断开了流式分片间的状态串改。',
      ],
      evidence: ['adk-process-node-output'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `google-adk` 依赖运行 pytest，也未展开覆盖带 `output_schema` 的全部 JSON Schema 校验路径；结论基于固定提交 `c8d13ae9` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `c8d13ae9` 的 `_llm_agent_wrapper.py` 与 `test_llm_agent_as_node.py`：依次喂入 `thought=True` 思考事件与最终文本/`skip_summarization` 事件。',
    assertion:
      '纯思考/空内容事件不写入 `event.output` 与 `output_key`；可见文本或非思考媒体正常产出；`node_info` 通过 `model_copy` 不可变更新防浅拷贝污染。',
    result:
      '本轮未在本地安装 `google-adk` 依赖运行 pytest；结论基于固定提交 `c8d13ae90bc9dde43efb6c6b04b44d8aff31acb7` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未覆盖带 `output_schema` 的异常输入和复杂多模态附件组合。',
    command:
      '在 adk-python 仓库安装测试依赖后运行：pytest -q tests/unittests/workflow/test_llm_agent_as_node.py -k "thought"',
  },
  invariants: [
    '无 `output_schema` 时，只有含非思考可见文本或非思考媒体（`inline_data`/`file_data`）的最终 model 事件才能写入 `event.output` 与 `output_key`。',
    '更新流式事件上的嵌套元对象（如 `node_info`）必须使用不可变复制（`model_copy`），禁止原地修改共享引用。',
  ],
  codeExcerpts: [
    {
      title: '过滤纯思考事件并不可变标记输出节点信息',
      lang: 'python',
      code: `text = "".join(p.text for p in parts if p.text and not p.thought)
if not agent.output_schema and not text:
    if not any(not p.thought and (p.inline_data or p.file_data) for p in parts):
        return  # 纯思考或空事件直接跳过，不写空答案
event.output = text
event.node_info = event.node_info.model_copy(update={"message_as_output": True})`,
      caption: '本站伪代码，提炼 `process_llm_agent_output()` 保护工作流输出契约的两个关键判断。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.16',
      ref: 'c8d13ae',
      url: 'https://github.com/google/adk-python/commit/c8d13ae90bc9dde43efb6c6b04b44d8aff31acb7',
      change: '在 `process_llm_agent_output()` 中跳过纯思考/空模型事件、保留非思考媒体输出，并改用 `node_info.model_copy` 消除流式浅复制串改。',
    },
  ],
  engineeringChecklist: [
    '接入带 reasoning/thought 片段的模型时，所有下游输出提取和 `output_key` 落盘都必须先过滤 `part.thought`，且对纯思考事件直接短路返回。',
    '不要忘了检查非文本的可见媒体（`inline_data`/`file_data`），避免把纯图片/音频回答误杀为空事件。',
    '在流式事件管道里修改嵌套 Pydantic 子对象前，先确认上游是否做了浅 `model_copy` 复用。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'context-engineering'],
  relatedArticleIds: ['google-adk-context-architecture'],
};

export default teardown;
