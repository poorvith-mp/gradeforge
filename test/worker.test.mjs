import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Each import gets its own module instance (the kit caches the site config per isolate).
let n = 0;
const loadWorker = async () => (await import(`../worker/index.js?case=${n++}`)).default;

const ASSETS = {
  async fetch(req) {
    const { pathname } = new URL(req.url);
    if (pathname === '/robots.txt') return new Response('User-agent: *\nAllow: /\n', { headers: { 'Content-Type': 'text/plain' } });
    return new Response('<!doctype html><html><head><title>GradeForge</title></head><body></body></html>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  },
};
const kvWith = (site) => ({ async get(key) { return key === 'site:gradeforge' ? site : null; } });
const get = (worker, path, env) => worker.fetch(new Request(`https://gradeforge.poorvithmp.com${path}`), { ASSETS, ...env }, { waitUntil() {} });

test('worker/site-kit.js is the kit, not an edited copy', () => {
  const src = fs.readFileSync(new URL('../worker/site-kit.js', import.meta.url), 'utf8');
  assert.match(src, /^\/\/ Site kit: runs in front of every public site Worker/);
  assert.match(src, /export function createSiteKit/);
});

test('pages get the security headers and a CSP without inline scripts', async () => {
  const worker = await loadWorker();
  const res = await get(worker, '/', { SITE_KV: kvWith(null) });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('Strict-Transport-Security'), /max-age=63072000/);
  assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(res.headers.get('X-Frame-Options'), 'DENY');
  assert.equal(res.headers.get('Referrer-Policy'), 'strict-origin-when-cross-origin');
  assert.equal(res.headers.get('Cross-Origin-Opener-Policy'), 'same-origin');
  assert.ok(res.headers.get('Permissions-Policy'));
  const csp = res.headers.get('Content-Security-Policy');
  assert.match(csp, /style-src [^;]*https:\/\/fonts\.googleapis\.com/);
  assert.match(csp, /font-src [^;]*https:\/\/fonts\.gstatic\.com/);
  assert.doesNotMatch(csp.match(/script-src [^;]*/)[0], /unsafe-inline|unsafe-eval/);
});

test('non-HTML responses get security headers but no CSP', async () => {
  const worker = await loadWorker();
  const res = await get(worker, '/robots.txt', { SITE_KV: kvWith(null) });
  assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(res.headers.get('Content-Security-Policy'), null);
});

test('maintenance mode returns 503 but /robots.txt stays 200', async () => {
  const worker = await loadWorker();
  const env = { SITE_KV: kvWith({ mode: 'maintenance', modeMessage: 'Back soon.' }) };
  const page = await get(worker, '/calculator', env);
  assert.equal(page.status, 503);
  assert.ok(page.headers.get('Retry-After'));
  assert.match(await page.text(), /Back soon\./);
  assert.ok(page.headers.get('Content-Security-Policy'));
  const robots = await get(worker, '/robots.txt', env);
  assert.equal(robots.status, 200);
});

test('a KV failure serves the site as normal', async () => {
  const worker = await loadWorker();
  const res = await get(worker, '/', { SITE_KV: { async get() { throw new Error('KV down'); } } });
  assert.equal(res.status, 200);
});
