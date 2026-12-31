import fs from 'node:fs';
import path from 'node:path';
import { DIFFICULTIES, DOMAINS, MECHANISMS, SCENARIOS } from '../src/data/teardownTaxonomy.ts';

const root = process.cwd();
// Normalize CRLF so the checks behave the same on Windows checkouts (core.autocrlf=true) and on CI.
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8').replace(/\r\n/g, '\n');

const errors = [];
const warn = (msg) => console.warn(`  [WARN] ${msg}`);
const fail = (msg) => errors.push(msg);

// 1. Collect DiagramIds implemented in DiagramRenderer.tsx
const diagramSrc = read('src/components/DiagramRenderer.tsx');
const diagramCases = [...diagramSrc.matchAll(/case '([a-z0-9-]+)':/g)].map((m) => m[1]);
const diagramSet = new Set(diagramCases);
const countMatch = diagramSrc.match(/export const DIAGRAM_COUNT\s*=\s*(\d+)/);
if (!countMatch || Number(countMatch[1]) !== diagramSet.size) {
  fail(
    `DIAGRAM_COUNT (${countMatch?.[1] ?? 'missing'}) does not match actual SVG case count (${diagramSet.size}) in DiagramRenderer.tsx`
  );
}

// 2. Collect Lessons
const lessonsSrc = read('src/data/fundamentals.ts');
const lessonIds = [...lessonsSrc.matchAll(/\n  \{\n    id: '([a-z0-9-]+)',/g)].map((m) => m[1]);
const lessonSet = new Set(lessonIds);
if (lessonIds.length !== lessonSet.size) fail('Duplicate lesson IDs in src/data/fundamentals.ts');

// 3. Collect Labs
const labsSrc = read('src/data/labs.ts');
const labIds = [...labsSrc.matchAll(/\n  \{\n    id: '([a-z0-9-]+)',/g)].map((m) => m[1]);
const labSet = new Set(labIds);
if (labIds.length !== labSet.size) fail('Duplicate lab IDs in src/data/labs.ts');

// 4. Collect Articles across all vendor files
const articleFiles = [
  ['openai', 'src/data/articlesOpenAI.ts'],
  ['anthropic', 'src/data/articlesAnthropic.ts'],
  ['google', 'src/data/articlesGoogle.ts'],
  [null, 'src/data/articlesEngineering.ts'],
];

const engineeringPublishers = new Set(['deepseek', 'meituan', 'ant', 'didi', 'langchain']);
const sourceUrls = new Set();
const articleIds = [];
const articleVendorMap = new Map();

for (const [expectedVendor, file] of articleFiles) {
  const src = read(file);
  const blocks = src.split(/\n  \{\n    id: '/).slice(1);
  for (const block of blocks) {
    const id = block.split("'")[0];
    articleIds.push(id);
    const publisher = block.match(/vendor: '([a-z]+)'/)?.[1];
    if (!publisher || (expectedVendor ? publisher !== expectedVendor : !engineeringPublishers.has(publisher))) {
      fail(file + ': invalid publisher for "' + id + '"');
    }
    if (publisher && !id.startsWith(publisher + '-')) fail(file + ': ID must start with publisher for "' + id + '"');
    articleVendorMap.set(id, publisher);

    const urlMatch = block.match(/url: '(https?:\/\/[^']+)'/);
    if (!urlMatch || !urlMatch[1].startsWith('https://')) {
      fail(`${file}: article "${id}" is missing a valid https:// url`);
    }

    if (urlMatch?.[1]) {
      if (sourceUrls.has(urlMatch[1])) fail(file + ': repeated article source URL for "' + id + '"');
      sourceUrls.add(urlMatch[1]);
    }

    if (block.includes('    sourceArchive:')) {
      const metadata = block.match(/\n    sourceArchive: \{([\s\S]*?)\n    \},/)?.[1] ?? '';
      const archive = metadata.match(/path: '(sources\/[a-z0-9.-]+\.(?:html|pdf))'/)?.[1];
      const archiveFile = archive ? path.join(root, 'public', archive) : null;
      if (!archiveFile || !fs.existsSync(archiveFile) || !/label: '[^']+'/.test(metadata)) {
        fail(file + ': missing licensed source copy for "' + id + '"');
      } else if (archive.endsWith('.pdf')) {
        if (!/note: '[^']+'/.test(metadata) || !/licenseUrl: 'https:\/\/[^']+'/.test(metadata) ||
            fs.readFileSync(archiveFile).subarray(0, 5).toString() !== '%PDF-') {
          fail(file + ': PDF copy needs a valid file, attribution and license for "' + id + '"');
        }
      }
    }

    for (const field of ['officialZhUrl', 'readingHtmlUrl']) {
      const match = block.match(new RegExp(`\\n    ${field}: '([^']+)'`));
      if (!block.includes(`    ${field}:`)) continue;
      try {
        const target = new URL(match?.[1] ?? '');
        if (target.protocol !== 'https:' || target.username || target.password || target.href === urlMatch?.[1]) {
          fail(`${file}: article "${id}" has invalid ${field}`);
        }
      } catch {
        fail(`${file}: article "${id}" has invalid ${field}`);
      }
    }

    if (block.includes('    licensedTranslation:')) {
      const metadata = block.match(/\n    licensedTranslation: \{([\s\S]*?)\n    \},/)?.[1] ?? '';
      const source = metadata.match(/sourceUrl: '(https:\/\/[^']+)'/)?.[1];
      const license = metadata.match(/licenseFile: '(licenses\/[a-z0-9.-]+\.txt)'/)?.[1];
      if (!source || !license || !fs.existsSync(path.join(root, 'public', license)) ||
          !/credit: '[^']+'/.test(metadata) || !/licenseName: '[^']+'/.test(metadata)) {
        fail(file + ': licensed translation "' + id + '" needs a source, attribution and published license');
      }
    }

    const sortMatch = block.match(/sortOrder: (\d+)/);
    if (!sortMatch || !/^202\d(0[1-9]|1[0-2])$/.test(sortMatch[1])) {
      fail(`${file}: article "${id}" has invalid sortOrder "${sortMatch?.[1]}" (expected YYYYMM)`);
    }

    const diagMatch = block.match(/diagramId: '([a-z0-9-]+)'/);
    if (diagMatch) {
      const diag = diagMatch[1];
      if (!diagramSet.has(diag)) {
        fail(`${file}: article "${id}" references unknown diagramId "${diag}"`);
      }
      const otherVendors = ['openai', 'anthropic', 'google'].filter((v) => v !== publisher);
      for (const ov of otherVendors) {
        if (diag.startsWith(`${ov}-`)) {
          fail(`${file}: article "${id}" (${publisher}) reuses another vendor's diagram "${diag}"`);
        }
      }
    }

    const relLessonsMatch = block.match(/relatedLessonIds: \[([\s\S]*?)\]/);
    if (relLessonsMatch) {
      for (const m of relLessonsMatch[1].matchAll(/'([a-z0-9-]+)'/g)) {
        if (!lessonSet.has(m[1])) {
          fail(`${file}: article "${id}" references unknown relatedLessonId "${m[1]}"`);
        }
      }
    }
  }
}

const articleSet = new Set(articleIds);
if (articleIds.length !== articleSet.size) fail('Duplicate article IDs detected across vendor files');

// 5. Validate Lesson -> Article links & diagramIds
for (const m of lessonsSrc.matchAll(/diagramId: '([a-z0-9-]+)'/g)) {
  if (!diagramSet.has(m[1])) fail(`fundamentals.ts references unknown diagramId "${m[1]}"`);
}
for (const block of lessonsSrc.matchAll(/relatedArticleIds: \[([\s\S]*?)\]/g)) {
  for (const m of block[1].matchAll(/'([a-z0-9-]+)'/g)) {
    if (!articleSet.has(m[1])) fail(`fundamentals.ts references unknown relatedArticleId "${m[1]}"`);
  }
}

// 6. Validate Labs -> Article / Lesson / Diagram links
for (const m of labsSrc.matchAll(/diagramId: '([a-z0-9-]+)'/g)) {
  if (!diagramSet.has(m[1])) fail(`labs.ts references unknown diagramId "${m[1]}"`);
}
for (const m of labsSrc.matchAll(/articleId: '([a-z0-9-]+)'/g)) {
  if (!articleSet.has(m[1])) fail(`labs.ts references unknown articleId "${m[1]}"`);
}
for (const block of labsSrc.matchAll(/relatedLessonIds: \[([\s\S]*?)\]/g)) {
  for (const m of block[1].matchAll(/'([a-z0-9-]+)'/g)) {
    if (!lessonSet.has(m[1])) fail(`labs.ts references unknown relatedLessonId "${m[1]}"`);
  }
}

// 7. Validate Roadmap & Knowledge Graph references
const roadmapSrc = read('src/data/roadmap.ts');
for (const m of roadmapSrc.matchAll(/type: '(lesson|article)',\s*targetId: '([a-z0-9-]+)'/g)) {
  const [, type, tid] = m;
  if (type === 'lesson' && !lessonSet.has(tid)) fail(`roadmap.ts references unknown lesson "${tid}"`);
  if (type === 'article' && !articleSet.has(tid)) fail(`roadmap.ts references unknown article "${tid}"`);
}
for (const m of roadmapSrc.matchAll(/linkType: '(lesson|article)',\s*targetId: '([a-z0-9-]+)'/g)) {
  const [, type, tid] = m;
  if (type === 'lesson' && !lessonSet.has(tid)) fail(`GRAPH_NODES references unknown lesson "${tid}"`);
  if (type === 'article' && !articleSet.has(tid)) fail(`GRAPH_NODES references unknown article "${tid}"`);
}

const graphNodeIds = new Set([...roadmapSrc.matchAll(/id: '(n-[a-z0-9-]+)'/g)].map((m) => m[1]));
for (const m of roadmapSrc.matchAll(/from: '(n-[a-z0-9-]+)',\s*to: '(n-[a-z0-9-]+)'/g)) {
  if (!graphNodeIds.has(m[1])) fail(`GRAPH_EDGES references unknown from node "${m[1]}"`);
  if (!graphNodeIds.has(m[2])) fail(`GRAPH_EDGES references unknown to node "${m[2]}"`);
}


const lessonBlocks = lessonsSrc.split(/\n  \{\n    id: '/).slice(1);
const lessonNumbers = new Map(lessonBlocks.map((block) => [
  block.split("'")[0],
  block.match(/number: '(\d{2})'/)?.[1],
]));
for (const block of lessonBlocks) {
  const id = block.split("'")[0];
  const diagramStep = block.match(/diagramCaption: 'Step (\d{2})/i)?.[1];
  if (diagramStep && diagramStep !== lessonNumbers.get(id)) {
    fail('Course diagram caption mismatches lesson "' + id + '"');
  }
}

const setupPackage = lessonBlocks[0]?.match(/filename: 'nano-harness\/package\.json',[\s\S]*?code: `([^`]+)`/)?.[1];
if (!setupPackage) {
  fail('Missing Step 00 package.json example');
} else {
  const { scripts } = JSON.parse(setupPackage);
  for (const block of lessonBlocks) {
    const number = block.match(/number: '(\d{2})'/)?.[1];
    const entry = block.match(/terminalPreview: `[\s\S]*?\$ npx tsx ([\w.-]+\.ts)/)?.[1];
    const filename = block.match(/filename: 'nano-harness\/([\w.-]+\.ts)'/)?.[1];
    if (!number || !entry || entry !== filename || scripts?.['s' + number] !== 'tsx ' + entry) {
      fail('Step ' + number + ' has mismatched sample filename, launch command or package script');
    }
  }
}
const roadmapLessonTargets = [...roadmapSrc.matchAll(/type: 'lesson',\s*targetId: '([a-z0-9-]+)'/g)].map((m) => m[1]);
for (const id of lessonSet) {
  if (roadmapLessonTargets.filter((target) => target === id).length !== 1) {
    fail('Roadmap must include lesson "' + id + '" exactly once');
  }
}
for (const m of roadmapSrc.matchAll(/sublabel: 'Step (\d{2})[^']*',(?:(?!\n  \},)[\s\S])*?linkType: 'lesson',\s*targetId: '([a-z0-9-]+)'/g)) {
  if (lessonNumbers.get(m[2]) !== m[1]) fail('Graph step label mismatches lesson "' + m[2] + '"');
}

// 8. Validate plugin-based Source Teardowns (src/data/teardowns/*.ts)
const teardownsDir = path.join(root, 'src/data/teardowns');
const validSubsystems = new Set(['compaction', 'memory', 'subagent', 'retrieval', 'runtime-protocol', 'sandbox', 'evals-observability']);
const teardownIds = new Set();
const checklistOwners = new Map();
if (fs.existsSync(teardownsDir)) {
  const files = fs
    .readdirSync(teardownsDir)
    .filter((f) => f.endsWith('.ts') && f !== 'index.ts' && f !== 'meta.ts');
  for (const file of files) {
    const slug = file.replace(/\.ts$/, '');
    const src = read(`src/data/teardowns/${file}`);
    const id = src.match(/\n  id: '([a-z0-9-]+)'/)?.[1];
    if (!id || id !== slug) {
      fail(`src/data/teardowns/${file}: id ("${id ?? 'missing'}") must match filename "${slug}"`);
    } else if (teardownIds.has(id)) {
      fail(`src/data/teardowns/${file}: duplicate teardown id "${id}"`);
    } else {
      teardownIds.add(id);
    }

    const { default: article } = await import('../src/data/teardowns/' + file);
    // Catch copied task briefs and whole checklists. Source semantics still need review.
    const paragraphs = article.sections.flatMap((section) => section.body ?? []);
    if (paragraphs.some((p) => /本轮复核默认分支改动|建议验收[：:]/.test(p))) {
      fail(file + ': replace task-board instructions with a worked example');
    }
    const checklist = article.engineeringChecklist.map((line) => line.replace(/\s+/g, '')).sort();
    if (checklist.length >= 2) {
      const key = JSON.stringify(checklist);
      if (checklistOwners.has(key)) {
        fail(file + ': engineering checklist duplicates ' + checklistOwners.get(key));
      }
      checklistOwners.set(key, file);
    }
    const fullSha = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/;
    if (!fullSha.test(article.commitSha)) fail(file + ': use a full Git object ID');
    if (!/^[\w.-]+\/[\w.-]+$/.test(article.repo) || article.repoUrl !== 'https://github.com/' + article.repo) {
      fail(file + ': repoUrl must match repo');
    }
    if (!validSubsystems.has(article.subsystem)) fail(file + ': invalid subsystem');
    if (!DOMAINS.includes(article.domain)) fail(file + ': invalid domain');
    if (!DIFFICULTIES.includes(article.difficulty)) fail(file + ': invalid difficulty');
    for (const [field, vocabulary, max] of [
      ['mechanisms', MECHANISMS, 3],
      ['scenarios', SCENARIOS, 2],
    ]) {
      const tags = article[field];
      if (!Array.isArray(tags) || tags.length < 1 || tags.length > max ||
          new Set(tags).size !== tags.length || [...tags].some(tag => !vocabulary.includes(tag))) {
        fail(`${file}: ${field} requires 1–${max} distinct values from teardownTaxonomy.ts`);
      }
    }
    if (!article.sourceFiles?.length) fail(file + ': missing sources');
    const keys = new Set();
    for (const source of article.sourceFiles ?? []) {
      if (!source.path || /(^\/|\\|[?#]|(^|\/)\.\.(\/|$))/.test(source.path)) fail(file + ': invalid source path');
      if (source.commitSha !== undefined && !fullSha.test(source.commitSha)) fail(file + ': invalid source version');
      if (!source.id?.trim() || keys.has(source.id) || !source.symbol?.trim()) fail(file + ': invalid evidence ' + source.id);
      keys.add(source.id);
      const [from, to] = source.lines ?? [];
      if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || from > to) fail(file + ': invalid line range');
    }
    for (const section of article.sections) {
      if (!section.evidence?.length) fail(file + ': missing evidence in ' + section.heading);
    }
    const used = new Set(article.sections.flatMap((section) => section.evidence ?? []));
    for (const key of used) if (!keys.has(key)) fail(file + ': unknown evidence ' + key);
    for (const key of keys) if (!used.has(key)) fail(file + ': unused evidence ' + key);
    for (const key of ['input', 'assertion', 'result', 'limit']) {
      if (!article.verification?.[key]?.trim()) fail(file + ': missing verification.' + key);
    }

    const svgMatch = src.match(/\n  diagramSvg: `([\s\S]*?)`,/);
    if (svgMatch) {
      const svg = svgMatch[1].trim();
      if (!svg.startsWith('<svg ') || /<script\b|on[a-z]+\s*=/i.test(svg)) {
        fail(`src/data/teardowns/${file}: diagramSvg must be a static <svg ...> without script/event handlers`);
      }
    }

    const relLessons = src.match(/relatedLessonIds: \[([\s\S]*?)\]/)?.[1];
    if (relLessons) {
      for (const m of relLessons.matchAll(/'([a-z0-9-]+)'/g)) {
        if (!lessonSet.has(m[1])) fail(`src/data/teardowns/${file}: unknown relatedLessonId "${m[1]}"`);
      }
    }
    const relArticles = src.match(/relatedArticleIds: \[([\s\S]*?)\]/)?.[1];
    if (relArticles) {
      for (const m of relArticles.matchAll(/'([a-z0-9-]+)'/g)) {
        if (!articleSet.has(m[1])) fail(`src/data/teardowns/${file}: unknown relatedArticleId "${m[1]}"`);
      }
    }
  }
}

// Compare the checked-in snapshot with the monitoring configuration without making network requests.
const watch = JSON.parse(read('watch/repos.json'));
const snapshot = JSON.parse(read('src/data/radarSnapshot.json'));
const watched = new Set();
for (const repo of watch.repos) {
  for (const name of [repo.repo, ...(repo.aliases ?? [])]) {
    if (watched.has(name.toLowerCase())) fail('Duplicate repository or alias ' + name);
    watched.add(name.toLowerCase());
  }
  const entry = snapshot.repos.find((r) => r.repo === repo.repo);
  if (!entry || entry.track !== repo.track || entry.language !== repo.language
      || JSON.stringify(entry.aliases) !== JSON.stringify(repo.aliases ?? [])
      || JSON.stringify(entry.subsystems) !== JSON.stringify(repo.subsystems)) {
    fail(repo.repo + ': missing or outdated snapshot, run npm run watch:repos');
  }
  if (!repo.pathPrefixes?.length || !repo.subsystems.every((s) => validSubsystems.has(s))) {
    fail(repo.repo + ': missing path prefixes or invalid subsystem');
  }
}
if (watch.repos.length !== snapshot.repos.length || !read('watch/radar-latest.md').startsWith('# 前沿雷达 · ' + snapshot.generatedAt)) {
  fail('Radar files out of sync');
}

if (errors.length > 0) {
  console.error('❌ Knowledge base data validation FAILED:\n');
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(
  `✅ Data check passed: ${teardownIds.size} teardowns, ${lessonSet.size} lessons, ${labSet.size} labs, ${articleSet.size} articles, ${diagramSet.size} SVG diagrams, ${graphNodeIds.size} graph nodes — local references checked.`
);
void warn;
