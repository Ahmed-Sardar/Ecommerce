/**
 * Final curation pass: free, subject-matched replacements for the remaining
 * premium images and for home product shots that must match their product names.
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
const usedIds = new Set(manifest.assets.map((asset) => asset.id));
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

const byGroup = (group) => manifest.assets.filter((asset) => asset.group === group);

const JOBS = [
    { path: byGroup('home')[0]?.path, query: 'ceramic vase', match: /vase|ceramic|flower/i, label: 'home vase' },
    { path: byGroup('home')[1]?.path, query: 'table lamp', match: /lamp|light/i, label: 'home lamp' },
    { path: byGroup('home')[2]?.path, query: 'folded wool blanket', match: /blanket|throw|wool|textile|knit/i, label: 'home throw' },
    { path: byGroup('home')[3]?.path, query: 'wooden stool', match: /stool|chair|table|wood/i, label: 'home side table' },
    { path: byGroup('home')[4]?.path, query: 'dinner plates', match: /plate|dinner|bowl|ceramic/i, label: 'home dinner set' },
    { path: byGroup('home')[5]?.path, query: 'glass carafe', match: /carafe|bottle|glass|jug/i, label: 'home carafe' },
    { path: byGroup('home')[6]?.path, query: 'cushion pillow', match: /cushion|pillow/i, label: 'home cushion' },
    { path: byGroup('home')[7]?.path, query: 'candle holder', match: /candle/i, label: 'home candle' },
    { path: byGroup('home')[8]?.path, query: 'woven rug', match: /rug|carpet/i, label: 'home rug' },
    { path: byGroup('home')[9]?.path, query: 'incense sticks', match: /incense|smoke|stick/i, label: 'home incense' },
    { path: byGroup('bags')[8]?.path, query: 'brown leather backpack', match: /backpack|bag|rucksack/i, label: 'bags backpack' },
    { path: byGroup('electronics')[6]?.path, query: 'vintage film camera', match: /camera|photograph/i, label: 'electronics film camera' },
    { path: byGroup('beauty')[8]?.path, query: 'face cream jar', match: /cream|jar|cosmetic|skincare|lotion/i, label: 'beauty cream' },
    { path: byGroup('campaign')[8]?.path, query: 'fashion editorial', match: /fashion|model|woman|man|outfit|style|portrait/i, label: 'campaign hero', orientation: 'landscape', width: 1700 },
    { path: manifest.assets.find((asset) => asset.path.includes('/glass/'))?.path, query: 'glass texture', match: /glass|window|transparent|reflection/i, label: 'glass texture', orientation: 'landscape', width: 1600, reject: /metal|bars|building/i },
];

let replaced = 0;
let failed = 0;

for (const job of JOBS) {
    if (!job.path) { console.warn(`! missing target ${job.label}`); continue; }
    const asset = manifest.assets.find((item) => item.path === job.path);
    const file = path.join(PUBLIC, job.path.replace(/^\//, ''));
    let done = false;
    try {
        const results = await search(job.query, job.orientation || '');
        for (const photo of results) {
            const alt = photo.alt_description || '';
            if (done || !photo.urls?.raw) continue;
            if (photo.plus || photo.premium) continue;
            if (usedIds.has(photo.id)) continue;
            if (BAD_BRANDS.test(alt)) continue;
            if (!job.match.test(alt) || job.reject?.test(alt)) continue;
            try {
                const { buffer, size } = await download(`${photo.urls.raw}&fm=webp&q=82&w=${job.width || 1200}&fit=max`);
                const hash = crypto.createHash('sha1').update(buffer).digest('hex');
                if (usedHashes.has(hash)) continue;
                await fs.writeFile(file, buffer);
                usedIds.add(photo.id);
                usedHashes.add(hash);
                Object.assign(asset, {
                    id: photo.id,
                    alt: alt || job.query,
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
                console.log(`+ ${job.label}: ${alt.slice(0, 66)}`);
            } catch (error) {
                console.warn(`! ${job.label} download: ${error.message}`);
            }
            await wait(130);
        }
    } catch (error) {
        console.warn(`! ${job.label} search: ${error.message}`);
    }
    if (!done) {
        failed += 1;
        console.warn(`! UNREPLACED ${job.label} ${job.path}`);
    }
    await wait(550);
}

const grouped = Object.fromEntries(Object.keys(manifest.groups).map((key) => [
    key,
    manifest.assets.filter((item) => item.group === key).map((item) => item.path),
]));
const payload = { ...manifest, byGroup: grouped, generatedAt: new Date().toISOString() };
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

const remaining = manifest.assets.filter((item) => item.plus).length;
console.log(`\nReplaced ${replaced}, failed ${failed}, remaining plus: ${remaining}.`);
