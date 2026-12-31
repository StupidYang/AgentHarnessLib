import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openhands-socket-replay-order',
  repo: 'OpenHands/software-agent-sdk',
  repoUrl: 'https://github.com/OpenHands/software-agent-sdk',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '398332049d5be37071c837f4ed569d0a4f53a3a6',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'OpenHands 会话 Socket 重放期间发生错误，客户端先看到 sync 还是先看到错误？',
  subtitle: '拆解 `_ConnectionWriter.hold_replies()` 如何让早期入站帧即时校验，却把拒绝回复押后到初始同步与重放之后。',
  domain: '会话与持久化',
  mechanisms: ['事件重放', '队列调度', '断线重连'],
  scenarios: ['消息投递失败', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    '客户端刚连上会话 Socket（带 `after_seq=-1`）就立刻发来一条非法帧（如 `role="assistant"`），此时服务端还在等上一轮 step 释放锁以生成快照并重放历史。如果服务端立刻把 `ErrorFrame` 写回连接，客户端就会在收到 `sync` 之前先看到一条错序的错误帧。',
  keyFindings: [
    '为了在 step 持锁期间也能接住客户端发来的消息，`session_socket` 在订阅和重放完成前就启动了 `_inbound_loop()`，但先调用 `writer.hold_replies()` 开启回复暂存。',
    '`_ConnectionWriter.send(..., reply=True)` 在暂存开启期间把错误回复放进 `_held` 队列而不立刻发送，但仍计入统一的 `max_pending_bytes` 字节预算，防止恶意早发帧撑爆内存。',
    '直到 `SyncFrame` 入队、历史 `_replay()` 完成且 `subscriber.go_live()` 切换完成后，`writer.release_replies()` 才按顺序把暂存的错误回复接到输出队列末尾。',
  ],
  sourceFiles: [
    {
      id: 'hold-replies',
      path: 'openhands-agent-server/openhands/agent_server/session_socket.py',
      symbol: 'hold_replies',
      lines: [105, 160],
      role: '定义 `hold_replies()`、`release_replies()` 与 `send(..., reply=True)`：在保持相同字节背压预算的前提下把早期回复暂存到 `_held`。',
    },
    {
      id: 'socket-order',
      path: 'openhands-agent-server/openhands/agent_server/session_socket.py',
      symbol: 'release_replies',
      lines: [450, 529],
      role: '编排连接生命周期：先 `hold_replies` 再启 `_inbound_loop`，等 `SyncFrame`、`_replay` 与 `go_live` 完成后再 `release_replies`，退出时统一清理订阅与连接。',
    },
    {
      id: 'inbound-error',
      path: 'openhands-agent-server/openhands/agent_server/session_socket.py',
      symbol: 'ErrorFrame',
      lines: [604, 636],
      role: '入站帧校验或投递失败时调用 `writer.send(ErrorFrame(...), reply=True)` 发送拒绝回复。',
    },
    {
      id: 'test-order',
      path: 'tests/agent_server/test_session_socket.py',
      symbol: 'test_an_error_for_a_frame_sent_while_a_step_runs_comes_after_sync',
      lines: [715, 770],
      role: '在 step 持锁期间发送非法 `assistant` 帧，先断言拒绝发生时连接输出仍为空，释放锁后断言帧顺序严格为 `["sync", "durable", "error"]`。',
    },
  ],
  diagramTitle: '入站提前读取与出站顺序隔离：sync → replay → error',
  diagramCaption: '即使非法帧在订阅完成前就被拒绝，ErrorFrame 也会被 _held 挡在 SyncFrame 与历史重放之后。',
  diagramSvg: `<svg viewBox="0 0 820 250" width="820" height="250" role="img" aria-label="入站提前读取与出站顺序隔离">
  <rect x="1" y="1" width="818" height="248" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="218" height="168" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="125" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">1. 连接建立与早发帧</text>
  <text x="125" y="78" font-size="11.5" text-anchor="middle" fill="var(--text)">writer.hold_replies()</text>
  <text x="125" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">启动 _inbound_loop</text>
  <text x="125" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">收到非法帧 → 立即拒绝</text>
  <text x="125" y="156" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--text)">ErrorFrame 进 _held</text>

  <path d="M238 102h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="266" y="18" width="256" height="168" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="394" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">2. 同步与历史重放</text>
  <text x="394" y="78" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">step 释锁完成订阅</text>
  <text x="394" y="104" font-size="11.5" text-anchor="middle" fill="var(--text)">发送 SyncFrame</text>
  <text x="394" y="130" font-size="11.5" text-anchor="middle" fill="var(--text)">_replay 发送 durable 帧</text>
  <text x="394" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">subscriber.go_live()</text>

  <path d="M526 102h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="554" y="18" width="250" height="168" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="679" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">3. 释放回复与收尾</text>
  <text x="679" y="78" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--text)">writer.release_replies()</text>
  <text x="679" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">_held 依次并入 _queue</text>
  <text x="679" y="130" font-size="11.5" text-anchor="middle" fill="var(--text)">输出：sync → durable → error</text>
  <text x="679" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">超预算时以 1013 关闭连接</text>

  <rect x="16" y="200" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="223" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">_held 中的回复同样计入 max_pending_bytes：客户端在同步前刷大量坏帧会触发 slow_consumer 而非 OOM。</text>
</svg>`,
  sections: [
    {
      heading: '为什么不能等重放完再读客户端消息，又不能立刻回 ErrorFrame',
      body: [
        '在 OpenHands Agent Server 的会话协议里，客户端重连时常带着 `after_seq` 请求补齐断线期间的持久化事件（`durable` 帧），同时可能在连接刚建好就立刻发一条新消息。服务端订阅事件流需要等当前正在执行的 step 释放会话状态锁；如果等到订阅和重放全结束才开始读入站帧，客户端在快照就绪前发完消息就断线，这条消息就会丢失。',
        '但提前启动 `_inbound_loop()` 会立刻带来一个协议顺序矛盾：如果客户端刚连上就发了一条非法帧（例如 `role="assistant"`），`_inbound_loop` 会在订阅还卡在锁上时就触发 `AssertionError` 并准备回 `ErrorFrame`。如果不加约束，客户端协议解析器期待的首帧是 `sync`，实际却先收到一条 `error`，打乱初始同步状态机。',
      ],
      evidence: ['socket-order', 'inbound-error'],
    },
    {
      heading: '_ConnectionWriter 如何把“早拒绝”押后到“同步完成后”',
      body: [
        '固定提交 `39833204` 在单写者队列 `_ConnectionWriter` 上加了一对开关：`hold_replies()` 和 `release_replies()`。`session_socket()` 在启动 `_inbound_loop` 之前先调 `writer.hold_replies()` 初始化 `_held` 双端队列；此后所有带 `reply=True` 的出站帧（即入站错误产生的 `ErrorFrame`）都会先进入 `_held` 而不会唤醒写协程。',
        '与此同时，主协程完成订阅后，依次写入 `SyncFrame`、执行 `_replay()` 补齐区间内的持久化事件、调用 `subscriber.go_live()` 接通实时流，最后才执行 `writer.release_replies()` 把 `_held` 里的回复按原顺序拼到 `_queue` 尾部。上游测试 `test_an_error_for_a_frame_sent_while_a_step_runs_comes_after_sync` 精确卡住了这个窗口：在 step 锁未释放前，`service.rejected` 已经触发，连续让出 20 次事件循环后 `ws.frames()` 依然是 `[]`；等 `step_done.set()` 释放锁后，客户端收到的帧类型严格为 `["sync", "durable", "error"]`。',
      ],
      evidence: ['hold-replies', 'socket-order', 'test-order'],
    },
    {
      heading: '背压预算、关闭顺序与未验证边界',
      body: [
        '值得注意的一个工程细节是：进入 `_held` 的回复同样会在 `send()` 中先校验 `max_frame_bytes` 并累加到 `self._pending_bytes`。如果客户端在同步完成前恶意连发大量非法帧，`_ConnectionWriter` 依然会触发 `slow_consumer`，进入 `finally` 块依次取消 `_inbound_loop`、退订事件、关闭 `writer`，并以状态码 `1013` 关闭 WebSocket。',
        '不过要区分单元测试与真实网络：该组测试全部使用内存里的 `_ClientSocket` 与 `_LockedEventService`，并没有跑真实的 ASGI/WebSocket 协议栈、TCP 半关闭或反向代理缓冲。另外，如果 `_replay()` 在 `release_replies()` 之前就因为 `writer.send` 返回 `False` 提前 `return`，暂存在 `_held` 里的错误回复不会再发出去，连接会直接走 `finally` 关闭清理。',
      ],
      evidence: ['hold-replies', 'socket-order'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `openhands-agent-server` 依赖运行 pytest，也未接入真实 WebSocket 服务端/客户端压测；结论基于固定提交 `39833204` 的 `session_socket.py` 与 `test_session_socket.py` 静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `39833204` 的 `test_an_error_for_a_frame_sent_while_a_step_runs_comes_after_sync`：在 `_LockedEventService` 持锁期间通过 `_ClientSocket` 发送 `role="assistant"` 非法消息，随后释放 `step_done`。',
    assertion:
      '拒绝事件触发但锁未释放时 `ws.frames() == []`；释放锁后输出帧序列严格为 `["sync", "durable", "error"]`，且 `frames[2]["code"] == "AssertionError"`。',
    result:
      '本轮未在本地安装 `openhands-agent-server` 依赖运行 pytest；结论基于固定提交 `398332049d5be37071c837f4ed569d0a4f53a3a6` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 4 条引用路径、行号与符号文本。',
    limit:
      '上游测试使用内存假 Socket（`_ClientSocket`），未跑真实 WebSocket/TCP 连接、真实并发慢消费者断开与代理超时场景。',
    command:
      '在 software-agent-sdk 仓库根目录安装开发依赖后运行：uv run pytest -q tests/agent_server/test_session_socket.py -k comes_after_sync',
  },
  invariants: [
    '在 `SyncFrame` 与历史 `_replay()` 完成前，所有 `reply=True` 的 `ErrorFrame` 留在 `_held` 中，不抢跑插队到 `sync` 之前。',
    '暂存在 `_held` 中的帧同样计入 `max_pending_bytes`，受统一的 `slow_consumer` 背压上限约束。',
    '连接退出 `finally` 阶段按固定顺序停止入站读取、退订流与事件、关闭写协程，并在背压或超帧时以 1013 关闭 Socket。',
  ],
  codeExcerpts: [
    {
      title: '单写者队列的回复暂存与释放',
      lang: 'python',
      code: `writer.hold_replies()
inbound = asyncio.ensure_future(read_client_frames(ws, writer))
try:
    writer.send(SyncFrame(from_seq=after_seq, through_seq=mark))
    await replay_history(events, start, length, writer)
    subscriber.go_live(mark)
    writer.release_replies()  # 早期 ErrorFrame 此时才按序排到 sync/replay 之后
    await inbound
finally:
    await stop_and_cleanup(inbound, subscriber, writer)`,
      caption: '本站伪代码，提炼 `session_socket.py` 在并发读入站帧的同时保证出站协议序的核心结构。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: '3983320',
      url: 'https://github.com/OpenHands/software-agent-sdk/commit/398332049d5be37071c837f4ed569d0a4f53a3a6',
      change: '在 `_ConnectionWriter` 引入 `hold_replies` / `release_replies`，确保重放与初始同步前产生的入站错误回复严格排在 `sync` 与重放帧之后。',
    },
  ],
  engineeringChecklist: [
    '设计带初始同步（sync + replay）的双向流协议时，把“何时开始收客户端帧”和“何时允许把响应写回线路”分开控制。',
    '所有暂存队列（包括等待重放结束的回复缓冲）必须共享同一份字节背压上限，避免客户端在握手/同步窗口制造内存膨胀。',
    '写协议回归测试时，用可控事件锁把“拒绝发生”和“同步完成”拆成两个观察点，先断言同步前帧队列为空，再断言同步后的完整顺序。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'background-tasks'],
  relatedArticleIds: ['openai-unrolling-codex', 'anthropic-managed-workflow-runs'],
};

export default teardown;
