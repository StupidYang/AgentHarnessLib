import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'codex-model-catalog-denial-cache-race',
  repo: "openai/codex",
  repoUrl: "https://github.com/openai/codex",
  language: "Rust",
  subsystem: "runtime-protocol",
  commitSha: "69820490a3b0ad6165d553142a0f6ffd8e2488b1",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "模型目录请求被明确拒绝时，正在读取的旧缓存还能发布吗？",
  subtitle: "把提供方拒绝写入内存状态，再让异步缓存读重新检查",
  domain: '模型路由',
  mechanisms: ['缓存复用', '并发控制', '身份绑定'],
  scenarios: ['模型选择与切换', '限制操作权限'],
  difficulty: "专家",
  readMinutes: 7,
  oneLiner: "模型选择器开始从磁盘读取 `private`，同一身份的在线目录请求在它发布结果前收到 403。Codex 先清空内存中的提供方目录并写入拒绝标记。读取旧条目的选择器随后只能看到受当前策略允许的目录。",
  keyFindings: [
    "明确认证拒绝先更新内存并发通知，再尽力使磁盘快照失效。",
    "缓存载入前与获得写锁后都检查拒绝身份，覆盖读 IO 中间发生拒绝的情况。",
    "自动网关目录失败可显示 bundled 目录；目录可见性不能证明推理许可。"
  ],
  sourceFiles: [
    {
      id: "deny",
      path: "codex-rs/models-manager/src/manager.rs",
      symbol: "fetch_and_update_models",
      lines: [
        1052,
        1143
      ],
      role: "标注拒绝、发布通知，再作持久缓存失效"
    },
    {
      id: "load",
      path: "codex-rs/models-manager/src/manager.rs",
      symbol: "try_load_cache",
      lines: [
        1259,
        1307
      ],
      role: "身份验证与持锁前后的拒绝检查"
    },
    {
      id: "race-test",
      path: "codex-rs/models-manager/src/manager_tests.rs",
      symbol: "gateway_denial_wins_over_a_concurrent_cache_read",
      lines: [
        2207,
        2250
      ],
      role: "加锁控制旧缓存读与拒绝的次序"
    },
    {
      id: "timeout-test",
      path: "codex-rs/models-manager/src/manager_tests.rs",
      symbol: "unavailable_gateway_catalog_records_error_with_bundled_fallback",
      lines: [
        2253,
        2270
      ],
      role: "首次超时的 bundled 结果及观测结果"
    }
  ],
  sections: [
    {
      heading: "给撤销结果单独一个状态",
      body: [
        "在线请求记录发起时的端点身份。如果是网关或显式配置的提供方目录，并拿到 401、403 或指定的凭据错误，代码先在锁内确认身份没有更换，再清空模型、ETag 和提供方 ID，保存被拒的身份。目录更新发 `None`，选择器更新单独发出。之后才处理磁盘，把匹配身份与版本的缓存条目标记失效，写盘失败时内存的拒绝仍成立。",
        "这里区分临时失败。普通超时直接离开在线分支，不走上述清空；自动发现的网关目录失败可以继续展示当前可用模型。对于自动网关的 403，清掉快照身份让选择器回到随包模型；凭据错误和显式目录还走不同错误返回。"
      ],
      evidence: [
        "deny"
      ]
    },
    {
      heading: "让准备发布旧条目的读者再看一次",
      body: [
        "先检查拒绝身份可以节省无用读取，但读缓存需要等待。缓存回来后检查版本、身份，再取内存写锁检查拒绝身份，最后才尝试应用条目。这个后置判断关闭了「先读到允许、再被在线请求拒绝、最后发布旧内容」的竞争窗口。",
        "回归先装入一个 `private` 模型，制造选择器读取和在线 ETag 刷新的交错，端点依次提供目录、403 和超时。断言选择器的结果与管理器当前列表均等于 bundled 内容。独立回归以初次超时为输入，确认 bundled fallback 同时记录 error。"
      ],
      evidence: [
        "load",
        "race-test",
        "timeout-test"
      ]
    }
  ],
  verification: {
    input: "假模型目录先装入 private，随后同身份读取缓存与返回 403 的刷新交错；再单独测试初次超时。",
    assertion: "缓存读和当前目录都回到 bundled，初次超时仍留 error 观测记录。",
    result: "仅静态核对固定版本源码与对应测试断言，未本地执行上游测试。",
    limit: "不覆盖真实网关授权、全部认证切换、持久缓存写失败后的跨进程行为。"
  },
  invariants: [
    "同身份明确撤销在异步读盘前后都能排除旧快照。",
    "临时目录失败保留已有成功状态，自动网关凭据错误单独返回。"
  ],
  engineeringChecklist: [
    "用屏障将 403 卡在旧缓存加载和发布之间，同时观察调用方列表与内存列表。",
    "给显式提供方和自动发现分别断言错误返回、目录来源和通知，不依据模型名猜测权限。"
  ]
};

export default article;
