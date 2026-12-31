import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'pydantic-lambda-failed-step-effects',
  repo: 'pydantic/pydantic-ai',
  repoUrl: 'https://github.com/pydantic/pydantic-ai',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '67c52fa7a982e6d0b19c27919c0a5b6227a496f1',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'Pydantic AI 的 Lambda 步骤失败后，已入队的输入怎样重放？',
  subtitle: '失败检查点携带框架内效果，同时恢复业务看到的错误类型',
  domain: '会话与持久化',
  mechanisms: ['检查点', '事件重放', '结果校验'],
  scenarios: ['运行中断后继续', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '工具先入队一条后续输入并发出进度事件，随后抛出 RuntimeError。运行器选择恢复时，第一次执行与从 journal 继续的那次都应看到这两个效果。',
  keyFindings: [
    '失败检查点同时保存原错误类型和步骤入队、发出的可序列化效果。',
    '重放从 journal 取出失败记录，恢复钩子仍看到原错误对应的 StepError。',
    '自定义 serdes、按类型决策的错误、过大的效果有明确排除路径。',
  ],
  sourceFiles: [
    {
      id: 'run-step',
      path: 'src/pydantic_ai_harness/pydantic_ai_harness/aws_lambda/_operation_backend.py',
      symbol: '_run_unit_step',
      lines: [116, 181],
      role: '区分普通步骤与模型请求，读回失败日志并还原 StepError。',
    },
    {
      id: 'checkpoint',
      path: 'src/pydantic_ai_harness/pydantic_ai_harness/aws_lambda/_operation_backend.py',
      symbol: '_failed_unit_side_effects_in_data',
      lines: [184, 258],
      role: '对可携带效果打包，按类别、配置和长度选择是否记录。',
    },
    {
      id: 'retry',
      path: 'src/pydantic_ai_harness/pydantic_ai_harness/aws_lambda/_operation_backend.py',
      symbol: '_looking_through_failed_units',
      lines: [273, 305],
      role: '检查记录身份与载荷；重试策略仍拿工具原异常。',
    },
    {
      id: 'replay',
      path: 'tests/harness/aws_lambda/test_failed_step_side_effects.py',
      symbol: 'test_a_recovered_run_gets_them_on_the_first_run_and_on_a_replay',
      lines: [93, 161],
      role: '构造工具效果和原异常，用真实 SDK 错误往返与 fake journal 对照。',
    },
    {
      id: 'opt-out',
      path: 'tests/harness/aws_lambda/test_failed_step_side_effects.py',
      symbol: 'test_a_step_with_its_own_serdes_drops_them',
      lines: [196, 232],
      role: '超限和自定义 serdes 路径都只留下普通失败记录。',
    },
  ],
  sections: [
    {
      heading: '一次失败里有两样要保存',
      body: [
        '工具 act 收到 go，调用 enqueue 放入后续输入，再通过 emit 发布 5 秒进度，最后抛 flaky。若检查点只留失败类型和消息，恢复工具错误可以继续，但重放时工具不再执行，下一轮输入和进度也就无从重建。普通步骤的后端会在满足条件时以内部错误包装本次步骤的效果，把原错误类型和 JSON 载荷随失败检查点保存。模型请求错误走其单独分支。',
      ],
      evidence: [
        'run-step',
        'checkpoint',
        'replay',
      ],
    },
    {
      heading: '从失败检查点回来，错误还要像原来的错误',
      body: [
        '重试策略在第一次失败时依然接收 RuntimeError。步骤失败落盘后，后端只在 SDK 错误类型精确匹配内部包装且 JSON 通过载荷类型校验时复原效果，再构造 StepError，把效果附在这个错误上供框架交付。恢复钩子收到 StepError，其 error_type 为 RuntimeError，消息为 flaky，公开 data 字段为空。',
        '回归先用 fake 上下文执行一次，再把第一次的操作记录交给第二个上下文。第二次 invoked 为空，两次请求历史都包含 go 和补送输入，观察器累计收到两次 5 秒进度。这个计数正好表明，每次运行都会交付恢复后的框架事件，跨调用消费者若写数据库，仍有自己的幂等责任。',
      ],
      evidence: [
        'run-step',
        'retry',
        'replay',
      ],
    },
    {
      heading: '密文策略与日志大小都能改变结果',
      body: [
        '失败携带依赖 SDK 能持久化错误 data。配置自定义 serdes 时，失败 data 会绕过该序列化器，代码因此省略这份载荷。整个编码后 JSON 超过 32×1024 字符也只记录原失败。两个对照的模型历史都只有 go，SDK 检查点不含恢复载荷。超限用例另断言首次执行已经观察到一次实时进度，丢失的是后续可重放数据。',
      ],
      evidence: [
        'run-step',
        'checkpoint',
        'opt-out',
      ],
    },
  ],
  verification: {
    input: '工具先 enqueue 与 emit，再抛 RuntimeError(\'flaky\')，对照首次执行、journal replay、自定义 serdes 和超限。',
    assertion: '首次与重放均交付输入和进度，第二次 invoked 为空。重试策略收到 RuntimeError，恢复钩子收到 error_type 为 RuntimeError 的 StepError。自定义序列化与超限都省略恢复载荷。',
    result: '仅静态核对固定版本源码与 fake journal 回归断言，未本地执行。',
    limit: '未连接 AWS Lambda。没有覆盖外部副作用去重、多个调用方跨进程并发与 SDK 日志配额。',
  },
  invariants: [
    '打包条件不满足时，工具仍按原错误失败。',
    'journal replay 若恢复效果，可以递交同样的框架事件而不重跑工具。',
  ],
  engineeringChecklist: [
    '在工具入口和事件消费者分别计数，区分 replay 不重跑工具与事件可以再次被消费。',
    '注入自定义 serdes 和超限内容，检查错误日志公开字段及后续输入是否缺席。',
  ],
};

export default teardown;
