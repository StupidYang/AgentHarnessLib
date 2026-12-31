import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'mem0-fact-update',
  repo: 'mem0ai/mem0',
  repoUrl: 'https://github.com/mem0ai/mem0',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'cae3d8cda89437863e047a311688d7f44cceef60',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'Mem0 没写入新记忆，如何判断抽取是否成功？',
  subtitle: '对照抽取异常、响应解析失败和文本去重',
  domain: '记忆系统',
  mechanisms: ['记忆更新', '幂等与去重', '结果校验'],
  scenarios: ['记忆过期或串用', '排查运行异常'],
  difficulty: '入门',
  readMinutes: 2,
  oneLiner: '用户再次说“我习惯早上开会”，记忆列表没有增加。可能旧记录已经表达了这件事，也可能模型返回的内容根本没被解析。',
  keyFindings: ['模型异常和响应解析失败在同步入口有不同表现。', '相同文本的重复检测只比较当前批次和已有的候选集合。'],
  sourceFiles: [
    {
      path: 'mem0/memory/main.py',
      symbol: 'uuid_mapping',
      role: '召回相近记录并把长标识映射成短编号',
      id: 'ref-1',
      lines: [921, 955],
    },
    {
      path: 'mem0/memory/main.py',
      symbol: 'LLMError',
      role: '模型异常与解析失败走不同出口',
      id: 'ref-2',
      lines: [961, 991],
    },
    {
      path: 'mem0/memory/main.py',
      symbol: 'seen_hashes',
      role: '已召回记录和本批记录的精确文本去重',
      id: 'ref-3',
      lines: [1007, 1026],
    },
  ],
  sections: [
    {
      heading: '模型看到的是哪些旧记忆？',
      body: [
        '同步推理路径读取最近消息，并用本次输入检索最多十条相关记忆。用户、代理和运行标识参与筛选。给模型的候选使用短编号，内部保留编号与记录的映射。',
        '抽取后还会比较已召回记录和本批已见文本的摘要值。这个步骤可以识别完全相同的内容，不足以判断两种说法是否等义。',
      ],
      evidence: ['ref-1', 'ref-3'],
    },
    {
      heading: '先看调用异常，再查响应解析',
      body: [
        '模型调用抛出异常时，这个入口抛出 `LLMError`。如果请求返回了文本，但直接解析与提取 JSON 都未成功，则会记录解析错误并将候选置空。',
        '没有抽出记忆时仍会保存对话并返回空列表。因此排查空结果时应同时核对错误日志、对话记录和新增记忆数。',
      ],
      evidence: ['ref-2'],
    },
  ],
  invariants: ['空列表不能单独证明模型成功处理且没有新事实。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'cae3d8c',
      url: 'https://github.com/mem0ai/mem0/commit/cae3d8cda89437863e047a311688d7f44cceef60',
      change: '首次建立 Mem0 V3 源码拆解：覆盖单调用五阶段增量抽取管线、UUID 防幻觉映射、批内外 MD5 去重与作用域防注入加固。',
    },
    {
      date: '2026.12.24',
      ref: '审校 cae3d8cd',
      url: 'https://github.com/mem0ai/mem0/commit/cae3d8cda89437863e047a311688d7f44cceef60',
      change: '抽取请求抛错和收到无法解析的文本走不同出口，原稿混用了两条路径。',
    },
  ],
  engineeringChecklist: ['让模型分别返回空列表、不可解析文本和调用异常。', '对比调用方错误、解析日志和聊天记录是否仍被保存。'],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-agent-memory', 'google-adk-context-architecture'],
  verification: {
    input: '候选与已有内容完全相同，或者抽取调用失败、响应无法解析。',
    assertion: '重复候选跳过，模型调用失败抛出 LLMError，解析失败可能只记录错误并返回空列表。',
    result: '已在固定版本 cae3d8cd 核对 uuid_mapping、LLMError、seen_hashes。',
    limit: '本次未运行上游测试。只核对同步推理分支，未调用真实模型。',
  },
};

export default teardown;
