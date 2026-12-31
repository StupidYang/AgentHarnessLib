import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ageval-native-session-resume-vs-transcript',
  repo: 'ZJU-REAL/ageval',
  repoUrl: 'https://github.com/ZJU-REAL/ageval',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '025df3b368f8717b8b445b41232c3403b4045e8a',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  domain: '会话与持久化',
  mechanisms: ['断点恢复', '历史裁剪', '上下文注入'],
  scenarios: ['运行中断后继续', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 5,
  sourceFiles: [
    {
      id: 'worker',
      path: 'plugins/dsh/worker/ageval_executor_dsh.py',
      symbol: 'open_dsh_session',
      lines: [360, 379],
      role: '区分恢复指示和工作端实际送入会话的提示'
    },
    {
      id: 'open',
      path: 'plugins/dsh/worker/ageval_executor_dsh.py',
      symbol: '_resume_dsh',
      lines: [443, 473],
      role: '有 ID 时恢复，首次创建后写出新 ID'
    },
    {
      id: 'native',
      path: 'tests/plugins/test_native_session_resume.py',
      symbol: 'test_dsh_resume_loads_the_native_session',
      lines: [82, 133],
      role: '假客户端核方法与会话号，新建分支另核记录'
    },
    {
      id: 'oh-ctor',
      path: 'plugins/openhands/worker/ageval_executor_openhands.py',
      symbol: 'start_conversation',
      lines: [420, 443],
      role: 'OpenHands 构造对话时绑定持久化目录与旧标识'
    },
    {
      id: 'oh-test',
      path: 'tests/plugins/test_native_session_resume.py',
      symbol: 'test_openhands_resume_opens_the_saved_conversation',
      lines: [45, 79],
      role: '核对保存路径、关闭策略与不重复传入旧命令'
    },
    {
      id: 'prompt',
      path: 'src/ageval/plugins/contrib/acp/activity_stream.py',
      symbol: 'prompt_for_resume',
      lines: [109, 118],
      role: '原生恢复与非原生续接如何分流'
    },
    {
      id: 'text',
      path: 'src/ageval/plugins/contrib/acp/activity_stream.py',
      symbol: '_transcript',
      lines: [224, 248],
      role: '按调用筛选已完成记录，读取助手与工具结果'
    },
    {
      id: 'note',
      path: 'src/ageval/plugins/contrib/acp/activity_stream.py',
      symbol: '_continuation',
      lines: [251, 263],
      role: '从最后的工具完成记录判断是否带入部分输出'
    },
    {
      id: 'acp',
      path: 'src/ageval/plugins/contrib/acp/executor.py',
      symbol: 'resumed_native',
      lines: [581, 602],
      role: 'ACP 请求构造后交给当前会话，清空前轮流式缓冲'
    },
    {
      id: 'fixture',
      path: 'tests/plugins/test_native_session_resume.py',
      symbol: '_scope',
      lines: [25, 42],
      role: '同一份历史把命令参数和工具输出分开'
    },
    {
      id: 'nooa',
      path: 'tests/plugins/test_native_session_resume.py',
      symbol: 'test_nooa_resume_prompt_replays_the_transcript',
      lines: [136, 141],
      role: '文字续接携带已完成内容而不复述示例中的命令'
    }
  ],
  title: 'Ageval 接着上次的会话做题，还要把工具命令再发一遍吗？',
  subtitle: '用同一段历史比较原生会话、文字交接和中断提示',
  oneLiner: '上一次运行已经统计出三行数据。任务恢复时只需告诉 Agent“继续”。如果再把那段统计命令拼进提示，模型可能把已做完的事当成新指令。',
  keyFindings: [
    '恢复原生会话时，执行器先把会话身份交还后端。构造提示时不用重复粘贴完整的文字记录。',
    '没有续接原生状态时，提示可以补入同一次调用已经完成的答复和工具输出。工具参数不会因此被逐条照抄。',
    '即使原生状态恢复，最后一份工具回执若标明中断，仍可附加部分输出。'
  ],
  sections: [
    {
      heading: '第一次开会话和第二次进会话，调用顺序不同',
      body: [
        '假设上次的原生会话是 `native-1`。DSH 工作端接到恢复指示时要求提供已存的会话 ID，先请求 `session/resume`，随后用同一 ID 构建会话对象。若没有 ID，直接抛错。新会话才调用 `start_session`，并记录后端生成的标识以便下次使用。',
        '上游用一个假客户端记录请求，同时把创建新会话的方法写成一调用就报错。恢复用例里只出现一次指向 `native-1` 的续接请求。另一个 OpenHands 测试走的是它自己的构造参数，传入持久目录、原会话号，并要求关闭时不删除记录。它没有调用 DSH 的接口。'
      ],
      evidence: ['worker', 'open', 'native', 'oh-ctor', 'oh-test']
    },
    {
      heading: '把同一份记录分别交给两种提示构造路径',
      body: [
        '现在给一次调用写入两条完成记录。助手说“文件写好了”，工具用命令 `python3 aggregate.py` 得到 `rows=3`。接下来要问的是 `continue`。提示函数按当前调用标识过滤。既没有相关记录也没有活动上下文时，原问题照发。',
        '恢复原生会话的路径不拼接整段文字历史。把原生恢复标志改成假，提示才增加已完成工作说明、助手短文和工具结果。构造器读的是工具回执里的正文，不会从那次调用单独保存的参数字段读取命令。上游的文字续接示例能找到 `rows=3`，找不到这条命令。',
        '不要把这当作命令脱敏。工具完全可能在输出里自己打印了命令。这里能保证的是构造器选择哪些字段，不能保证字段中的内容永远不含命令。'
      ],
      evidence: ['prompt', 'text', 'fixture', 'nooa', 'acp']
    },
    {
      heading: '已经恢复原生状态，什么还值得多说一句？',
      body: [
        '把最新一份属于本次调用的已完成工具记录改成 `outcome=interrupted`。倒序扫描会生成一条包含调用标识和部分输出的提示，即使原生状态已经恢复也会附上。再追加一条正常工具结果，倒序扫描在它那里停下，更早的中断不会重新成为当前提醒。',
        '这条分界有助于排查重复执行。先查后端是否重新打开了同一个会话，再查本轮真正发出的提示。两项都对上，只能说明交接方式符合预期，仍要靠工具自身的回执或业务记录确认外部操作。'
      ],
      evidence: ['note', 'prompt', 'acp']
    }
  ],
  verification: {
    input: '给同一调用写入已完成的助手文字、工具命令和表示三行统计的回执 `rows=3`，在有无原生恢复之间切换。再把末条工具结果换成中断并追加一次正常完成。',
    assertion: '空历史保留原问题，有原生状态时不重复发送历史。文字续接包含结果但不复制本例参数。中断提示只看本次调用最近的已完成工具记录。',
    result: 'Windows Python 3.12.3 提取该版提示构造和历史选择函数，以合成记录验证上述五组输入，均符合。DSH 和 OpenHands 的会话调用只静态核对工作端与测试替身，未执行上游测试。',
    limit: '没有启动真实执行器或模型。原生续接成功、上下文是否完整以及工具是否重复执行需要分别验证。'
  },
  invariants: [
    '已恢复的会话和需要重新讲述历史的会话使用不同的提示。',
    '交接文字按当前调用选取，不能把其他调用的中断状态带过来。'
  ],
  engineeringChecklist: [
    '记录恢复时请求的方法及会话号，让误调新建方法的测试立即失败。',
    '给命令参数和结果放入不同标识，再检查模型请求中究竟出现了哪一个。',
    '在一次中断后追加成功记录，验证下一条续接提示不会再次报告旧中断。'
  ]
};

export default teardown;
