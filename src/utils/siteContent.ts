// Text published from the admin. The site kit (worker/site-kit.js) puts the published entries in
// <script type="application/json" id="__site_content">. With nothing published, every call returns
// its fallback, which is the text the site shows today. Keys and defaults live in
// public/_kit/content-schema.json; test/site-content.test.mjs checks they match the fallbacks here.

let entries: Record<string, string> | null = null;

function read(): Record<string, string> {
  if (entries) return entries;
  entries = {};
  if (typeof document === 'undefined') return entries;
  try {
    const raw = JSON.parse(document.getElementById('__site_content')?.textContent || '{}');
    if (raw && typeof raw === 'object') {
      for (const [k, v] of Object.entries(raw)) if (typeof v === 'string') entries[k] = v;
    }
  } catch {
    // Malformed content: show the built-in text.
  }
  return entries;
}

/** The published text for `key`, or undefined when nothing is published. */
export function siteEntry(key: string): string | undefined {
  return read()[key];
}

/** The published text for `key`, or `fallback` (the current text) when nothing is published. */
export function siteText(key: string, fallback: string): string {
  return siteEntry(key) ?? fallback;
}

/** A published list (JSON array of objects with string fields), or undefined when none or malformed. */
export function siteList<K extends string>(key: string, fields: readonly K[]): Array<Record<K, string>> | undefined {
  const raw = siteEntry(key);
  if (raw === undefined) return undefined;
  try {
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return undefined;
    return list
      .filter((item) => item && typeof item === 'object')
      .map((item) => Object.fromEntries(fields.map((f) => [f, typeof item[f] === 'string' ? item[f] : ''])) as Record<K, string>);
  } catch {
    return undefined;
  }
}
