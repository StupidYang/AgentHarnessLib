import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'opencode-loop-tool-finalization',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '132d6f2c89a03baac107f17e240f3aad705c5ed2',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'OpenCode 已经收到合法工具参数，什么情况下会真正派发？',
  subtitle: '低层循环检查派发资格，会话 runner 另检查输出是否真实存在',
  difficulty: '进阶',
  readMinutes: 8,
  oneLiner: '同一个模型流可能在输出 `read_file` 的合法参数以后才发 length，也可能声称 tool-calls 结束，却没有交付任何调用。若 Agent 只在见到合法 JSON 时派发，前者会误执行；若只用结束标签确认正常回合，后者会留下空白回复。',
  keyFindings: [
    '低层工具循环只在 stop 和 tool-calls 终态为本地调用准备派发候选，已有工具参数不足以通过。',
    '合法结束但参数无效时，可以给该调用回传参数错误，维持历史成对。',
    '会话中没有可见内容的 stop 与 tool-calls 都可能进入 EmptyResponse，续写预算来自存储历史。',
  ],
  sourceFiles: [
    {
      id: 'dispatch-eligibility',
      path: 'packages/ai/src/protocols/shared.ts',
      symbol: 'canFinalizeTools',
      lines: [580, 592],
      role: '低层共同规则限定允许完成工具调用的原因',
    },
    {
      id: 'candidate-calls',
      path: 'packages/ai/src/loop.ts',
      symbol: 'pendingCalls',
      lines: [20, 45],
      role: '先过滤终止原因和 providerExecuted，再为坏输入保留配对',
    },
    {
      id: 'paired-history',
      path: 'packages/ai/src/loop.ts',
      symbol: 'stepMessages',
      lines: [47, 70],
      role: 'append assistant 与按原 ID 配对的工具结果',
    },
    {
      id: 'normal-finish-test',
      path: 'packages/ai/test/loop.test.ts',
      symbol: 'runs tool calls and sends the full assistant turn back to the model',
      lines: [38, 69],
      role: '相同读文件参数在正常终态下产生结果，并进入下一步模型历史',
    },
    {
      id: 'rejected-finish-tests',
      path: 'packages/ai/test/loop.test.ts',
      symbol: 'stops at the output token limit',
      lines: [208, 245],
      role: 'length、过滤和未知结束各自保留 finish 且无工具结果',
    },
    {
      id: 'bad-argument-test',
      path: 'packages/ai/test/loop.test.ts',
      symbol: 'sends unparseable tool input back',
      lines: [178, 205],
      role: '正常结束后的坏输入补错，再产生成功调用与最终文本',
    },
    {
      id: 'empty-outcome',
      path: 'packages/core/src/session/runner/step.ts',
      symbol: 'hasVisibleOutput',
      lines: [418, 427],
      role: '会话结算时按结束原因和用户可见输出识别空响应',
      commitSha: '7a892a11de97f9a2db8b9b3c63c5974ca91b0cd0',
    },
    {
      id: 'empty-retry',
      path: 'packages/core/src/session/runner/llm.ts',
      symbol: 'continueEmptyResponse',
      lines: [509, 531],
      role: '看持久历史的尾部并限制空响应续写',
      commitSha: '7a892a11de97f9a2db8b9b3c63c5974ca91b0cd0',
    },
    {
      id: 'empty-step-test',
      path: 'packages/core/test/session-step.test.ts',
      symbol: 'Outcome.EmptyResponse',
      lines: [926, 1014],
      role: 'reasoning-only、空 tool-calls、含已执行 hosted 结果三种对照',
      commitSha: '7a892a11de97f9a2db8b9b3c63c5974ca91b0cd0',
    },
  ],
  sections: [
    {
      heading: '结束原因给派发设置一道前置条件',
      body: [
        '给低层 ai.loop 一份已解码的 read_file 调用。pendingCalls 先检查聚合响应的 finish.reason，仅在 stop 或 tool-calls 时收集候选，并排除 providerExecuted 的调用。如果流最后因为 length、content-filter 或 unknown 停止，即使前面已形成一个可解析的工具对象，也不应从它派发本地动作。',
        '正常 tool-calls 的回归用同样的 `read_file({ path: "a.txt" })` 返回 `hello`，并在第二次模型请求中保留原调用及结果。截断与过滤、未知终态的回归各自只有一次模型请求，没有工具结果。长度夹具额外夹入一条无法解析的调用，证明已经完整形成的那条也不发出结果。派发次数本身仍适合用独立计数器复核。',
        '正常终态后遇到无法解析的参数，实现给原 call ID 构造一个空对象的配对调用，并回传 `Invalid tool arguments`。夹具的第二次请求看见该错误，随后模型发出一条新的有效调用，第三次给出最终文本。',
      ],
      evidence: [
        'dispatch-eligibility',
        'candidate-calls',
        'paired-history',
        'normal-finish-test',
        'rejected-finish-tests',
        'bad-argument-test',
      ],
    },
    {
      heading: '会话 runner 还要查这一轮到底产出了什么',
      body: [
        '另一个版本的 session runner 在模型流和工具状态结算后检查可见输出。reasoning-only 的 stop 没有可见输出，完全没有调用的 tool-calls 也一样，返回 EmptyResponse。夹具中的 hosted web_search 带真实 tool result，即使结果 JSON 是空列表，也作为 Completed 结束。',
        'EmptyResponse 的上层续写会读取现有会话记录。它只看最后三条 user 或 assistant 消息。当三条都是无可见内容的 stop 或 tool-calls，报 empty-response。否则追加一条合成提示并分配新的 assistant 消息 ID。在连续空响应时这给前两次续写一个有限机会；新用户输入或有效回答把这段连续空输出打断。两个版本的判断处在不同层，测试没有把低层循环和会话续写一并运行。',
      ],
      evidence: [
        'empty-outcome',
        'empty-retry',
        'empty-step-test',
      ],
    },
  ],
  verification: {
    input: '固定已解析参数只改 finish；另比较 reasoning-only stop、空 tool-calls 与真实 hosted result。',
    assertion: '低层正常 tool-calls 会带回原 ID 的工具结果。长度、过滤和未知终态均只有一个模型请求且无工具结果。会话层遇无可见输出的 stop 或 tool-calls 返回 EmptyResponse，带已执行 hosted 结果则 Completed。',
    result: '仅静态核对两个固定提交实现和回归断言。未执行工具，也未运行上游模型测试。',
    limit: 'runner 的三条尾部预算来自源码条件；所引 Step 测试断言单次分支，未跑整轮重试或真实 provider。',
  },
  invariants: [
    '有效输入字段和已完成的模型流都不足以替代派发资格检查。',
    '有 hosted 工具的已执行结果可以使回复具有可见输出，哪怕 JSON 结果本身为空列表。',
  ],
  engineeringChecklist: [
    '在实际 dispatcher 前挂调用计数，用同一个有效工具输入比较 stop、length 和过滤三种终态。',
    '给会话历史连放三个无可见响应，再加入一条用户消息作为边界对照。',
    '断言正常终态下坏参数的回传仍带原 call ID，且错误处理没有执行工具。',
  ],
};

export default article;
