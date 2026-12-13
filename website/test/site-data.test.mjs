import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DIAGRAMS, INSTALL, LOCALES, SITE_DATA, SITE_META, VISUAL_IDS, diagramSrc } from '../src/data/site.ts';

const WEBSITE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = path.join(WEBSITE_ROOT, 'public');
const inPublic = (webPath) => existsSync(path.join(PUBLIC_DIR, webPath));

const shape = (v, key) =>
  key === 'id' || key === 'visualId'
    ? v
    : typeof v === 'string'
      ? 'string'
      : Array.isArray(v)
        ? v.map((x) => shape(x))
        : Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k], k)]));

const strings = (v) => (typeof v === 'string' ? [v] : Object.values(v).flatMap(strings));

test('兩語系齊全且結構一致', () => {
  assert.deepEqual(Object.keys(SITE_DATA).sort(), [...LOCALES].sort());
  assert.deepEqual(shape(SITE_DATA['zh-tw']), shape(SITE_DATA.en));
});

test('所有視覺元件與靜態資源齊全且有 alt', () => {
  const expectedSectionVisuals = VISUAL_IDS.filter((id) => id !== 'hero').sort();
  for (const locale of LOCALES) {
    const d = SITE_DATA[locale];
    assert.ok(d.hero.visualAlt.trim().length > 0, `${locale} hero 缺 visualAlt`);
    assert.deepEqual(
      d.sections.map((s) => s.visualId).sort(),
      expectedSectionVisuals,
      `${locale} sections visualId 清單不符`,
    );
    for (const s of d.sections) {
      assert.ok(s.visualAlt.trim().length > 0, `${locale} ${s.id} 缺 visualAlt`);
    }
  }
  assert.ok(inPublic(SITE_META.faviconPath), '缺 public/favicon.png：先跑 npm run prepare:assets');
  assert.ok(inPublic(SITE_META.ogImagePath), '缺 public/og-card.png：先跑 npm run prepare:assets');
  for (const id of Object.keys(DIAGRAMS)) {
    assert.ok(inPublic(diagramSrc(id)), `缺 public${diagramSrc(id)}：先跑 npm run prepare:assets`);
  }
});

test('外部連結一律 https', () => {
  const urls = [...strings(SITE_META), ...strings(SITE_DATA)].filter((s) => /^[a-z][a-z0-9+.-]*:\S/i.test(s));
  assert.ok(urls.length >= 6);
  for (const u of urls) assert.match(u, /^https:\/\//, u);
});

test('文案不含版本號與 Markdown 反引號', () => {
  for (const s of strings(SITE_DATA)) {
    assert.doesNotMatch(s, /\d+\.\d+\.\d+/, `疑似寫死版本號：${s}`);
    assert.doesNotMatch(s, /`/, `Markdown 反引號外洩到文案：${s}`);
  }
  assert.doesNotMatch(INSTALL.marketplaceCommand + INSTALL.installCommand + INSTALL.usageSnippet, /\d+\.\d+\.\d+/);
});

test('firebase.json 明確鎖定獨立 Hosting site，絕不誤覆寫主站', () => {
  const cfg = JSON.parse(readFileSync(path.join(WEBSITE_ROOT, 'firebase.json'), 'utf8'));
  const rc = JSON.parse(readFileSync(path.join(WEBSITE_ROOT, '.firebaserc'), 'utf8'));
  assert.equal(rc.projects.default, 'flutterinspectorkit');
  assert.equal(cfg.hosting.site, SITE_META.siteId);
  assert.notEqual(cfg.hosting.site, 'flutterinspectorkit', '不可部署到預設站 flutterinspectorkit');
});
