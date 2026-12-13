import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { DIAGRAMS, SITE_META, diagramSrc } from '../src/data/site.ts';

const WEBSITE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_DIAGRAMS_DIR = path.resolve(WEBSITE_ROOT, '..', 'docs', 'diagrams');
const PUBLIC_DIR = path.join(WEBSITE_ROOT, 'public');
const OUT_DIAGRAMS_DIR = path.join(PUBLIC_DIR, 'diagrams');

const SANS = "'Helvetica Neue', Arial, sans-serif";
const MONO = "'SF Mono', Menlo, Consolas, monospace";

const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#0F766E"/>
  <circle cx="19" cy="22" r="5" fill="#FFFFFF"/>
  <circle cx="45" cy="22" r="5" fill="#99F6E4"/>
  <circle cx="32" cy="44" r="5" fill="#FFFFFF"/>
  <path d="M24 22 H40 M22 26 L29 40 M42 26 L35 40" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
</svg>`;

const OG_SVG = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#0B0F19"/>
  <rect x="68" y="60" width="350" height="34" rx="17" fill="#0F766E"/>
  <text x="243" y="82" text-anchor="middle" font-family="${SANS}" font-size="14" font-weight="700" fill="#FFFFFF">CLAUDE CODE PLUGIN · ORCHESTRATOR</text>
  <text x="68" y="188" font-family="${MONO}" font-size="46" font-weight="700" fill="#F3F4F6">gen-dev-workflow</text>
  <text x="68" y="264" font-family="${SANS}" font-size="30" font-weight="600" fill="#E5E7EB">Orchestrate the whole lifecycle,</text>
  <text x="68" y="306" font-family="${SANS}" font-size="30" font-weight="600" fill="#2DD4BF">enforced by code — not wishful prompts.</text>
  <text x="68" y="376" font-family="${SANS}" font-size="20" fill="#9CA3AF">8 Agents · Ratchet State Machine · 5 Plugin Hooks · 3-Tier Context Cruising</text>

  <rect x="68" y="424" width="1064" height="92" rx="16" fill="#111827" stroke="#1F2937" stroke-width="2"/>
  <g font-family="${MONO}" font-size="15" font-weight="600" text-anchor="middle">
    <rect x="92" y="446" width="122" height="48" rx="10" fill="#134E4A" stroke="#2DD4BF" stroke-width="1.5"/>
    <text x="153" y="475" fill="#CCFBF1">0·grill</text>

    <path d="M222 470 H246" stroke="#4B5563" stroke-width="2"/>
    <rect x="252" y="446" width="122" height="48" rx="10" fill="#1F2937" stroke="#374151" stroke-width="1.5"/>
    <text x="313" y="475" fill="#E5E7EB">0a/0b Plan</text>

    <path d="M382 470 H406" stroke="#4B5563" stroke-width="2"/>
    <rect x="412" y="446" width="136" height="48" rx="10" fill="#1F2937" stroke="#374151" stroke-width="1.5"/>
    <text x="480" y="475" fill="#E5E7EB">1 Worktree</text>

    <path d="M556 470 H580" stroke="#4B5563" stroke-width="2"/>
    <rect x="586" y="446" width="166" height="48" rx="10" fill="#134E4A" stroke="#2DD4BF" stroke-width="1.5"/>
    <text x="669" y="475" fill="#CCFBF1">2 Impl + Verify</text>

    <path d="M760 470 H784" stroke="#4B5563" stroke-width="2"/>
    <rect x="790" y="446" width="142" height="48" rx="10" fill="#1F2937" stroke="#F59E0B" stroke-width="1.5"/>
    <text x="861" y="475" fill="#FDE68A">3 Review</text>

    <path d="M940 470 H964" stroke="#4B5563" stroke-width="2"/>
    <rect x="970" y="446" width="138" height="48" rx="10" fill="#0F766E"/>
    <text x="1039" y="475" fill="#FFFFFF">4 Publish PR</text>
  </g>

  <text x="68" y="576" font-family="${MONO}" font-size="18" fill="#9CA3AF">${SITE_META.baseUrl}</text>
</svg>`;

await mkdir(OUT_DIAGRAMS_DIR, { recursive: true });

const fav = await sharp(Buffer.from(ICON_SVG)).png().toFile(path.join(PUBLIC_DIR, SITE_META.faviconPath));
console.log(`favicon.png: ${fav.width}x${fav.height}, ${fav.size} B`);

const og = await sharp(Buffer.from(OG_SVG))
  .png({ compressionLevel: 9, palette: true, quality: 90, effort: 8 })
  .toFile(path.join(PUBLIC_DIR, SITE_META.ogImagePath));
console.log(`og-card.png: ${og.width}x${og.height}, ${og.size} B`);

for (const [id, srcName] of Object.entries(DIAGRAMS)) {
  const from = path.join(DOCS_DIAGRAMS_DIR, srcName);
  const to = path.join(PUBLIC_DIR, diagramSrc(id));
  await copyFile(from, to);
  console.log(`copied ${srcName} -> ${diagramSrc(id)}`);
}
