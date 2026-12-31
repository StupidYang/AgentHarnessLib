import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'opencode-tool-metadata-json-settlement',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '99ba3b9f95e19907a32a5cb897a7a35335d1753f',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '工具已经返回，坏 metadata 为什么不该把调用留在运行中？',
  subtitle: '将工具结果的数据契约与进度、失败事件的附加字段分开',
  domain: '工具调用',
  mechanisms: ['参数校验', '结果校验', '状态机'],
  scenarios: ['工具参数或结果异常', '判断任务是否完成'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner: '插件返回了一条正文和一份带循环引用的 metadata。工具确实执行过，但会话事件若无法编码，就可能永远没有成功或失败记录。OpenCode 让结果达到可持久化边界以前就决定怎么结算，对实时进度和失败附加信息采用更宽松的处理。',
  keyFindings: [
    '成功结果的元数据先规整普通对象与数组，然后通过 JSON schema。循环、BigInt 和抛异常的 getter 可成为受控 Tool.Error。',
    '进度 metadata 只影响展示，非法更新不发布；失败事件必须继续落下错误并去掉无法编码的附加字段。',
    'execute.after hook 可以修改结果，返回给会话前再次通过同一个 metadata 边界。',
  ],
  sourceFiles: [
    {
      id: 'result-contract',
      path: 'packages/core/src/tool/runtime.ts',
      symbol: 'settle',
      lines: [66, 86],
      role: '有无明确 output schema 都会验证 result metadata',
    },
    {
      id: 'metadata-codec',
      path: 'packages/core/src/tool/runtime.ts',
      symbol: 'jsonMetadata',
      lines: [88, 125],
      role: '祖先循环检测、undefined 正规化与 JSON record 校验',
    },
    {
      id: 'bad-result-test',
      path: 'packages/core/test/tool-execute.test.ts',
      symbol: 'result metadata is stored as JSON',
      lines: [262, 289],
      role: '对象缺值剔除、数组 null 和 BigInt 失败的对照',
    },
    {
      id: 'cycle-getter-test',
      path: 'packages/core/test/tool-execute.test.ts',
      symbol: 'cyclic metadata and throwing getters',
      lines: [291, 312],
      role: '异常读取和循环路径作为 Tool.Error 返回',
    },
    {
      id: 'progress-settlement',
      path: 'packages/core/src/session/runner/publish-stream-event.ts',
      symbol: 'const progress',
      lines: [604, 618],
      role: '展示元数据无法变成 JSON 时跳过更新',
    },
    {
      id: 'failure-settlement',
      path: 'packages/core/src/session/runner/publish-stream-event.ts',
      symbol: 'const failTool',
      lines: [396, 415],
      role: '从失败快照剔除无法规整的 metadata 并发布失败',
    },
    {
      id: 'after-hook',
      path: 'packages/core/src/tool.ts',
      symbol: 'afterMetadata',
      lines: [279, 308],
      role: 'hook 修改完成后重新规整成功结果元数据',
    },
    {
      id: 'failed-event-test',
      path: 'packages/core/test/session-runner-tool-events.test.ts',
      symbol: 'cyclic progress and error metadata',
      lines: [391, 401],
      role: '在进度和失败同时注入循环对象，并断言终态事件确实发布',
    },
  ],
  sections: [
    {
      heading: '成功结果带哪些可持久化的数据',
      body: [
        '在结果为空或正文来自字符串的工具上，试着附加 metadata={advisor:{model:\'x/y\',question:undefined},list:[1,undefined]}。对象的未定义字段可以省略，数组中的位置仍需保留，因此编码成 null。处理只遍历普通对象和数组，沿祖先链检查循环引用，最后通过 JSON record 解码。结果失败时，工具边界把它包装为 Tool.Error。',
        '对照测试把 count 换成 BigInt，或者把 metadata 指回自己，又或者令 getter 在枚举时抛错。这几个问题都发生在插件返回之后。`jsonMetadata` 用 Result 捕获检查和读取过程中抛出的错误，`encodeMetadata` 再把不能规整的值变成工具失败。这里允许的值由当前 schema 决定，不能当作可以任意执行 JS 对象的序列化工具。',
      ],
      evidence: [
        'result-contract',
        'metadata-codec',
        'bad-result-test',
        'cycle-getter-test',
      ],
    },
    {
      heading: '进度可丢，失败事件仍需发布',
      body: [
        '同一个循环对象若从进度回调传入，检查失败就忽略这一条进度。工具失败时，发布层把调用标为已结算，清掉实时展示状态，规整附加 metadata 后继续发送 Tool.Failed。测试捕获的是发布事件。没有 Tool.Progress，最后仍有 session.tool.failed.2，且数据不带这份 metadata。',
        '另一个入口是结果 after hook。它可在此前已规整的结果上增删字段，成功路径在 hook 后再次调用 encodeMetadata；否则只规整执行器返回值会漏掉插件新增的数据。本文的 after hook 判断来自实现。两个测试夹具分别覆盖直接执行和 publisher 行为。',
      ],
      evidence: [
        'progress-settlement',
        'failure-settlement',
        'after-hook',
        'failed-event-test',
      ],
    },
  ],
  verification: {
    input: '直接工具 result 输入含 undefined、BigInt、cycle 和抛错 getter；会话 publisher 已有运行调用，传入循环的进度和失败附件。',
    assertion: '对象删除 undefined，数组中的 undefined 变为 null。非法成功结果成为 Tool.Error，坏进度不发出，Tool.Failed 仍发布且无该 metadata。',
    result: '仅静态核对固定版工具和事件实现与回归断言，未运行上游测试。',
    limit: '未测试任意对象类型、真实插件运行环境或事件存储本身失败的行为。After hook 路径来自源码。',
  },
  invariants: [
    '允许成功事件携带的 metadata 须满足 JSON record 契约。',
    '成功结果无效、展示进度无效、失败附加信息无效分别有自己的结算后果。',
  ],
  engineeringChecklist: [
    '给同一个工具分别用循环 metadata 返回成功和发送进度，核对两条路径的不同事件。',
    '在失败时传不可序列化附件，断言最后的 Failed 存在且错误消息仍保留。',
    '让 after hook 给已合法的 result 附加一个坏字段，再检查最终结算错误。',
  ],
};

export default article;
