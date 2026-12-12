import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { SITE, seoPages, landingPages, htmlFile, heroPhotos, homeFaqs } from '../src/seo/pages.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const pngSize = (rel) => { const b = fs.readFileSync(path.join(root, rel)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const ldOf = (html) => JSON.parse(html.match(/<script type="application\/ld\+json" id="route-jsonld-schema">([\s\S]*?)<\/script>/)[1]);

test('generated HTML, sitemap and llms.txt match src/seo/pages.ts', () => {
  execFileSync(process.execPath, [path.join(root, 'scripts/seo-pages.mjs'), '--check'], { stdio: 'pipe' });
});

test('every page has a unique title, its own canonical URL and a social card that exists', () => {
  assert.equal(new Set(seoPages.map((p) => p.title)).size, seoPages.length);
  assert.equal(new Set(seoPages.map((p) => p.path)).size, seoPages.length);
  for (const page of seoPages) {
    const html = read(htmlFile(page));
    assert.match(html, new RegExp(`<link rel="canonical" href="${SITE}${page.path}">`), page.path);
    assert.ok(page.description.length <= 200, `${page.path} description is too long`);
    const og = html.match(/property="og:image" content="([^"]+)"/)[1].replace(SITE, 'public');
    const x = html.match(/name="twitter:image" content="([^"]+)"/)[1].replace(SITE, 'public');
    assert.deepEqual(pngSize(og), [1200, 630], og);
    assert.deepEqual(pngSize(x), [1200, 600], x);
  }
});

test('JSON-LD parses and carries FAQPage text identical to the visible FAQ', () => {
  for (const page of seoPages) {
    const graph = ldOf(read(htmlFile(page)))['@graph'];
    const faq = graph.find((n) => n['@type'] === 'FAQPage');
    if (!page.faqs) { assert.equal(faq, undefined); continue; }
    assert.deepEqual(faq.mainEntity.map((q) => q.name), page.faqs.map((f) => f.q), page.path);
  }
  const home = ldOf(read('index.html'))['@graph'];
  assert.ok(home.some((n) => n['@type'] === 'SoftwareApplication'));
  assert.equal(home.find((n) => n['@type'] === 'FAQPage').mainEntity.length, homeFaqs.length);
});

test('crawlers without JavaScript see the page text and links in the HTML', () => {
  for (const page of landingPages) {
    const html = read(htmlFile(page));
    assert.match(html, /<div id="root"><main class="prerender"><h1>/, page.path);
    for (const other of seoPages.filter((p) => p !== page)) assert.ok(html.includes(`href="${other.path}"`), `${page.path} links ${other.path}`);
  }
});

test('worked numbers on the SEO pages are right', () => {
  const vtu = read('vtu-sgpa-calculator.html');
  assert.ok(vtu.includes('97 ÷ 11 = 8.82'));          // (4×9 + 4×10 + 3×7) ÷ 11
  assert.ok(vtu.includes('a CGPA of 8.5 is 77.50%'));  // (8.5 − 0.75) × 10
  const pct = read('cgpa-to-percentage.html');
  assert.ok(pct.includes('80.75% under the CBSE 9.5 rule'));
  assert.ok(pct.includes('74.90% at Mumbai University')); // 7.4 × 8.5 + 12
  assert.ok(read('sgpa-vs-cgpa.html').includes('385 ÷ 45 = 8.56'));
  assert.ok(read('mit-gpa-calculator.html').includes('168 ÷ 36 = 4.67'));
  assert.ok(read('us-gpa-calculator.html').includes('36.3 ÷ 10 = 3.63'));
});

test('sitemap lists every page, robots.txt points to it and welcomes AI crawlers', () => {
  const sitemap = read('public/sitemap.xml');
  for (const page of seoPages) assert.ok(sitemap.includes(`<loc>${SITE}${page.path}</loc>`), page.path);
  const robots = read('public/robots.txt');
  assert.match(robots, /Sitemap: https:\/\/gradeforge\.poorvithmp\.com\/sitemap\.xml/);
  for (const bot of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Bingbot']) assert.match(robots, new RegExp(`User-agent: ${bot}`));
  assert.doesNotMatch(robots, /Disallow: \/\s*$/m);
  assert.match(read('public/llms.txt'), /^# GradeForge/);
});

test('each hero scale has desktop and mobile photos for both themes', () => {
  for (const stem of Object.values(heroPhotos)) {
    for (const size of ['desktop', 'mobile', 'desktop-light', 'mobile-light']) assert.ok(fs.existsSync(path.join(root, `public/hero/${stem}-${size}.webp`)), `${stem}-${size}`);
  }
});
