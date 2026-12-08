/**
 * Replaces every Unsplash+ (watermarked, non-free) preview with a standard
 * Unsplash photo, overwriting the file at the same path so seeded products keep
 * working. Validates the candidate's plus flag and subject keywords.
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

const TARGETS = {
    fashion: { query: 'fashion editorial outfit', match: /fashion|model|woman|man|outfit|style|portrait|editorial|dress|jacket|clothes/i, reject: /building|city|trade center|logo|product flat lay/i, width: 1200 },
    shoes: { query: 'sneakers product studio', match: /sneaker|shoe|trainer|footwear/i, width: 1200 },
    watches: { query: 'wristwatch product', match: /watch|wrist/i, width: 1200 },
    jewellery: { query: 'jewellery product', match: /jewel|ring|necklace|bracelet|earring|chain/i, width: 1200 },
    bags: { query: 'leather bag product', match: /bag|backpack|purse|tote|clutch/i, width: 1200 },
    electronics: { query: 'electronics product', match: /headphone|earbud|camera|keyboard|speaker|lamp|watch|printer|phone|audio|device/i, width: 1200 },
    beauty: { query: 'skincare product', match: /serum|cream|bottle|jar|skincare|perfume|cosmetic|oil|balm|sunscreen|lotion/i, width: 1200 },
    home: { query: 'home decor product', match: /vase|lamp|blanket|throw|table|dinner|plate|carafe|bottle|cushion|pillow|candle|rug|incense|chair|sofa|interior/i, width: 1200 },
    campaign: { query: 'fashion editorial campaign', match: /fashion|model|woman|man|outfit|style|portrait|editorial/i, reject: /building|city|trade center|logo/i, width: 1700, orientation: 'landscape' },
    editorial: { query: 'fashion editorial portrait', match: /fashion|model|woman|man|outfit|style|portrait|editorial/i, reject: /building|city|logo|camera/i, width: 1500 },
    element: { query: 'water ripple surface', match: /water|ripple|wave|drop|reflection|glass/i, width: 1700, orientation: 'landscape' },
};

const usedIds = new Set(manifest.assets.filter((asset) => !asset.plus).map((asset) => asset.id));
const usedHashes = new Set();
const BAD_BRANDS = /nike|adidas|beats|apple|fossil|the ordinary|ralph lauren|sephora|amazon|sony|canon/i;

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

const search = async (query, orientation = '') => {
    const extra = orientation ? `&orientation=${orientation}` : '';
    const { stdout } = await execFileAsync('curl', [
        '-s', '--compressed', '--max-time', '30',
        '-A', 'LuxeStoreDemo/1.0 (asset staging script)',
        `https://unsplash.com/napi/search/photos?query=${encodeURIComponent(query)}&per_page=30&page=1${extra}`,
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

const altQuery = (asset) => {
    if (asset.path.includes('/glass/')) return { query: 'glass texture', match: /glass|window|reflection|texture/i };
    const alt = (asset.alt || '').replace(/\b(a|an|the|pair of|close up of|two|three|four)\b/gi, ' ').trim();
    if (alt.split(/\s+/).length >= 3 && !/logo/i.test(alt)) {
        return { query: alt.slice(0, 70) };
    }
    return {};
};

const plusAssets = manifest.assets.filter((asset) => asset.plus);
console.log(`Replacing ${plusAssets.length} plus/premium assets…`);

let replaced = 0;
let failed = 0;

for (let index = 0; index < plusAssets.length; index += 1) {
    const asset = plusAssets[index];
    const target = TARGETS[asset.group] || TARGETS.fashion;
    const inferred = altQuery(asset);
    const query = inferred.query || target.query;
    const match = inferred.match || target.match;
    const file = path.join(PUBLIC, asset.path.replace(/^\//, ''));
    let done = false;

    try {
        const results = await search(query, target.orientation || '');
        for (const photo of results) {
            const alt = photo.alt_description || '';
            if (done || !photo.urls?.raw) continue;
            if (photo.plus || photo.premium) continue;
            if (usedIds.has(photo.id)) continue;
            if (BAD_BRANDS.test(alt)) continue;
            if (!match.test(alt) || target.reject?.test(alt)) continue;
            try {
                const { buffer, size } = await download(`${photo.urls.raw}&fm=webp&q=80&w=${target.width}&fit=max`);
                const hash = crypto.createHash('sha1').update(buffer).digest('hex');
                if (usedHashes.has(hash)) continue;
                await fs.writeFile(file, buffer);
                usedIds.add(photo.id);
                usedHashes.add(hash);
                Object.assign(asset, {
                    id: photo.id,
                    alt: alt || query,
                    photographer: photo.user?.name || 'Unsplash contributor',
                    photographerUrl: photo.user?.links?.html || 'https://unsplash.com',
                    source: photo.links?.html || `https://unsplash.com/photos/${photo.id}`,
                    width: size.width,
                    height: size.height,
                    bytes: buffer.length,
                    plus: false,
                });
                replaced += 1;
                done = true;
                console.log(`+ [${index + 1}/${plusAssets.length}] ${asset.group}: ${alt.slice(0, 64)}`);
            } catch (error) {
                console.warn(`! ${asset.group} candidate failed: ${error.message}`);
            }
            await wait(130);
        }
    } catch (error) {
        console.warn(`! search failed for ${asset.group}: ${error.message}`);
    }

    if (!done) {
        failed += 1;
        console.warn(`! UNREPLACED ${asset.group} ${asset.path}`);
    }
    await wait(650);
}

const byGroup = Object.fromEntries(Object.keys(manifest.groups).map((key) => [
    key,
    manifest.assets.filter((item) => item.group === key).map((item) => item.path),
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
    ...manifest.assets.map((item) => `- ${item.path} — [${item.photographer}](${item.photographerUrl}) · [source](${item.source})`),
    '',
].join('\n'));

console.log(`\nReplaced ${replaced}, failed ${failed}. Remaining plus: ${manifest.assets.filter((item) => item.plus).length}.`);
