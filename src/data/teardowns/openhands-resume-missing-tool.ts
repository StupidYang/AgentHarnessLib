import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openhands-resume-missing-tool',
  repo: 'OpenHands/software-agent-sdk',
  repoUrl: 'https://github.com/OpenHands/software-agent-sdk',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'fb3ed3877cff804f0bd8444b2180fc88d9b29cbe',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'OpenHands 历史系统提示引用了已删除的工具类，旧会话还能恢复吗？',
  subtitle: '拆解 `SystemPromptEvent` 的包装校验器：如何在不篡改磁盘日志的前提下跳过失效工具定义，又不把错误扩展到任意损坏事件。',
  domain: '会话与持久化',
  mechanisms: ['参数校验', '断点恢复'],
  scenarios: ['运行中断后继续', '工具不可用'],
  difficulty: '入门',
  readMinutes: 6,
  oneLiner:
    '旧版 Agent 升级后删掉了一个自定义工具类 `QaGoneTool`，但上周持久化的会话首条 `SystemPromptEvent` 里还记录着它的 `kind`。如果 Pydantic 反序列化整个 `tools` 列表时直接报 `ValidationError`，整段会话因为读不出系统提示而无法恢复。',
  keyFindings: [
    '`SystemPromptEvent` 在 `tools` 字段挂了 `mode="wrap"` 校验器 `_skip_unloadable_stored_tools`：全量校验成功直接返回，失败后仅当输入是 `list[dict]`（持久化 JSON 形态）才降级为逐项校验。',
    '逐项校验遇到无法解析的工具定义时只记 warning 并从加载结果中略过，其余可解析工具和原始 `SystemPromptEvent.id` 原样保留，磁盘上的历史事件文件不会被改写。',
    '该降级只保证历史系统提示可读，不等于把已删除工具当成可调用：恢复后真正发给模型的工具列表来自当前存活的 Agent 实例；而且非 `list[dict]` 或其他事件类型的损坏仍会正常报错。',
  ],
  sourceFiles: [
    {
      id: 'wrap-validator',
      path: 'openhands-sdk/openhands/sdk/event/llm_convertible/system.py',
      symbol: '_skip_unloadable_stored_tools',
      lines: [53, 86],
      role: '在 `tools` 字段反序列化失败时，仅对 `list[dict]` 降级为逐项校验，略过无法加载的工具并记录 warning。',
    },
    {
      id: 'to-llm-msg',
      path: 'openhands-sdk/openhands/sdk/event/llm_convertible/system.py',
      symbol: 'to_llm_message',
      lines: [117, 130],
      role: '展示 `SystemPromptEvent` 转成模型消息时只发送 `system_prompt` 与 `dynamic_context`，不把历史 `tools` 快照直接当作当前工具集。',
    },
    {
      id: 'test-unknown-tool',
      path: 'tests/sdk/conversation/local/test_resume_damaged_event_file.py',
      symbol: 'test_conversation_resumes_when_stored_system_prompt_names_unknown_tool',
      lines: [84, 118],
      role: '往落盘的 `SystemPromptEvent` 注入已删除类名 `QaGoneTool`，验证恢复后保留原事件 ID 与其余合法工具，并能继续完成新一轮对话。',
    },
  ],
  diagramTitle: 'SystemPromptEvent.tools 反序列化降级路径',
  diagramCaption: '正常路径零额外循环；只有持久化 JSON 列表中的坏工具项会被局部剔除，类型完全错乱的输入仍会抛出 ValidationError。',
  diagramSvg: `<svg viewBox="0 0 820 246" width="820" height="246" role="img" aria-label="SystemPromptEvent.tools 反序列化降级路径">
  <rect x="1" y="1" width="818" height="244" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="196" height="164" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="114" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">读取历史首条事件</text>
  <text x="114" y="78" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">event-00000.json</text>
  <text x="114" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">tools 含合法工具 +</text>
  <text x="114" y="128" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--text)">kind: "QaGoneTool"</text>
  <text x="114" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">先尝试 handler(value)</text>

  <path d="M216 100h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="244" y="18" width="224" height="164" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="356" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">捕获 ValidationError</text>
  <text x="356" y="80" font-size="11.5" text-anchor="middle" fill="var(--text)">检查是否为 list[dict]</text>
  <text x="356" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">否 → 原样 re-raise</text>
  <text x="356" y="136" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">是 → 逐项调用 handler([item])</text>
  <text x="356" y="162" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">单条失败仅记 warning</text>

  <path d="M472 100h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="500" y="18" width="304" height="164" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="652" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">恢复结果与边界</text>
  <text x="652" y="78" font-size="11.5" text-anchor="middle" fill="var(--text)">保留原 SystemPromptEvent.id</text>
  <text x="652" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">prompt.tools 仅含仍可解析的工具</text>
  <text x="652" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不改写磁盘文件 · 不复活已删工具</text>
  <text x="652" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">新回合可继续发送并到达 FINISHED</text>

  <rect x="16" y="196" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="219" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">该降级只针对 SystemPromptEvent.tools 列表项，不能外推为任意损坏事件或缺失 Action 类都可无损恢复。</text>
</svg>`,
  sections: [
    {
      heading: '为什么删掉一个自定义工具，会让整段旧会话恢复不了',
      body: [
        '在 OpenHands SDK 里，会话启动时落盘的第一条事件 `SystemPromptEvent` 不只记录系统提示文本，还会把当时提供给 Agent 的工具清单存进 `tools: list[ToolDefinition]`。由于 `ToolDefinition` 依赖具体的工具类（通过 `kind` 字段做多态反序列化），一旦升级后某个自定义工具模块被移除，Pydantic 对整个 `tools` 列表的校验就会失败。',
        '如果这条 `SystemPromptEvent` 读不出来，会话恢复就会误以为“系统提示丢失”，要么直接报错中断恢复，要么被迫重新生成一条替代系统提示从而破坏原有事件序列 ID。而实际上，历史 `SystemPromptEvent.tools` 只是当年启动时的记录；从 `to_llm_message()` 可以看到，发给模型的系统消息只包含 `system_prompt` 和 `dynamic_context`，恢复后真正给模型调用的工具集来自当前运行的 Agent 实例。',
      ],
      evidence: ['wrap-validator', 'to-llm-msg'],
    },
    {
      heading: '怎么局部放行“失效工具”，又不把其他类型错误一并吞掉',
      body: [
        '固定提交 `fb3ed387` 在 `SystemPromptEvent` 上加了一个 `mode="wrap"` 的字段校验器 `_skip_unloadable_stored_tools()`。先走正常快路径 `handler(value)`；只有在抛出 `ValidationError` 时才进入降级逻辑，并且第一件事是检查 `isinstance(value, list) and all(isinstance(item, dict) for item in value)`——如果传入的根本不是持久化 JSON 反序列化出来的字典列表（比如字段损坏成字符串或代码里传了非法内存对象），直接重新抛出异常，不做静默吞错。',
        '确认是字典列表后，校验器逐条调用 `handler([item])`。合法项拼进返回列表，报错项则提取首个错误原因写一条 `logger.warning` 后跳过。上游测试 `test_conversation_resumes_when_stored_system_prompt_names_unknown_tool` 构造了精确对照：先把正常会话落盘，再往首条 `SystemPromptEvent` 的 `tools` 里追加一条 `kind: "QaGoneTool"` 的伪造工具并重新打开会话。恢复后首条事件依然是原 ID 的 `SystemPromptEvent`，`prompt.tools` 恰好等于原本还能解析的那批工具，接着发第二轮消息可以正常跑到 `FINISHED`。',
      ],
      evidence: ['wrap-validator', 'test-unknown-tool'],
    },
    {
      heading: '这套容错的边界在哪里',
      body: [
        '第一，跳过失效工具只是为了读出历史系统提示，不会把已删除的工具变成可调用状态，也不会去修改磁盘上的历史 JSON 文件。如果旧会话后续的历史消息里本来就调用过那个已删除的工具，或者模型看到历史文本后再次尝试调用它，仍需由当前 Agent 的工具路由层按“未知工具”拒绝。',
        '第二，不要把这个机制外推成“所有损坏事件都能自动恢复”。`_skip_unloadable_stored_tools()` 只作用于 `SystemPromptEvent.tools` 中的字典元素；如果损坏的是必填字段 `system_prompt`、非法 JSON 语法，或是其他事件类型里引用了已删除的 `Action` 类，走的是完全不同的事件存储容错路径，不在本校验器的覆盖范围内。',
      ],
      evidence: ['wrap-validator', 'test-unknown-tool'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `openhands-sdk` 依赖运行 pytest，结论基于对固定提交 `fb3ed387` 的 `system.py` 与 `test_resume_damaged_event_file.py` 静态核对，未覆盖历史 `ActionEvent` 引用已删除类或真实模型多轮续跑场景。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `fb3ed387` 的 `test_conversation_resumes_when_stored_system_prompt_names_unknown_tool`：先跑一轮正常本地会话落盘，再往首条 `SystemPromptEvent` 的 `tools` 追加 `{"kind": "QaGoneTool", ...}` 后重新打开会话并发送第二轮消息。',
    assertion:
      '恢复后 `events[0]` 仍为原 ID 的 `SystemPromptEvent`，`prompt.tools` 仅包含原合法工具（不含 `QaGoneTool`），第二轮运行结束状态为 `FINISHED` 且保留先前全部事件 ID。',
    result:
      '本轮未在本地安装 `openhands-sdk` 依赖运行 pytest；结论基于固定提交 `fb3ed3877cff804f0bd8444b2180fc88d9b29cbe` 源码与测试文件的静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit:
      '未执行本地 pytest，也未验证历史 `ActionEvent` / `ObservationEvent` 引用已删除类、或 `system_prompt` 本身字段损坏时的恢复行为。',
    command:
      '在 software-agent-sdk 仓库根目录安装开发依赖后运行：uv run pytest -q tests/sdk/conversation/local/test_resume_damaged_event_file.py -k unknown_tool',
  },
  invariants: [
    '正常情况下 `_skip_unloadable_stored_tools` 直接返回 `handler(value)`，不改变合法工具列表的校验行为。',
    '仅当失败输入满足 `list[dict]` 时才逐项跳过无法加载的工具，非字典列表形态的 `ValidationError` 原样上抛。',
    '跳过失效工具时不改写磁盘事件文件，也不保留已删除工具为可调用定义。',
  ],
  codeExcerpts: [
    {
      title: '仅对持久化字典列表做逐项降级校验',
      lang: 'python',
      code: `@field_validator("tools", mode="wrap")
@classmethod
def skip_unloadable_tools(cls, value, handler):
    try:
        return handler(value)
    except ValidationError:
        if not isinstance(value, list) or not all(isinstance(x, dict) for x in value):
            raise  # 非持久化列表形态不吞错
    kept = []
    for item in value:
        try:
            kept.extend(handler([item]))
        except ValidationError:
            logger.warning("skip missing tool kind=%r", item.get("kind"))
    return kept`,
      caption: '本站伪代码，展示 `SystemPromptEvent` 在不破坏快路径与类型安全的前提下跳过失效历史工具定义。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: 'fb3ed38',
      url: 'https://github.com/OpenHands/software-agent-sdk/commit/fb3ed3877cff804f0bd8444b2180fc88d9b29cbe',
      change: '为 `SystemPromptEvent.tools` 增加包装校验器，使引用已删除工具类的历史系统提示仍可恢复并略过失效项。',
    },
  ],
  engineeringChecklist: [
    '持久化会话事件里如果夹带了多态插件/工具定义，区分“仅用于历史展示的快照”和“当前运行时的可执行注册表”，不要让已卸载插件卡死旧会话读取。',
    '写反序列化降级时先限定输入形态（如 `list[dict]`），避免把代码传参错误和历史 schema 漂移一起吞掉。',
    '恢复旧会话后，确保发给模型的工具声明来自当前进程注册表，而非直接复用历史事件里的工具列表。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'tools-and-mcp'],
  relatedArticleIds: ['anthropic-long-running-harnesses', 'anthropic-writing-tools'],
};

export default teardown;
