import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The content schema's defaults must be exactly the text the site shows today,
// so a site with nothing published looks the same as before.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const schema = JSON.parse(fs.readFileSync(path.join(root, 'public/_kit/content-schema.json'), 'utf8'));
const fields = schema.groups.flatMap((g) => g.fields);

const srcFiles = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (p.endsWith('.tsx')) srcFiles.push(p);
  }
})(path.join(root, 'src'));
const src = srcFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

// siteText('key', 'fallback') or siteText('key', "fallback") with a literal fallback.
const fallbacks = new Map();
for (const m of src.matchAll(/siteText\('([^']+)', (?:'([^']*)'|"([^"]*)")\)/g)) fallbacks.set(m[1], m[2] ?? m[3]);

test('schema is well formed and keys are unique', () => {
  assert.equal(schema.site, 'gradeforge');
  const keys = fields.map((f) => f.key);
  assert.equal(new Set(keys).size, keys.length);
  for (const f of fields) {
    assert.ok(['text', 'long', 'image', 'list'].includes(f.type), f.key);
    assert.equal(typeof f.default, 'string', f.key);
    if (f.max) assert.ok(f.default.length <= f.max, `${f.key} default is longer than max`);
    if (f.type === 'list') assert.ok(Array.isArray(JSON.parse(f.default)) && f.itemFields?.length, f.key);
  }
});

test('text defaults match the fallbacks in the code', () => {
  for (const f of fields) {
    if (f.key.startsWith('page:') || f.type === 'list' || f.key === 'about.author.body') continue;
    assert.ok(fallbacks.has(f.key), `no siteText('${f.key}', ...) in src`);
    assert.equal(f.default, fallbacks.get(f.key), f.key);
  }
});

test('page title and description defaults match MetaTags', () => {
  for (const [, title, description, canonical] of src.matchAll(/<MetaTags\s+title="([^"]*)"\s+description="([^"]*)"\s+canonicalPath="([^"]*)"/g)) {
    assert.equal(fields.find((f) => f.key === `page:${canonical}:title`)?.default, title, canonical);
    assert.equal(fields.find((f) => f.key === `page:${canonical}:description`)?.default, description, canonical);
  }
});

test('every data-cms key in the code is in the schema', () => {
  const keys = new Set(fields.map((f) => f.key));
  for (const m of src.matchAll(/data-cms="([^"]+)"/g)) assert.ok(keys.has(m[1]), `${m[1]} missing from schema`);
});

test('FAQ default questions are the ones on the Docs page', () => {
  const docs = fs.readFileSync(path.join(root, 'src/pages/DocsPage.tsx'), 'utf8');
  for (const item of JSON.parse(fields.find((f) => f.key === 'docs.faq').default)) assert.ok(docs.includes(item.question), item.question);
});
