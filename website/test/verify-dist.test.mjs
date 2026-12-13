import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DIAGRAMS, INSTALL, LOCALES, SITE_DATA, SITE_META, diagramSrc } from '../src/data/site.ts';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const MAX_OG_BYTES = 460_800; // 450 KB

assert.ok(existsSync(DIST), 'website/dist/ 不存在：先跑 npm run build');

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const distPath = (webPath) => path.join(DIST, webPath.endsWith('/') ? `${webPath}index.html` : webPath);
const pages = LOCALES.map((locale) => ({
  locale,
  d: SITE_DATA[locale],
  html: readFileSync(distPath(SITE_DATA[locale].path), 'utf8'),
}));

test('每頁的 lang、canonical、hreflang、og:image 正確', () => {
  for (const { d, html } of pages) {
    assert.match(html, new RegExp(`<html[^>]+lang="${esc(d.htmlLang)}"`));
    assert.match(html, new RegExp(`<link[^>]+rel="canonical"[^>]+href="${esc(SITE_META.baseUrl + d.path)}"`));
    for (const other of LOCALES.map((l) => SITE_DATA[l])) {
      assert.match(
        html,
        new RegExp(`<link[^>]+hreflang="${esc(other.htmlLang)}"[^>]+href="${esc(SITE_META.baseUrl + other.path)}"`),
      );
    }
    assert.match(
      html,
      new RegExp(`<meta[^>]+property="og:image"[^>]+content="${esc(SITE_META.baseUrl + SITE_META.ogImagePath)}"`),
    );
  }
});

test('安裝指令在頁面上，且沒有寫死版本號', () => {
  for (const { locale, html } of pages) {
    assert.ok(html.includes(INSTALL.marketplaceCommand), `${locale} 缺 marketplace 安裝指令`);
    assert.ok(html.includes(INSTALL.installCommand), `${locale} 缺 plugin install 指令`);
    assert.doesNotMatch(html.replace(/<style[\s\S]*?<\/style>/g, ''), /\d+\.\d+\.\d+/, `${locale} 疑似寫死版本號`);
  }
});

test('站內連結、錨點、互動圖表與 img alt 都成立', () => {
  const diagramPaths = Object.keys(DIAGRAMS).map(diagramSrc);
  for (const { locale, html } of pages) {
    for (const [, ref] of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)) {
      assert.ok(existsSync(distPath(ref)), `${locale}: ${ref} 不存在於 dist/`);
    }
    const ids = new Set(Array.from(html.matchAll(/\bid="([^"]+)"/g), (m) => m[1]));
    for (const [, anchor] of html.matchAll(/href="#([^"]+)"/g)) {
      assert.ok(ids.has(anchor), `${locale}: 錨點 #${anchor} 沒有對應的 id`);
    }
    for (const dp of diagramPaths) {
      assert.ok(html.includes(dp), `${locale}: 沒有引用 ${dp}`);
      assert.ok(existsSync(distPath(dp)), `dist 缺 ${dp}`);
    }
    for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
      assert.match(tag, /\salt="/, `${locale}: <img> 缺 alt：${tag}`);
    }
  }
});

test('og-card.png 與 favicon.png 輸出正確且在預算內', () => {
  assert.ok(existsSync(distPath(SITE_META.faviconPath)), 'dist 缺 favicon.png');
  const ogSize = statSync(distPath(SITE_META.ogImagePath)).size;
  assert.ok(ogSize > 0 && ogSize <= MAX_OG_BYTES, `og-card.png 大小異常：${ogSize} B`);
});
