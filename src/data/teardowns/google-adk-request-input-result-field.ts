import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-request-input-result-field',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '3510ebf4568e172024eb65eefa72d5a3301218d0',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'Google ADK 结构化答复里真有 result 字段，恢复工作流会把它错当信封剥掉吗？',
  subtitle: '拆解 `_rehydration_utils.py` 对 `FunctionResponse` 单键 `{"result": ...}` 的拆包歧义与按 Schema 回退修复。',
  domain: 'MCP与外部协议',
  mechanisms: ['协议适配', '参数校验', '断点恢复'],
  scenarios: ['审批后继续执行', '运行中断后继续'],
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '工作流用 `RequestInput(response_schema=Check)` 向用户收集结构化答复，而业务模型里正好只有一个字段叫 `result: dict[str, int]`。恢复扫描时，通用解包器看到单键 `{"result": {"k": 1}}` 会把它错当成协议信封剥掉一层，导致回填值变成 `{"k": 1}` 进而校验失败。',
  keyFindings: [
    '`_unwrap_response()` 默认把单键字典 `{"result": value}` 视为非字典值或前端文本的包装信封并剥离外层，必要时还会对字符串做 `json.loads`。',
    '在 `_reconstruct_node_states()` 中，若中断事件记录的 JSON Schema 是 `type: "object"` 且 `properties` 包含 `"result"`，会把 `response_data` 恢复为完整的 `fr.response`，避免误剥一层。',
    '为了兼容前端把整段 JSON 对象作为字符串包在 `{"result": "<json>"}` 里的旧信封形态，代码保留了一条例外：当 `fr.response["result"]` 是字符串且解析成了 `dict` 时仍执行拆包。',
  ],
  sourceFiles: [
    {
      id: 'wrap-unwrap',
      path: 'src/google/adk/workflow/utils/_rehydration_utils.py',
      symbol: '_unwrap_response',
      lines: [100, 131],
      role: '定义 `_wrap_response` 与 `_unwrap_response`：单键 `{"result": value}` 默认被剥壳并对字符串尝试 JSON 解析。',
    },
    {
      id: 'schema-guard',
      path: 'src/google/adk/workflow/utils/_rehydration_utils.py',
      symbol: '_validate_resume_response',
      lines: [400, 429],
      role: '结合中断记录的 `schema` 判断 `{"result": ...}` 究竟是业务对象本身还是文本 JSON 信封，再交给 `_validate_resume_response` 校验。',
    },
    {
      id: 'test-str-result',
      path: 'tests/unittests/workflow/utils/test_rehydration_utils.py',
      symbol: 'test_scan_keeps_object_answer_with_a_result_field',
      lines: [758, 794],
      role: '构造仅含 `result: str` 的 `Review` 模型，对照完整对象和旧信封在恢复扫描中得到预期结构。',
    },
    {
      id: 'test-obj-result',
      path: 'tests/unittests/workflow/utils/test_rehydration_utils.py',
      symbol: 'test_scan_keeps_object_answer_with_an_object_result_field',
      lines: [795, 830],
      role: '构造 `result: dict[str, int]` 的 `Check` 模型，断言 `{"result": {"k": 1}}` 原样回填而不被剥成 `{"k": 1}`。',
    },
  ],
  diagramTitle: '恢复扫描如何区分“带 result 字段的业务对象”与“旧信封”',
  diagramCaption: '先尝试通用拆包，再结合中断 Schema 决定是否还原完整 fr.response；文本型 JSON 信封作为例外继续拆包。',
  diagramSvg: `<svg viewBox="0 0 820 250" width="820" height="250" role="img" aria-label="恢复扫描区分带 result 字段的业务对象与旧信封">
  <rect x="1" y="1" width="818" height="248" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="206" height="168" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="119" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">用户 FunctionResponse</text>
  <text x="119" y="78" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">先调 _unwrap_response()</text>
  <text x="119" y="106" font-size="11.5" text-anchor="middle" fill="var(--text)">单键 {"result": v}</text>
  <text x="119" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">默认剥壳并尝试</text>
  <text x="119" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">json.loads(v)</text>

  <path d="M226 62h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M226 142h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="254" y="18" width="550" height="76" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="270" y="42" font-size="12" font-weight="700" fill="var(--accent)">Schema 为 object 且 properties 含 "result"</text>
  <text x="270" y="64" font-size="11.5" fill="var(--text)">• 非 JSON 对象字符串（如 {"result": {"k": 1}} / {"result": "ok"}）→ 还原完整 fr.response</text>
  <text x="270" y="84" font-size="11.5" fill="var(--text-secondary)">• 旧文本信封 {"result": "{\\"result\\": \\"ok\\"}"}（str 解析出 dict）→ 保持拆包后的 dict</text>

  <rect x="254" y="108" width="550" height="78" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="270" y="132" font-size="12" font-weight="700" fill="var(--accent)">其他 Schema（无 "result" 字段或非 object）</text>
  <text x="270" y="154" font-size="11.5" fill="var(--text)">沿用 _unwrap_response() 结果，再进 _validate_resume_response()</text>
  <text x="270" y="174" font-size="11.5" fill="var(--text-secondary)">校验失败抛出 WorkflowDataError</text>

  <rect x="16" y="200" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="223" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">剩余边界：若 result: str 的合法值恰好是一段 JSON 对象文本，仍会被例外条件当成旧信封拆包。</text>
</svg>`,
  sections: [
    {
      heading: '为什么协议层要用 `{"result": ...}` 包装，又在哪里撞车',
      body: [
        '在 Google ADK 的工作流中断恢复（rehydration）机制里，节点通过 `adk_request_input` 暂停等待人工输入，用户的答复以 `FunctionResponse` 写进事件流。由于 `FunctionResponse.response` 在协议类型上必须是字典，`_wrap_response()` 会把字符串、数字等非字典值包成 `{"result": value}`；Web 前端也会把用户直接敲入的文本包成 `{"result": "<text>"}` 发送。',
        '于是 `_unwrap_response()` 在恢复扫描时做了对称拆包：只要看到字典长度恰好为 1 且唯一键是 `"result"`，就取出里面的值，并在 `parse_json=True` 时对字符串尝试 `json.loads`。问题立刻在一种常见业务模型上暴露了——当工作流要求用户返回单字段对象 `{"result": "approved"}` 或 `{"result": {"k": 1}}` 时，拆包器分不清这个 `"result"` 到底是协议外壳还是业务字段，直接剥掉一层后交给 Schema 校验就会报错。',
      ],
      evidence: ['wrap-unwrap', 'schema-guard'],
    },
    {
      heading: '按 Schema 回退原字典，同时给旧文本信封留出口',
      body: [
        '固定提交 `3510ebf4` 没有改动通用 `_unwrap_response()` 的签名，而是在 `_reconstruct_node_states()` 拿到中断事件里存下来的 `schema` 之后补了一道判别：如果 `schema` 是 `type == "object"` 且 `properties` 中确实声明了 `"result"`，并且 `fr.response` 本身是 `dict`，就把 `response_data` 还原回完整的 `fr.response`。',
        '但这里不能无条件还原——如果前端把整个 JSON 对象当纯文本塞进旧信封 `{"result": "{\\"result\\": \\"ok\\"}"}`，不拆包就会把外层字符串留在字段里。因此代码加了否定条件 `not (isinstance(fr.response.get("result"), str) and isinstance(response_data, dict))`：只有当原始 `"result"` 是字符串且 `_unwrap_response()` 把它解析成了 `dict` 时，才继续使用拆包后的字典。上游单测 `test_scan_keeps_object_answer_with_a_result_field` 和 `test_scan_keeps_object_answer_with_an_object_result_field` 分别对照了 `result: str` 和 `result: dict[str, int]`，确认两者都能完整回填。',
      ],
      evidence: ['schema-guard', 'test-str-result', 'test-obj-result'],
    },
    {
      heading: '仍会踩坑的反例：当业务字符串长得像 JSON 对象',
      body: [
        '这套启发式兼容覆盖了绝大多数结构化答复，但并没有从协议层彻底消除信封和载荷的命名冲突。从第 413–416 行的条件可以直接推导出一个反例：假设业务模型是 `class Review(BaseModel): result: str`，而用户提交的真实字符串内容恰好是一段合法 JSON 对象（例如 `{"result": "{\\"note\\": 1}"}`）。',
        '此时 `fr.response.get("result")` 是 `str`，且 `_unwrap_response()` 会把它解析成 `dict`（`{"note": 1}`），正好命中旧信封例外，导致外层被剥掉、`response_data` 变成 `{"note": 1}`，随后在 `_validate_resume_response()` 校验 `Review`（缺少 `result` 字段）时抛出 `WorkflowDataError`。如果业务字段必须允许任意文本（包括 JSON 字符串），应尽量避免在同构信封协议里把唯一字段命名为保留键，或在协议层显式带版本/信封标记。',
      ],
      evidence: ['schema-guard'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `google-adk` 依赖运行 pytest；结论基于固定提交 `3510ebf4` 的 `_rehydration_utils.py` 与 `test_rehydration_utils.py` 静态核对，未覆盖 `anyOf` / `oneOf` 等复合 JSON Schema 或其他客户端输入协议形态。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `3510ebf4` 的 `test_rehydration_utils.py`：使用 `Review(result: str)` 与 `Check(result: dict[str, int])` 两个 Schema，分别输入 `{"result": {"k": 1}}` 与同名普通字段/旧信封样本执行 `_reconstruct_node_states`。',
    assertion:
      '对 `Check`，`resolved_responses["interrupt-1"]` 保留完整字典 `{"result": {"k": 1}}` 而非 `{"k": 1}`；对 `Review`，同名对象答复和旧文本 JSON 信封均按预期回填。',
    result:
      '本轮未在本地安装 `google-adk` 依赖运行 pytest；结论基于固定提交 `3510ebf4568e172024eb65eefa72d5a3301218d0` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 4 条引用路径、行号与符号文本。',
    limit:
      '未执行本地 pytest；未覆盖 `$ref` / `anyOf` 等未在顶层 `properties` 出现 `"result"` 的 Schema，以及 `result: str` 恰好填入 JSON 对象字符串的边界反例。',
    command:
      '在 adk-python 仓库根目录安装测试依赖后运行：pytest -q tests/unittests/workflow/utils/test_rehydration_utils.py -k "with_a_result_field or with_an_object_result_field"',
  },
  invariants: [
    '顶层 `schema` 为 `type: "object"` 且 `properties` 含 `"result"` 时，非文本信封形态的 `fr.response` 不被剥离外层 `"result"`。',
    '前端以 `{"result": "<json-object-str>"}` 传来的旧文本信封在解析出 `dict` 时仍保持拆包兼容。',
    '无论是否拆包，只要中断事件带有 `schema`，最终结果都必须通过 `_validate_resume_response()`，失败则抛出 `WorkflowDataError`。',
  ],
  codeExcerpts: [
    {
      title: '结合 Schema 区分业务字段与旧信封',
      lang: 'python',
      code: `response_data = _unwrap_response(fr.response, parse_json=not expects_text)
if (
    schema_is_object_with_result_prop(schema)
    and isinstance(fr.response, dict)
    and not (isinstance(fr.response.get("result"), str) and isinstance(response_data, dict))
):
    response_data = fr.response  # 还原完整业务对象，防止误剥一层`,
      caption: '本站伪代码，概括 `_reconstruct_node_states()` 在保留旧信封兼容性的同时避免误剥同名 `result` 字段的判断逻辑。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: '3510ebf',
      url: 'https://github.com/google/adk-python/commit/3510ebf4568e172024eb65eefa72d5a3301218d0',
      change: '在工作流中断恢复扫描中结合 JSON Schema 判断 `{"result": ...}`，防止含 `result` 属性的结构化答复被通用拆包器误剥一层。',
    },
  ],
  engineeringChecklist: [
    '协议层需要把标量包进固定信封键（如 `result`、`data`、`value`）时，用显式信封标记字段（如 `__envelope__: true`）区分外壳与业务载荷，避免靠单键形状猜测。',
    '若只能做向后兼容启发式判断，务必对照测试“同名标量字段”“同名嵌套对象字段”以及“标量字段里正好塞了 JSON 字符串”三类边界。',
    '把拆包与 Schema 校验绑在同一入口，避免一处拆包、另一处不拆包造成状态回填不一致。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'memory-and-long-running'],
  relatedArticleIds: ['google-adk-launch', 'google-adk-context-architecture'],
};

export default teardown;
