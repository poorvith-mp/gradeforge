import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const asset = (name) => readFile(new URL(`../public/${name}`, import.meta.url));
const pngSize = (source) => ({ width: source.readUInt32BE(16), height: source.readUInt32BE(20) });

test('GradeForge ships the approved academic identity', async () => {
  const [logo, cover, favicon, apple, og, icon192, icon512, ...pages] = await Promise.all([
    asset('logo-mark.svg'), asset('cover.svg'), asset('favicon.png'), asset('apple-touch-icon.png'), asset('og.png'),
    asset('icons/icon-192.png'), asset('icons/icon-512.png'),
    ...['index.html', 'calculator.html', 'about.html', 'docs.html', 'contact.html'].map((name) => readFile(new URL(`../${name}`, import.meta.url), 'utf8')),
  ]);
  assert.match(logo.toString(), /<title[^>]*>GradeForge logo<\/title>/);
  assert.match(cover.toString(), /Calculate SGPA and CGPA without a spreadsheet\./);
  assert.deepEqual(pngSize(favicon), { width: 32, height: 32 });
  const ico = await asset('favicon.ico');
  assert.equal(ico.readUInt16LE(2), 1, 'favicon.ico is an icon file');
  assert.deepEqual([0, 1, 2].map((i) => ico[6 + 16 * i]), [16, 32, 48]);
  assert.deepEqual(pngSize(apple), { width: 180, height: 180 });
  assert.deepEqual(pngSize(og), { width: 1200, height: 630 });
  assert.deepEqual(pngSize(icon192), { width: 192, height: 192 });
  assert.deepEqual(pngSize(icon512), { width: 512, height: 512 });
  for (const page of pages) {
    assert.match(page, /rel="apple-touch-icon" href="\/apple-touch-icon\.png"/);
    // Scrapers (Product Hunt, favicon services) that skip SVG icons need the .ico and PNG.
    assert.match(page, /<link rel="icon" href="\/favicon\.ico" sizes="48x48">/);
    assert.match(page, /<link rel="icon" href="\/favicon\.png" sizes="32x32" type="image\/png">/);
    assert.match(page, /property="og:image" content="https:\/\/gradeforge\.poorvithmp\.com\/social\/og-[a-z]+\.png"/);
  }
});

test('the README shows the same logo and cover the site ships', async () => {
  const [readmeLogo, siteLogo, readmeCover, siteCover, readme] = await Promise.all([
    readFile(new URL('../docs/assets/logo.svg', import.meta.url), 'utf8'),
    readFile(new URL('../public/logo-mark.svg', import.meta.url), 'utf8'),
    readFile(new URL('../docs/assets/cover.png', import.meta.url)),
    readFile(new URL('../public/social/og-home.png', import.meta.url)),
    readFile(new URL('../README.md', import.meta.url), 'utf8'),
  ]);
  assert.equal(readmeLogo.replace(/\r\n/g, '\n').trim(), siteLogo.replace(/\r\n/g, '\n').trim());
  assert.ok(readmeCover.equals(siteCover), 'docs/assets/cover.png must be a copy of public/social/og-home.png');
  assert.match(readme, /docs\/assets\/logo\.svg/);
  assert.match(readme, /docs\/assets\/cover\.png/);
});
