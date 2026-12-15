import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-abort-sealing',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '41368ebb9f7633e159c111998da839af4a1d4a29',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'Google ADK 任务取消封口：半路取消时，怎么不误封还在写盘的工具或审批中断？',
  subtitle: '拆解 google/adk-python (41368ebb)：缓冲写入定向 flush、延后检查未决审批与旧快照冲突跳过封口',
  difficulty: '专家',
  readMinutes: 9,
  oneLiner:
    '异步任务被外部取消时，ADK 需要在会话历史末尾补一条“中止封口（abort seal）”事件，把未完成的工具调用收口。如果会话服务带了异步写缓冲，取消瞬间直接读 `session.events` 会漏看刚发出还没落盘的审批/凭证中断。ADK 在 `41368ebb` 里把顺序重排为“定向 `flush_session()` → 检查未决中断 → 写中止封口”，同时严守不碰只覆写 `flush()` 的服务与普通生成器关闭/Live 流。',
  keyFindings: [
    '**先定向刷盘，再查受保护中断（`flush_session_for_abort_seal`）**：在 `Runner.run_async`（含 workflow 节点）中止清理时，仅当会话有非空 ID 且 `session_service` 的类本身覆写了 `flush_session()`（检查类属性防 mock 误判，避免退化触发昂贵的跨会话全量 `flush()`），才定向刷新该会话缓冲（`BufferedSessionService` 走 `_flush_live_session` 隔离其他句柄的旧快照错误）。',
    '**延后计算 `_guarded_call_ids`，避免误封审批/凭证中断**：旧代码在 `CancelledError` 捕获处就提前算完了受保护中断 ID，赶在缓冲刷盘之前把在途的确认/凭证请求漏掉了。现在把检查延后到 `finally` 中刷盘之后，且已刷过盘的调用传 `flush_session=False` 避免二次刷盘；若协作式中止刷盘本身被取消，重置 `event_synthesized = False` 供后续清理接棒。',
    '**旧快照冲突（`StaleSessionError`）优雅跳过，不掩盖原始取消**：如果刷盘时发现已有更新的回合改写了会话（直接抛 `StaleSessionError` 或经 `SessionPersistenceError.__cause__` 包装），按 `INFO` 跳过迟到的中止封口以保护新回合历史；其他刷盘故障记 `ERROR` 且绝不吞掉原取消异常。普通生成器提前关闭（`aclose()`/`break`）与 `live` 实时流走独立路径，不受此次改动影响。',
  ],
  storyGuide: {
    scenario:
      '你用 **Google ADK** 跑一个带人工审批确认的 Agent，并且为了性能给会话存储套了异步写缓冲（`BufferedSessionService`）。某次任务跑到一半，Agent 刚发出一个“请用户确认操作”的中断事件（还在写缓冲里排队落盘），外部突然触发了任务取消。',
    problem:
      '取消清理时 Runner 需要往会话末尾写一条“中止封口（abort seal）”把未闭合的工具调用收尾。如果不等写缓冲落盘就直接读内存里的 `session.events`，会发生两件坏事：刚发出去的审批中断还没落盘就被漏看了，结果被误封成“已中止”，害得用户没法恢复审批；或者已提交的函数调用因为还没可见而漏封。',
    options: [
      {
        name: '方案 A：取消时直接读当前 `session.events` 立刻封口',
        how: '不等缓冲写完，直接按当前可见列表计算未决中断并写中止事件。',
        pros: '取消耗时最短。',
        cons: '在途写盘的确认/凭证中断会被漏看并误封，导致会话没法正常恢复。',
      },
      {
        name: '方案 B：取消时一律调用全量 `flush()` 刷所有会话',
        how: '不管服务实现，统一把整个进程里所有会话的写缓冲全刷一遍。',
        pros: '能确保当前会话落盘。',
        cons: '把无关用户的会话全部拖下水，且会触发非目标句柄的旧快照冲突。',
      },
      {
        name: '方案 C：仅对覆写 `flush_session()` 的服务定向刷当前会话，再查中断并封口',
        how: '判断类级别是否覆写 `flush_session()`；仅刷当前活 `Session` 句柄；刷完再算受保护中断并写封口，遇旧快照冲突跳过封口保护新回合。',
        pros: '在途确认/凭证中断零误封、不拖累其他会话、新回合历史不被迟到封口写坏。',
        cons: '只覆写 `flush()` 的服务不走自动定向刷盘，需按需实现 `flush_session()`。',
        chosen: true,
      },
    ],
    whyThis:
      '中止封口的核心矛盾是**既要看见在途还没落盘的合法中断，又绝不能拖慢无关会话或盖掉更新回合的历史**。把“定向刷单会话 → 延后查中断 → 冲突即跳过”三步排顺，就能精准收口。',
    solutionSteps: [
      '**类级别判断是否支持定向刷盘**：`_overrides_flush_session()` 检查类本身是否覆写了 `BaseSessionService.flush_session`，避免误触发全量 `flush()`。',
      '**仅刷新目标活会话句柄**：`BufferedSessionService._flush_live_session()` 经 `flush_for_session` 只等当前会话的在途写入，忽略其他句柄的 `StaleSessionError`。',
      '**刷盘后再查受保护中断并封口**：将 `_guarded_call_ids` 延后至刷盘之后，防止误封确认/凭证中断；已刷盘的调用传 `flush_session=False` 防重复刷。',
      '**旧快照冲突跳过封口，且严守路径边界**：遇到 `StaleSessionError`（含 `SessionPersistenceError` 包装）按 `INFO` 跳过封口；普通生成器关闭（`aclose()`/`break`）与 Live 实时流另列，不混为同一路径。',
    ],
  },
  sourceFiles: [
    {
      path: 'src/google/adk/utils/_runner_utils.py',
      symbol: 'flush_session_for_abort_seal / _overrides_flush_session / _is_stale_write_error / _guarded_call_ids',
      role: '中止封口前的定向刷盘、类级别 `flush_session` 覆写判定、旧快照异常识别与受保护中断检查',
    },
    {
      path: 'src/google/adk/runners.py',
      symbol: 'Runner._synthesize_abort_events_if_needed / _exec_with_plugin',
      role: '中止事件合成与防二次刷盘控制，刷盘被取消时重置 `event_synthesized`',
    },
    {
      path: 'src/google/adk/sessions/_buffered_session_service.py',
      symbol: 'BufferedSessionService._flush_live_session',
      role: '仅针对当前活跃 `Session` 句柄定向刷盘，隔离其他句柄的旧快照错误',
    },
    {
      path: 'src/google/adk/sessions/_session_write_buffer.py',
      symbol: 'SessionWriteBuffer.flush_for_session',
      role: '等待单会话在途写入落盘并校验当前活句柄一致性',
    },
  ],
  diagramTitle: 'google/adk-python · 任务取消中止封口：定向刷盘与中断保护流程（commit 41368ebb）',
  diagramCaption:
    '仅当会话服务覆写 flush_session() 时定向刷新当前活会话，再检查未决审批/凭证中断并写入中止封口；旧快照冲突直接跳过封口保护新回合。',
  diagramSvg: `<svg viewBox="0 0 820 318" width="820" height="318" role="img" aria-label="Google ADK 任务取消中止封口与定向刷盘架构">
  <defs>
    <marker id="adka-google" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--google)" />
    </marker>
    <marker id="adka-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="290" rx="14" fill="var(--bg-elevated)" stroke="var(--google)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--google)" font-size="13.5" font-weight="800">google/adk-python · Targeted Session Flush Before Abort Sealing (41368ebb)</text>

  <rect x="34" y="58" width="222" height="120" rx="10" fill="var(--google-soft)" stroke="var(--google-border)" />
  <text x="145" y="80" text-anchor="middle" fill="var(--google)" font-size="12.5" font-weight="700">1. 会话写缓冲定向 Flush</text>
  <text x="145" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">仅覆写 flush_session() 时触发</text>
  <text x="145" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">BufferedService 走活句柄刷盘</text>
  <text x="145" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">不触碰只覆写 flush() 的服务</text>
  <text x="145" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">被取消则重置 event_synthesized</text>

  <line x1="256" y1="118" x2="292" y2="118" stroke="var(--google)" stroke-width="2" marker-end="url(#adka-google)" />

  <rect x="298" y="58" width="228" height="120" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="412" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">2. 刷盘后查未决中断</text>
  <text x="412" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">延后算 _guarded_call_ids</text>
  <text x="412" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">识别在途确认 / 凭证中断</text>
  <text x="412" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">列入 keep_open 绝不误封</text>
  <text x="412" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">避免刷两次 (flush_session=False)</text>

  <line x1="526" y1="118" x2="562" y2="118" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#adka-ok)" />

  <rect x="568" y="58" width="218" height="120" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="677" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">3. 写入中止封口 / 冲突跳过</text>
  <text x="677" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">build_abort_events 合成封口</text>
  <text x="677" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">遇 StaleSessionError 跳过封口</text>
  <text x="677" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">保护新回合历史不被覆写</text>
  <text x="677" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">其他错记 ERROR 不吞取消异常</text>

  <rect x="34" y="198" width="752" height="86" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="222" fill="var(--warn-text)" font-size="12.5" font-weight="700">路径边界（绝不混为一谈）</text>
  <text x="52" y="244" fill="var(--text-secondary)" font-size="11.5">• 本机制仅覆盖 Runner.run_async（含 workflow 节点）中止清理；提前关闭生成器 (aclose/break) 与 Live 实时流保持原路径</text>
  <text x="52" y="264" fill="var(--text-secondary)" font-size="11.5">• 基于固定提交 41368ebb 源码与 test_runners / test__runner_utils 单测静态核验</text>
</svg>`,
  sections: [
    {
      heading: '1. 四组对照场景：为什么不能只在合成封口函数里刷盘？',
      body: [
        '源码提交说明专门解释了为什么不能只把 `flush` 塞进 `_synthesize_abort_events_if_needed()`：外部任务取消时，旧逻辑在进入 `finally` 之前就先算完了受保护的未决中断 ID，导致在途写入的确认/凭证中断依然会被漏掉。现在整条链路在四个对照场景下各走各路：',
      ],
      bullets: [
        '**在途持久化**：写缓冲里还有刚发出的函数调用或事件，定向 `flush_session_for_abort_seal()` 等它落盘后再合成封口，避免已提交调用漏封。',
        '**有待确认/凭证中断**：延后到刷盘后再跑 `_guarded_call_ids()`，把在途落盘的 `REQUEST_CONFIRMATION` / `REQUEST_EUC` 纳入 `keep_open`，绝不误封待审批中断。',
        '**旧快照冲突**：若刷盘或写入抛出 `StaleSessionError`（或缓冲服务包在 `SessionPersistenceError.__cause__` 里），说明已有更新回合改写了存储，按 `INFO` 跳过迟到的中止封口以保全最新历史。',
        '**未实现定向 `flush_session()` 的服务**：只继承默认 `BaseSessionService.flush_session()` 或只覆写全局 `flush()` 的服务完全不触发中止刷盘，避免拖慢无关会话；普通生成器提前关闭（`aclose()`/`break`）和 Live 流亦保持独立路径不变。',
      ],
    },
  ],
  invariants: [
    '仅当 `session_service` 的类本身覆写 `flush_session()` 且会话 ID 非空时才执行中止前定向刷盘，绝不回退调用跨会话全量 `flush()`。',
    '受保护中断（`_guarded_call_ids`）必须在定向刷盘完成后再计算，防止误封在途落盘的确认或凭证中断。',
    '中止清理阶段遇到 `StaleSessionError`（含 `SessionPersistenceError` 包装）必须跳过封口以保护更新回合，其他刷盘异常记 `ERROR` 且不得掩盖原始取消。',
  ],
  crossRepoCompare: [
    {
      repo: 'bytedance/deer-flow',
      approach: '`execution_done_event` 清理栅栏 + Redis `release_completed` 取消安全租约释放',
      tradeoff: 'Deer-Flow 重在外部沙箱与分布式锁释放不被取消打断；Google ADK 重在会话写缓冲落盘与未决人工审批中断在取消封口前的一致性。',
    },
    {
      repo: 'National-Compute/allen',
      approach: '步进事务 `commit_step` + `OwnerFence` 屏障与 `Unknown` 效应停机',
      tradeoff: 'Allen 面向分布式崩溃接盘；ADK 的中止封口面向异步流取消时保持会话事件历史合法可续。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: '41368ebb',
      url: 'https://github.com/google/adk-python/commit/41368ebb9f7633e159c111998da839af4a1d4a29',
      change:
        '【T-27 首次建立】拆解 Google ADK `Runner.run_async` 中止封口前的定向 `flush_session()`、延后中断检查、旧快照跳过与生成器关闭/Live 流独立路径边界。',
    },
  ],
  engineeringChecklist: [
    '给异步写缓冲会话做取消封口时，先定向刷当前活会话的在途写入，再计算哪些审批/工具调用需要保持未闭合。',
    '检查 `flush_session` 覆写时看类属性而非实例属性，避免 mock 误判或退化触发全进程 `flush()`。',
    '遇到旧快照冲突（`StaleSessionError`）时跳过迟到的中止封口，绝不把新回合的历史盖坏。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'background-tasks'],
  relatedArticleIds: ['google-adk-context-architecture', 'anthropic-harness-long-running-apps'],
};

export default teardown;
