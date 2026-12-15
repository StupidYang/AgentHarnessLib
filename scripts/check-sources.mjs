// Explicit, independent of check:data. Only reads the pinned upstream file.
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

async function loadRemote(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!response.ok) {
        await response.body?.cancel();
        throw new Error('HTTP ' + response.status);
      }
      return await response.text();
    } catch (error) {
      if (attempt >= 3 || /^HTTP 4/.test(error.message)) {
        throw new Error(error.cause?.code ?? error.message);
      }
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    }
  }
}

const args = process.argv.slice(2);
const local = args[0] === '--local' ? args.splice(0, 2)[1] : undefined;
if (!args.length || (local && args.length !== 1)) {
  throw new Error('用法 npm run check:sources -- [--local 上游仓库目录] 文章ID [其他文章ID ...]');
}
const known = new Set(readdirSync('src/data/teardowns').filter((p) => !['index.ts', 'meta.ts'].includes(p)));
const files = new Map();
const errors = [];
let checked = 0;
for (const id of args) {
  if (!known.has(id + '.ts')) throw new Error('未知文章 ' + id);
  const { default: article } = await import('../src/data/teardowns/' + id + '.ts');
  for (const source of article.sourceFiles) {
    const sha = source.commitSha ?? article.commitSha;
    const key = article.repo + '/' + sha + '/' + source.path;
    try {
      if (!/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(sha)) throw new Error('缺少完整版本');
      if (!files.has(key)) {
        let text;
        if (local) {
          text = execFileSync('git', ['-C', local, 'show', sha + ':' + source.path],
            { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
        } else {
          const url = 'https://raw.githubusercontent.com/' + key.split('/').map(encodeURIComponent).join('/');
          text = await loadRemote(url);
        }
        files.set(key, text.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n'));
      }
      const rows = files.get(key);
      if (source.id) {
        const [from, to] = source.lines;
        if (from < 1 || to < from || to > rows.length) throw new Error('行号超出文件');
        if (!rows.slice(from - 1, to).join('\n').includes(source.symbol)) {
          throw new Error('指定行未找到 ' + source.symbol);
        }
      }
      checked++;
    } catch (error) {
      errors.push(id + ' · ' + key + ' · ' + error.message);
    }
  }
}
console.log('已核对 ' + checked + ' 条固定版本引用。有 id 的引用另查行号与符号文本，逻辑结论仍需人工验证。');
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
}
