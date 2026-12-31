import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'pi-remote-write-staging',
  repo: "earendil-works/pi",
  repoUrl: "https://github.com/earendil-works/pi",
  language: "Rust / TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "011a543e56dd40396cb22bc291880a418d9a971c",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "大文件传到一半时，旧内容还能保住吗？",
  subtitle: "Pi 远程写入先收齐分片，本地直接写则把取消留在截断之前",
  domain: '工具调用',
  mechanisms: ['参数校验', '取消传播', '协议适配'],
  scenarios: ['用户中途打断', '排查运行异常'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "`big.txt` 原来有内容，把 3.5 MB 新数据送给远程 daemon 时连接中途断掉。关键是目标文件到底何时被打开。Pi 的 staged write 将这一刻推迟到分片收齐并显式提交。本地直接写已经开始时，Pi 则让这次写入继续。",
  keyFindings: [
    "daemon 先按偏移收集互不重叠的内容，验证总长度后才允许写目标。乱序和缺片的结果不同。",
    "传输中 daemon 被杀，客户端返回 `unknown`，夹具观察到原文件未变；取消返回 `aborted`。",
    "本地 `NodeExecutionEnv` 在创建父目录后再次检查取消，进入实际写入时不再把信号递给底层。"
  ],
  sourceFiles: [
    {
      id: "stage",
      path: "packages/env/daemon/src/staged.rs",
      symbol: "StagedWrite",
      lines: [
        24,
        84
      ],
      role: "分配缓冲区、校验偏移和重叠，完整后才写目标"
    },
    {
      id: "chunk-tests",
      path: "packages/env/daemon/src/staged.rs",
      symbol: "writes_chunks_that_arrive_out_of_order_at_commit",
      lines: [
        113,
        156
      ],
      role: "核对乱序拼接、重叠、越界及缺片"
    },
    {
      id: "wire",
      path: "packages/env/test/remote.test.ts",
      symbol: "staged",
      lines: [
        264,
        327
      ],
      role: "回环远程连接的中断、取消、兼容回退和缺片提交"
    },
    {
      id: "local",
      path: "packages/durable/src/env/node.ts",
      symbol: "writeFile",
      lines: [
        1080,
        1095
      ],
      role: "两次取消检查，进入实际写入后不再传 signal",
      commitSha: "7b169fb99184f0e89157807742ed3c215f0daa44"
    },
    {
      id: "local-tests",
      path: "packages/durable/test/env-node.test.ts",
      symbol: "controller.abort",
      lines: [
        350,
        399
      ],
      role: "预先取消和目标文件大小发生变化后取消的对照",
      commitSha: "7b169fb99184f0e89157807742ed3c215f0daa44"
    }
  ],
  sections: [
    {
      heading: "先把字节组装齐，再触碰目标文件",
      body: [
        "假设总长为 9。daemon 收下偏移 0 的 `abc`，再收到偏移 6 的 `ghi`，最后才是偏移 3 的 `def`。目标仍保留 `before`，直到 `commit` 才写入 `abcdefghi`。分片图记录每段起止，重叠和越界都拒绝，避免两个相同分片把总接收字节数凑齐。`commit` 会检查接收数是否等于缓冲区长度。",
        "daemon 按声明大小预留内存，分片在写入目标前先进入缓冲区，无法预留时返回 `ENOMEM`。完整性检查通过后，`commit` 对目标调用普通文件写入。这里的故障注入发生在分片收集期间。提交开始后的中断、掉电或回执丢失仍需独立验收。"
      ],
      evidence: [
        "stage",
        "chunk-tests"
      ]
    },
    {
      heading: "传输中断有两种回报，兼容回退走另一条路径",
      body: [
        "远程用例在首个后续分片请求送出前杀死 daemon，客户端得到 `unknown`，读到的 `big.txt` 还是 `before`。用同一个时点取消客户端，错误变为 `aborted`，文件仍保持原内容。只发 10 字节中的 5 字节就请求 `commit` 会得到 `EINVAL`。旧 daemon 若没有 `stagedWrite` 特性，夹具断言走 `writeChunk`，因此不能借用新路径的传输期间保护。"
      ],
      evidence: [
        "wire"
      ]
    },
    {
      heading: "直接写的取消时机，取决于打开目标的副作用",
      body: [
        "后续固定版本中，本地 Node 的 `writeFile` 先在准备目录前后检查信号，进入 `writeFile(resolved, content)` 后不传信号，因为打开目标就可能截断。测试给已存在的三字节文件写 32 MiB，轮询等待大小变化或写入先结束，然后发取消，最终断言整个缓冲区已写好。轮询用例不保证每次都捕获写入中的窗口。",
        "让已经开始的写入结束能处理合作式取消；进程被杀或写入遇到真实 I/O 错误仍可能留下变化。需要强一致替换时，应另外验证写临时文件、原子重命名以及落盘协议。"
      ],
      evidence: [
        "local",
        "local-tests"
      ]
    }
  ],
  verification: {
    input: "远程 9 字节分片乱序及缺片，较大上传在后续分片前终止；本地以三字节文件覆盖 32 MiB，观察目标大小后取消。",
    assertion: "staged 到齐之前旧目标不动，缺片提交 `EINVAL`；断链返回 `unknown`、取消返回 `aborted`；本地晚取消的写操作返回成功且字节全量一致。",
    limit: "两组固定版本属于独立写入路径。未测试提交开始后杀进程、断电、回执丢失、并发覆盖或真实 I/O 故障。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "staged 提交前，必须满足缓冲区所有字节各收一次且位于声明范围内。",
    "本地直接写只在实际文件写入之前响应取消，实际 I/O 异常仍转成文件错误。"
  ],
  engineeringChecklist: [
    "对同一目标测试乱序填满、重叠、缺片和丢失连接，分别核字节内容与错误码。",
    "记录远端是否协商到 `stagedWrite`，兼容回退单独做中断实验。",
    "把取消、监听不到回执和进程被杀安排在不同用例，每次读取最终文件。"
  ]
};

export default teardown;
