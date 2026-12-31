import assert from 'node:assert/strict';
import test from 'node:test';
import { appendFilters, facetOptions, filterTeardowns, indexTeardowns, parseFilters, toggleFacet } from '../src/teardownFilters.ts';

const article = {
  repo: 'a/one', language: 'Python / Go', domain: '工具调用', subsystem: 'runtime-protocol',
  mechanisms: ['重试与退避', '调用配对'], scenarios: ['工具回执丢失'], difficulty: '进阶',
  title: '保存工具结果', subtitle: '', oneLiner: '', keyFindings: [], sourceFiles: [{ path: 'resume.py' }],
};
const index = indexTeardowns([
  { ...article, id: 'first' },
  { ...article, id: 'second', repo: 'b/two', language: 'Go · TypeScript', mechanisms: ['调用配对'] },
  { ...article, id: 'third', language: 'Rust', mechanisms: ['检查点'], subsystem: 'memory', domain: '记忆系统' },
]);
const completed = new Set(['teardown:second']);
const select = (filters, query = '', subsystem = 'all') => filterTeardowns(index, filters, query, subsystem, completed);

test('重复参数按选择顺序往返，去除重复项并忽略未知标签', () => {
  const params = new URLSearchParams();
  appendFilters(params, { mechanism: ['调用配对', '重试与退避'], repo: ['b/two', 'a/one'] });
  params.append('mechanism', '调用配对');
  params.append('language', 'unknown');
  const filters = parseFilters(new URLSearchParams(params.toString()), facetOptions(index));
  assert.deepEqual(filters, { repo: ['b/two', 'a/one'], mechanism: ['调用配对', '重试与退避'] });
  assert.deepEqual(toggleFacet(filters, 'mechanism', '调用配对').mechanism, ['重试与退避']);
});

test('同组取并集，跨组取交集，计数保留同组的其他选项', () => {
  const { results, counts } = select({ language: ['Go', 'Python'], mechanism: ['重试与退避'] });
  assert.deepEqual(results.map(a => a.id), ['first']);
  assert.equal(counts.get('mechanism').get('调用配对'), 2);
  assert.equal(counts.get('language').get('Python'), 1);
  assert.equal(counts.get('language').get('Go'), 1);
  assert.equal(select({ language: ['Python', 'TypeScript'] }).results.length, 2);
  assert.equal(select({ repo: ['a/one', 'b/two'], language: ['Go'] }).results.length, 2);
});

test('打卡、旧子系统链接和多关键词都能与新维度组合', () => {
  assert.equal(select({ progress: ['已研读'], difficulty: ['进阶'] }).results[0].id, 'second');
  assert.equal(select({ progress: ['未研读'] }, '工具回执丢失 RESUME.PY', 'memory').results[0].id, 'third');
  assert.equal(select({ scenario: ['工具回执丢失'] }, '调用配对 Python').results.length, 1);
  assert.equal(select({ domain: ['记忆系统'], language: ['Go'] }).results.length, 0);
});
