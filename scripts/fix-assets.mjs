/**
 * Final, keyword-validated replacements plus one dedicated glass texture.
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

const BAD_BRANDS = /nike|adidas|beats|apple|fossil|the ordinary|ralph lauren|sephora/i;

const REPLACEMENTS = [
    { group: 'shoes', index: 3, query: 'white leather sneaker product', match: /sneaker|shoe|trainer/i },
    { group: 'shoes', index: 8, query: 'minimal white sneaker studio', match: /sneaker|shoe|trainer/i },
    { group: 'electronics', index: 4, query: 'wireless earbuds charging case', match: /earbud|headphone|speaker|audio/i, reject: /phone call|cell phone|man talking/i },
    { group: 'home', index: 2, query: 'folded wool throw blanket', match: /blanket|throw|wool|textile|fabric/i, reject: /white surface|wall/i },
];

for (const replacement of REPLACEMENTS) {
    const groupAssets = manifest.assets.filter((item) => item.group === replacement.group);
    const target = groupAssets[replacement.index];
    if (!target) continue;
    const file = path.join(PUBLIC, target.path.replace(/^\//, ''));
    const results = await search(replacement.query);
    let done = false;
    for (const photo of results) {
        const alt = photo.alt_description || '';
        if (done || !photo.urls?.raw) continue;
        if (usedIds.has(photo.id) || BAD_BRANDS.test(alt)) continue;
        if (!replacement.match.test(alt) || replacement.reject?.test(alt)) continue;
        try {
            const { buffer, size } = await download(`${photo.urls.raw}&fm=webp&q=80&w=1200&fit=max`);
            const hash = crypto.createHash('sha1').update(buffer).digest('hex');
            if (manifest.assets.some((item) => item.path === target.path && item.id === photo.id)) continue;
            await fs.writeFile(file, buffer);
            usedIds.delete(target.id);
            usedIds.add(photo.id);
            Object.assign(target, {
                id: photo.id,
                alt: alt || replacement.query,
                photographer: photo.user?.name || 'Unsplash contributor',
                photographerUrl: photo.user?.links?.html || 'https://unsplash.com',
                source: photo.links?.html || `https://unsplash.com/photos/${photo.id}`,
                width: size.width,
                height: size.height,
                bytes: buffer.length,
                hash,
            });
            console.log(`+ ${replacement.group} #${replacement.index + 1}: ${alt.slice(0, 70)}`);
            done = true;
        } catch (error) {
            console.warn(`! ${replacement.group} candidate failed: ${error.message}`);
        }
        await wait(140);
    }
    if (!done) console.warn(`! ${replacement.group} #${replacement.index + 1} unchanged`);
    await wait(500);
}

// Dedicated glass texture for Scene 02.
const glassDir = path.join(PUBLIC, 'assets', 'animations', 'glass');
await fs.mkdir(glassDir, { recursive: true });
const glassCandidates = await search('glass texture abstract reflection', 'landscape');
let glassSaved = false;
for (const photo of glassCandidates) {
    const alt = photo.alt_description || '';
    if (glassSaved || usedIds.has(photo.id) || !photo.urls?.raw || BAD_BRANDS.test(alt)) continue;
    if (!/glass|reflection|transparent|texture/i.test(alt)) continue;
    try {
        const { buffer, size } = await download(`${photo.urls.raw}&fm=webp&q=82&w=1600&fit=max`);
        const filename = 'glass-01-texture.webp';
        await fs.writeFile(path.join(glassDir, filename), buffer);
        const entry = {
            id: photo.id,
            group: 'element',
            category: 'Water, liquid & glass',
            path: `/assets/animations/glass/${filename}`,
            alt: alt || 'Glass texture with reflections',
            photographer: photo.user?.name || 'Unsplash contributor',
            photographerUrl: photo.user?.links?.html || 'https://unsplash.com',
            source: photo.links?.html || `https://unsplash.com/photos/${photo.id}`,
            width: size.width,
            height: size.height,
            bytes: buffer.length,
        };
        manifest.assets.push(entry);
        usedIds.add(photo.id);
        manifest.total = manifest.assets.length;
        manifest.groups.element.downloaded += 1;
        console.log(`+ glass: ${alt.slice(0, 70)}`);
        glassSaved = true;
    } catch (error) {
        console.warn(`! glass candidate failed: ${error.message}`);
    }
    await wait(150);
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

console.log(`Manifest now lists ${manifest.total} verified images.`);
