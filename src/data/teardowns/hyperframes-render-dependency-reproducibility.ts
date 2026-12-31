import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hyperframes-render-dependency-reproducibility',
  repo: 'heygen-com/hyperframes',
  repoUrl: 'https://github.com/heygen-com/hyperframes',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '3eaf9df9fe76660a16ca1715b683817d8ee8c83e',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'HyperFrames 指定版本和浮动依赖，断网渲染时的解析契约为什么不一样？',
  subtitle: '拆解 `bundledScripts.ts` 的双层脚本解析：精确命中、断网替身与 SRI 完整性校验的硬拒绝边界。',
  domain: '沙箱与运行环境',
  mechanisms: ['版本校验', '结果校验'],
  scenarios: ['环境启动或退出'],
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    'Agent 生成的视频/动画页面引用了 `cdn.jsdelivr.net/npm/gsap@3.12/dist/gsap.min.js` 等外部脚本。断网或 CDN 抖动时，如果一律不替换，渲染浏览器直接报错；如果无视版本和 `integrity` 校验一律塞进宿主本地副本，又会静默破坏可复现性和子资源完整性契约。',
  keyFindings: [
    '`bundledScripts.ts` 把脚本解析拆成两层：`bundledScript()` 只匹配精确三维版本号 `gsap@3.x.y` 并查找宿主自带的同版本文件；`bundledGsapStandIn()` 仅在 CDN 拉取失败时作为替身，允许把 `gsap@3`、`gsap@3.12` 或其他 `3.x.y` 回退到宿主同名的核心或插件文件。',
    'CDN 可用时，非默认固定版（如 `3.12.5`）和浮动版（`3` / `3.12`）始终优先采用 CDN 返回的真实文件，不会悄悄改用宿主副本；断网时替身也会按文件名对齐（如 `ScrollTrigger.min.js` 只替换同名插件，绝不用核心 `gsap.min.js` 顶替）。',
    '凡是 `<script>` 标签带了 `integrity="..."`（SRI 校验）或不属于默认 jsDelivr CDN 的 GSAP 3（如 `gsap@2`、`gsap@4`、`gsap@3-beta`、`three` 或第三方镜像），绝不静默替换；若宿主副本不满足 SRI 摘要，会继续走网络拉取。',
  ],
  sourceFiles: [
    {
      id: 'bundled-exact',
      path: 'packages/producer/src/services/bundledScripts.ts',
      symbol: 'bundledScript',
      lines: [9, 35],
      role: '定义默认 CDN 精确版本正则 `DEFAULT_CDN_GSAP_3` 与按版本目录读取宿主自带字节的 `bundledScript()`。',
    },
    {
      id: 'bundled-standin',
      path: 'packages/producer/src/services/bundledScripts.ts',
      symbol: 'bundledGsapStandIn',
      lines: [37, 42],
      role: '仅在网络不可用时按 `DEFAULT_CDN_ANY_GSAP_3` 匹配浮动/其他 GSAP 3 版本并返回宿主同名文件字节。',
    },
    {
      id: 'test-cdn-and-sri',
      path: 'packages/producer/src/services/bundledScripts.test.ts',
      symbol: 'is never replaced when its tag pins its bytes',
      lines: [114, 175],
      role: '对照 `3.12.5` 与浮动版 `3`/`3.12` 在 CDN 可用、CDN 失败以及携带 `integrity` 属性时的解析差异。',
    },
    {
      id: 'test-plugin-and-digest',
      path: 'packages/producer/src/services/bundledScripts.test.ts',
      symbol: 'downloads when the host\'s copy fails the tag\'s integrity metadata',
      lines: [176, 206],
      role: '验证伪 GSAP 3 标签不替换、同名插件只按同名文件替身，以及宿主副本未通过 SRI 摘要时改为下载。',
    },
  ],
  diagramTitle: 'HyperFrames 外部 GSAP 3 脚本的四象限解析契约',
  diagramCaption: '把生成产物的外部依赖解析做成明确契约：允许无 SRI 的 GSAP 3 断网兜底，严守 SRI 与非目标依赖红线。',
  diagramSvg: `<svg viewBox="0 0 820 246" width="820" height="246" role="img" aria-label="HyperFrames 外部脚本解析契约">
  <rect x="1" y="1" width="818" height="244" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="206" height="164" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="119" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">&lt;script src="..."&gt;</text>
  <text x="119" y="78" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">检查 URL、版本形态、</text>
  <text x="119" y="102" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">CDN 可达性与</text>
  <text x="119" y="126" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--text)">integrity 属性</text>

  <path d="M226 52h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M226 104h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M226 156h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="254" y="18" width="550" height="48" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="270" y="39" font-size="12" font-weight="700" fill="var(--accent)">CDN 可用（非默认固定版 3.12.5 或浮动版 3 / 3.12）</text>
  <text x="270" y="57" font-size="11.5" fill="var(--text-secondary)">采用 CDN 返回文件；若宿主副本未过 SRI 摘要同样走 CDN 下载</text>

  <rect x="254" y="76" width="550" height="48" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="270" y="97" font-size="12" font-weight="700" fill="var(--accent)">CDN 不可用 + 无 integrity + 默认 CDN GSAP 3</text>
  <text x="270" y="115" font-size="11.5" fill="var(--text)">bundledGsapStandIn() 用宿主同名文件兜底并记 warning（插件对齐同名文件）</text>

  <rect x="254" y="134" width="550" height="48" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="270" y="155" font-size="12" font-weight="700" fill="var(--accent)">带 integrity 或非默认 CDN GSAP 3（如 gsap@4 / three / 镜像）</text>
  <text x="270" y="173" font-size="11.5" fill="var(--text-secondary)">绝不静默替换，保留原始契约边界</text>

  <rect x="16" y="196" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="219" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">仅覆盖默认 jsDelivr 的 GSAP 3 脚本内联，不承诺整份项目离线渲染或与在线预览逐像素等价。</text>
</svg>`,
  sections: [
    {
      heading: '把生成产物的外部脚本解析当成可验证契约',
      body: [
        '当 Agent 生成带动画脚本的 HTML 交给无头浏览器渲染时，页面里经常夹杂固定版（如 `gsap@3.12.5`）和浮动版（如 `gsap@3`、`gsap@3.12`）的 CDN 链接。如果渲染环境断网或目标 CDN 被拦截，外部 `<script>` 加载失败就会让整个画面定格；但如果在在线状态下就强行替换所有链接，又会让渲染结果偏离用户指定的版本。',
        'HyperFrames（commit `3eaf9df9`）在 `bundledScripts.ts` 里把“精确本地版本”和“断网替身”分成两个函数：`bundledScript()` 只匹配 `DEFAULT_CDN_GSAP_3`（三维精确版本号）并查找宿主自带的对应版本目录；`bundledGsapStandIn()` 则在 CDN 拉取失败后兜底，按 `DEFAULT_CDN_ANY_GSAP_3` 接受主/次浮动版本，并按同一文件名读取宿主自带的 GSAP 或同名插件（例如 `ScrollTrigger.min.js` 只替换 `ScrollTrigger.min.js`）。',
      ],
      evidence: ['bundled-exact', 'bundled-standin', 'test-plugin-and-digest'],
    },
    {
      heading: 'SRI 校验红线与离线能力的真实边界',
      body: [
        '测试套件 `bundledScripts.test.ts` 划出了三条不可逾越的红线：第一，只要 CDN 正常响应，非默认固定版和浮动版都保持使用 CDN 的真实脚本，绝不偷换；第二，只要 `<script>` 标签声明了 `integrity="sha384-..."` 锁定字节哈希，断网时绝不用宿主替身静默顶替，且当宿主本地副本未通过标签的 `sha256-...` 摘要校验时，会改为从网络拉取匹配摘要的文件；第三，`gsap@2`、`gsap@4`、`gsap@3-beta`、`three` 或第三方镜像域名一律不触发替身。',
        '同样重要的是不要夸大这套机制的能力：它只解决默认 jsDelivr 上 GSAP 3 核心与同名插件的内联回退，并不保证包含其他第三方库、远程字体或远端图片的整份项目都能离线渲染，也不保证断网使用替身版本后的动画表现与线上指定版本逐帧等价。',
      ],
      evidence: ['test-cdn-and-sri', 'test-plugin-and-digest'],
    },
  ],
  verification: {
    input:
      '固定提交 `3eaf9df9` 的 `bundledScripts.ts` 与 `bundledScripts.test.ts`：对照 `gsap@3.12.5`、浮动版 `3`/`3.12`、`ScrollTrigger.min.js`、带 `integrity` 属性以及 `gsap@4`/`three`/第三方镜像在 mock fetch 成功与失败下的内联结果。',
    assertion:
      'CDN 可用时采用网络文件；CDN 失败且无 `integrity` 时按同名文件内联宿主副本并记 warning；带 `integrity` 或非默认 CDN GSAP 3 绝不静默替换；宿主副本未过 SRI 校验时走网络下载。',
    result:
      '本轮未在本地运行 HyperFrames 测试套件；结论基于固定提交 `3eaf9df9fe76660a16ca1715b683817d8ee8c83e` 源码与单元测试静态核对，并通过 `npm run check:sources` 在线校验全部 4 条引用路径、行号与符号文本。',
    limit:
      '未执行本地测试；仅核验默认 jsDelivr GSAP 3 内联路径，不覆盖整站离线渲染、其他 CDN 库或真实浏览器渲染等价性。',
    command:
      '在 hyperframes 仓库根目录安装依赖后运行：bun test packages/producer/src/services/bundledScripts.test.ts',
  },
  invariants: [
    'CDN 可用时，非默认固定版与浮动版 GSAP 3 必须保留 CDN 响应字节，不得静默替换为宿主替身。',
    '带有 `integrity`（SRI）属性的脚本标签不得被不匹配摘要的宿主副本静默替换。',
    '断网替身只作用于默认 jsDelivr 的 GSAP 3 路径，且严格按文件名对齐（核心与插件互不顶替）。',
  ],
  codeExcerpts: [
    {
      title: '精确版本匹配与断网同名替身分离',
      lang: 'typescript',
      code: `const EXACT = /^https:\\/\\/cdn\\.jsdelivr\\.net\\/npm\\/gsap@(3\\.\\d+\\.\\d+)\\/dist\\/([A-Za-z]+\\.min\\.js)$/;
const ANY_V3 = /^https:\\/\\/cdn\\.jsdelivr\\.net\\/npm\\/gsap@3(?:\\.\\d+){0,2}\\/dist\\/([A-Za-z]+\\.min\\.js)$/;

// 在线优先精确版/网络拉取；仅在无 integrity 且网络失败时用 ANY_V3 匹配宿主同名文件`,
      caption: '摘自 `bundledScripts.ts` 的两条正则边界：把精确版本命中与断网替身显式拆开。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: '3eaf9df',
      url: 'https://github.com/heygen-com/hyperframes/commit/3eaf9df9fe76660a16ca1715b683817d8ee8c83e',
      change: '在渲染脚本内联服务中区分精确版本、浮动版本断网替身与 SRI 完整性拒绝边界。',
    },
  ],
  engineeringChecklist: [
    '给 Agent 生成产物的外部依赖做断网兜底时，先检查是否存在 SRI `integrity` 锁定，有校验哈希的资源绝不能用不同版本静默顶替。',
    '把“在线优先真实依赖”和“断网同名替身”写成独立分支，并在触发替身时打 warning 日志提醒产物与在线版本可能存在差异。',
    '用正则限定依赖白名单时，专门补测 `v30`、`v4`、`v3-beta` 等形似版本号，防止前缀误匹配。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-harness-engineering', 'anthropic-building-effective-agents'],
};

export default teardown;
