import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-k8s-exec-unknown-status',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'sandbox',
  commitSha: '6cb7888688c9f967cb3578f6517d986464b6d2c4',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'K8s exec 流已经有文件字节，AgentScope 为什么仍拒绝写？',
  subtitle: '终止状态是文件读写的独立证据，stdout 只说明收到数据。',
  domain: '沙箱与运行环境',
  mechanisms: ['协议适配', '结果校验'],
  scenarios: ['工具回执丢失'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '容器已经把 tar 里的旧历史吐给客户端，连接随后断开。没有退出状态时，客户端如果认为读取完整并重写文件，可能覆盖自己并没有读完的内容。',
  keyFindings: [
    '缺状态的 exec 保留看到的 stdout，但退出码标记未知。',
    '存在性只接受 0 与 1；未知状态不会变成可覆盖的不存在。',
    '写入只有收到显式成功状态才完成确认。',
  ],
  sourceFiles: [
    {
      id: 'exec',
      path: 'src/agentscope/workspace/_k8s/_k8s_backend.py',
      symbol: 'status_seen',
      lines: [145, 225],
      role: '收集 stdout/stderr 并区分状态未知、正常和非零码。',
    },
    {
      id: 'read',
      path: 'src/agentscope/workspace/_k8s/_k8s_backend.py',
      symbol: 'read_file',
      lines: [227, 279],
      role: 'tar 读取依赖命令确认成功。',
    },
    {
      id: 'write',
      path: 'src/agentscope/workspace/_k8s/_k8s_backend.py',
      symbol: 'WriteUnconfirmedError',
      lines: [368, 448],
      role: '发送 stdin 后仍要读取合法的状态通道。',
    },
    {
      id: 'probe',
      path: 'tests/backend_k8s_test.py',
      symbol: 'test_write_stops_on_missing_existence_status',
      lines: [273, 323],
      role: '模拟状态缺失的存在性检查，断言不进入写入。',
    },
    {
      id: 'offload',
      path: 'tests/backend_k8s_test.py',
      symbol: 'test_offload_requires_confirmed_read',
      lines: [325, 355],
      role: '相同 tar 有无确认状态决定能否续写历史。',
    },
    {
      id: 'write-test',
      path: 'tests/backend_k8s_test.py',
      symbol: 'test_write_requires_terminal_status',
      lines: [361, 389],
      role: '用成功、失败和伪/漏状态检查确认行为。',
    },
  ],
  sections: [
    {
      heading: '同样的标准输出可以有三个结果',
      body: [
        '收到 stdout 后断开，退出码是 -1，输出依然保留可查。收到成功状态则是 0，收到含具体错误码的失败状态则返回该码。没有状态与状态 JSON 格式错误也有区别，后者在这个普通 exec 路径返回 1。文件存在性检查接受 0 和 1，遇到 -1 或其他退出码会抛错。',
        '普通 Write 在存在性探测完全没有状态帧时停止。测试确认它没有调用 write_file。至于状态帧内容损坏，不能把普通 exec 的 1 和写入专用路径的未确认错误合并成同一规则。',
      ],
      evidence: ['exec', 'probe'],
    },
    {
      heading: '历史卸载也必须先确认完整读取',
      body: [
        '模拟上下文卸载时，两次返回完全相同的一段 tar。第一次没有状态，代码报错并不调用写；第二次补了成功，才把原历史与新消息一起写回。',
        '发送写入内容也不足以确认落地。写入 websocket 等通道 3 的成功状态才返回成功，明确失败有 RuntimeError，缺状态或无效状态则报告 WriteUnconfirmedError。测试甚至把成功文字放进 stdout，对它也不会确认。',
      ],
      evidence: ['read', 'write', 'offload', 'write-test'],
    },
  ],
  verification: {
    input: '在模拟 exec 流中保持相同 stdout 或 tar，分别附成功、失败、缺失状态；另给写入换通道和损坏状态。',
    assertion: '状态影响退出码和文件操作，未确认读不会触发写，未确认写不能返回成功。',
    result: '仅静态核对已固定源码和模拟测试，未本地执行。',
    limit: '没有真实容器、文件系统写入效果或服务端事务保证；写入未确认时远端效果需另行核对。',
  },
  invariants: [
    '已收到 stdout 不构成命令结束的证据。',
    '依赖旧内容的覆盖操作要先确认读取成功。',
  ],
  engineeringChecklist: [
    '送来相同结果数据只改变状态帧，逐次核 read/write 的实际请求数。',
    '在发送完写入数据后丢失响应，独立查询文件状态避免盲目重复写。',
  ],
};

export default teardown;
