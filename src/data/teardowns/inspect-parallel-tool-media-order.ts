import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-parallel-tool-media-order',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '0ab27d9437ee9755b9e57fd73cfc984adb514398',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  domain: '工具调用',
  mechanisms: ['协议适配', '调用配对', '上下文注入'],
  scenarios: ['工具参数或结果异常'],
  difficulty: '进阶',
  readMinutes: 5,
  sourceFiles: [
    {
      id: 'capability',
      path: 'src/inspect_ai/model/_model.py',
      symbol: 'tool_result_images',
      lines: [2071, 2080],
      role: '按接口能力选择提取类型，后续另做相邻消息处理'
    },
    {
      id: 'batch',
      path: 'src/inspect_ai/model/_model.py',
      symbol: 'pending_content',
      lines: [3728, 3781],
      role: '收集媒体及来源，在非工具消息和列表末尾提交'
    },
    {
      id: 'placeholder',
      path: 'src/inspect_ai/model/_model.py',
      symbol: 'MEDIA_PLACEHOLDERS',
      lines: [3812, 3828],
      role: '替换指定媒体，保留其他内容'
    },
    {
      id: 'mixed',
      path: 'tests/model/test_tool_result_documents_replay.py',
      symbol: 'test_image_and_document_grouped_across_parallel_tool_results',
      lines: [123, 148],
      role: '三条工具结果与一条补充媒体消息的顺序'
    },
    {
      id: 'middle',
      path: 'tests/model/test_tool_result_documents_replay.py',
      symbol: 'test_image_follows_all_parallel_tool_results',
      lines: [73, 100],
      role: '在三个位置插入图片并保留真实用户问题'
    },
    {
      id: 'two-batches',
      path: 'tests/model/test_tool_result_documents_replay.py',
      symbol: 'test_images_grouped_by_tool_batch',
      lines: [151, 177],
      role: '以助手消息为界的两组图片'
    },
    {
      id: 'native',
      path: 'tests/model/test_tool_result_documents_replay.py',
      symbol: 'test_model_generate_preserves_document_tool_results_for_supporting_providers',
      lines: [209, 221],
      role: '原生文档能力下不需要移动内容'
    },
    {
      id: 'adapter-mixed',
      path: 'tests/model/test_tool_result_documents_replay.py',
      symbol: 'test_model_generate_preserves_image_and_document_order_in_fallback',
      lines: [224, 248],
      role: '模型入口把占位工具消息与同顺序的混合媒体交给假适配器'
    },
    {
      id: 'identity',
      path: 'src/inspect_ai/model/_model.py',
      symbol: 'content_hash',
      lines: [3798, 3809],
      role: '有来源时按来源与内容派生标识'
    },
    {
      id: 'stable',
      path: 'tests/model/test_tool_result_documents_replay.py',
      symbol: 'test_media_message_ids',
      lines: [335, 359],
      role: '重复转换标识稳定，用户消息保持原对象'
    },
    {
      id: 'changed',
      path: 'tests/model/test_tool_result_documents_replay.py',
      symbol: 'test_media_message_id_depends_on_what_was_moved',
      lines: [389, 406],
      role: '同来源提取不同内容需要不同标识'
    }
  ],
  title: 'Inspect AI 回放并行工具结果时，图片该插在哪一条消息后？',
  subtitle: '调整媒体位置时保住连续回执、原始调用标识和下一轮用户输入',
  oneLiner: '画图工具先返回一张图，发布工具只回一行字，阅读工具最后交出 PDF。模型能看图片和文档，却不接受它们出现在工具消息里。直接把图放在第一条结果后面，会把同一批回执隔开。',
  keyFindings: [
    '先按目标接口能力选出需要搬走的媒体类型，原生支持的类型留在原位置。',
    '连续的工具消息构成这里的批次。普通文本回执不会触发提交，遇到下一条非工具消息或列表结束才补发媒体。',
    '工具调用标识解释媒体来自谁，消息标识帮助识别这一次回放的内容。两种标识的更新规则不同。'
  ],
  sections: [
    {
      heading: '先让三份回执挨在一起',
      body: [
        '把工具记作 `draw`、`note` 和 `read`。输入依次为图片、纯文本和文档。若看见图片就马上插入一条用户消息，后两份回执会落在这条新消息的另一边。原本只是转换内容格式，却改变了消息的相邻关系。',
        'Inspect AI 进入模型调用前分别询问接口是否支持工具结果中的图片、文档。若两者都要取出，转换函数把对应内容换成占位文字，图片说明等普通文字保留在原处。`note` 没有需要搬走的内容，直接留在队列里。'
      ],
      evidence: ['capability', 'batch', 'placeholder', 'mixed']
    },
    {
      heading: '看见下一条用户问题，再把攒下的媒体交出去',
      body: [
        '扫描完三条工具消息，输出里依次是 `draw` 的占位结果、`note` 的文字和 `read` 的占位结果。额外暂存的内容为图片、文档，关联的调用标识为 `draw`、`read`。纯文本工具没有贡献被移动的媒体，因此不在这份标识列表里。',
        '遇到下一个真实用户问题时，先生成一条承载媒体的用户消息，再接回原问题。若输入恰好结束，循环后还有一次收尾。如果中间先出现一条助手消息，也会在它之前清空暂存区，下一批图片不会掺进来。',
        '这是转换函数输出的顺序。之后还会根据目标接口合并相邻消息。另一用例直接调用模型入口，把一条带图和 PDF 的工具结果交给假适配器。捕获的输入先列两个占位符，再用一条补充消息按原顺序承载图和 PDF。这个夹具没有发出真实模型请求。'
      ],
      evidence: ['batch', 'mixed', 'middle', 'two-batches', 'capability', 'adapter-mixed']
    },
    {
      heading: '相同来源，为什么有时必须换一个消息 ID？',
      body: [
        '换成原生支持文档的接口，文档可以原样待在工具结果里。再设想一份工具结果同时带图片和 PDF，第一次只搬图片，第二次两样都搬。即使来源完全一样，模型看到的补充消息内容也变了。',
        '在有来源消息 ID 时，补充媒体消息的派生标识使用来源列表和新消息内容的摘要。测试把相同源消息转换两遍，检查标识稳定，再改变需要搬走的类型，检查补充媒体消息与已编辑的工具消息标识都会变化。排查日志中的两条记录时，可以先对照接口能力和实际搬出的内容。'
      ],
      evidence: ['native', 'identity', 'stable', 'changed']
    }
  ],
  invariants: [
    '补充媒体不能插入连续工具回执的中间。',
    '只有贡献了媒体且带有调用标识的结果才向补充消息追加对应的调用标识。'
  ],
  verification: {
    input: '把带说明的图片依次放到三个工具回执中的开头、中间和末尾。另做图片、纯文本、文档三项混排，再插入助手消息隔开两轮。',
    assertion: '每个连续批次保留工具回执次序，媒体在批次末尾出现，原问题紧随其后。重复转换标识稳定，移动的媒体集合变化时相应派生标识改变。',
    result: '静态核对转换入口、提取和收尾代码，以及混排、两批次、原生支持和消息 ID 测试的预期序列。未运行上游测试。',
    limit: '这里核对的是已形成的消息列表。测试没有模拟并行工具实际超时，也没有验证特定服务商在网络层最终接收的报文。'
  },
  engineeringChecklist: [
    '对照“后面还有用户问题”和“最后一条就是工具结果”，两种输入都要检查媒体是否只出现一次。',
    '让一条纯文本回执夹在图片和文档之间，核对三条回执仍连续且媒体来源只包含两个调用。',
    '用同一份历史切换媒体能力，对照占位文字、实际内容和派生消息 ID。'
  ]
};

export default teardown;
