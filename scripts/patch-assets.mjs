/**
 * Replaces specific demo photographs that do not fit their category. Files are
 * overwritten at the same path so already-seeded product records stay valid.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC = path.join(ROOT, 'frontend', 'public');
const MANIFEST_SRC = path.join(ROOT, 'frontend', 'src', 'lib', 'demoAssets.json');
const manifest = JSON.parse(await fs.readFile(MANIFEST_SRC, 'utf8'));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const REPLACEMENTS = [
    { group: 'shoes', index: 3, query: 'white leather sneaker product studio' },
    { group: 'shoes', index: 8, query: 'minimal white sneaker product' },
    { group: 'shoes', index: 9, query: 'high top sneaker studio' },
    { group: 'watches', index: 0, query: 'wristwatch product close up' },
    { group: 'jewellery', index: 6, query: 'gold bracelet jewelry product' },
    { group: 'electronics', index: 1, query: 'mirrorless camera product' },
    { group: 'electronics', index: 2, query: 'mechanical keyboard product' },
    { group: 'electronics', index: 3, query: 'portable speaker product' },
    { group: 'electronics', index: 4, query: 'wireless earbuds product' },
    { group: 'electronics', index: 5, query: 'desk lamp product' },
    { group: 'electronics', index: 6, query: 'film camera product' },
    { group: 'electronics', index: 7, query: 'smartwatch product' },
    { group: 'electronics', index: 9, query: 'instant camera product' },
    { group: 'beauty', index: 1, query: 'amber serum bottle product' },
    { group: 'beauty', index: 8, query: 'face cream jar product' },
    { group: 'home', index: 0, query: 'ceramic vase product' },
    { group: 'home', index: 1, query: 'table lamp product' },
    { group: 'home', index: 2, query: 'wool throw blanket product' },
    { group: 'home', index: 3, query: 'wooden side table product' },
    { group: 'home', index: 4, query: 'stoneware dinner set product' },
    { group: 'home', index: 5, query: 'glass carafe product' },
    { group: 'home', index: 6, query: 'linen cushion product' },
    { group: 'home', index: 7, query: 'brass candle holder product' },
    { group: 'home', index: 8, query: 'woven rug product' },
    { group: 'home', index: 9, query: 'incense sticks product' },
    { group: 'campaign', index: 7, query: 'fashion editorial studio portrait' },
    { group: 'editorial', index: 3, query: 'fashion editorial portrait' },
];

const usedIds = new Set(manifest.assets.map((asset) => asset.id));
const usedHashes = new Set();

const webpSize = (buffer) => {
    const chunk = buffer.toString('ascii', 12, 16);
    if (chunk === 'VP8X') return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
    if (chunk === 'VP8 ') return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
    if (chunk === 'VP8L') {
        const bits = buffer.readUInt32LE(21);
        return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
    }
    throw new Error('not webp');
};

const search = async (query) => {
    const { stdout } = await execFileAsync('curl', [
        '-s', '--compressed', '--max-time', '30',
        '-A', 'LuxeStoreDemo/1.0 (asset staging script)',
        `https://unsplash.com/napi/search/photos?query=${encodeURIComponent(query)}&per_page=30&page=1`,
    ], { maxBuffer: 12 * 1024 * 1024 });
    return JSON.parse(stdout).results || [];
};

const download = async (url) => {
    const response = await fetch(url, { headers: { 'User-Agent': 'LuxeStoreDemo/1.0' } });
    if (!response.ok) throw new Error(`download ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length < 20000) throw new Error('too small');
    const size = webpSize(buffer);
    if (size.width < 700 || size.height < 500) throw new Error('too small dimensions');
    return { buffer, size };
};

for (const replacement of REPLACEMENTS) {
    const groupAssets = manifest.assets.filter((item) => item.group === replacement.group);
    const target = groupAssets[replacement.index];
    if (!target) {
        console.warn(`! missing ${replacement.group} #${replacement.index}`);
        continue;
    }
    const file = path.join(PUBLIC, target.path.replace(/^\//, ''));
    const results = await search(replacement.query);
    let done = false;
    for (const photo of results) {
        if (done) break;
        if (usedIds.has(photo.id) || !photo.urls?.raw) continue;
        try {
            const url = `${photo.urls.raw}&fm=webp&q=80&w=1200&fit=max`;
            const { buffer, size } = await download(url);
            const hash = crypto.createHash('sha1').update(buffer).digest('hex');
            if (usedHashes.has(hash)) continue;
            await fs.writeFile(file, buffer);
            usedIds.delete(target.id);
            usedIds.add(photo.id);
            usedHashes.add(hash);
            Object.assign(target, {
                id: photo.id,
                alt: photo.alt_description || replacement.query,
                photographer: photo.user?.name || 'Unsplash contributor',
                photographerUrl: photo.user?.links?.html || 'https://unsplash.com',
                source: photo.links?.html || `https://unsplash.com/photos/${photo.id}`,
                width: size.width,
                height: size.height,
                bytes: buffer.length,
            });
            console.log(`+ ${replacement.group} #${replacement.index + 1}: ${target.alt.slice(0, 70)}`);
            done = true;
        } catch (error) {
            console.warn(`! ${replacement.group} #${replacement.index + 1} candidate failed: ${error.message}`);
        }
        await wait(150);
    }
    if (!done) console.warn(`! ${replacement.group} #${replacement.index + 1} not replaced`);
    await wait(600);
}

const byGroup = Object.fromEntries(Object.keys(manifest.groups).map((key) => [
    key,
    manifest.assets.filter((asset) => asset.group === key).map((asset) => asset.path),
]));

const payload = { ...manifest, byGroup, generatedAt: new Date().toISOString() };
await fs.writeFile(MANIFEST_SRC, `${JSON.stringify(payload, null, 2)}\n`);
await fs.writeFile(path.join(PUBLIC, 'assets', 'manifest.json'), `${JSON.stringify(payload, null, 2)}\n`);
await fs.writeFile(path.join(PUBLIC, 'assets', 'CREDITS.md'), [
    '# Demonstration image credits',
    '',
    `All ${manifest.total} photographs were downloaded from Unsplash and are used under the [Unsplash License](https://unsplash.com/license).`,
    'They are demonstration catalogue and campaign imagery, not photographs of stocked inventory.',
    '',
    ...manifest.assets.map((asset) => `- ${asset.path} — [${asset.photographer}](${asset.photographerUrl}) · [source](${asset.source})`),
    '',
].join('\n'));

console.log(`Patched ${REPLACEMENTS.length} asset slots. Manifest still lists ${manifest.total} images.`);
