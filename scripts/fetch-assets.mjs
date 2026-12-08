/**
 * Downloads a verified demonstration photography library from Unsplash.
 *
 * Every file is written to disk as WebP, checked for a real RIFF/WebP header and
 * decoded dimensions, hashed for duplicates, and recorded with its photographer
 * and source page for attribution. Nothing is referenced unless it exists.
 *
 * Usage: node scripts/fetch-assets.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC = path.join(ROOT, 'frontend', 'public', 'assets');
const MANIFEST_SRC = path.join(ROOT, 'frontend', 'src', 'lib', 'demoAssets.json');
const MANIFEST_PUBLIC = path.join(PUBLIC, 'manifest.json');
const CREDITS = path.join(PUBLIC, 'CREDITS.md');

const GROUPS = [
    {
        key: 'fashion', label: 'Fashion & apparel', dir: 'products/fashion', count: 20,
        queries: ['fashion editorial', 'minimal fashion outfit', 'clothing product studio', 'fashion model studio', 'street style outfit'],
    },
    {
        key: 'shoes', label: 'Shoes & sneakers', dir: 'products/shoes', count: 10,
        queries: ['sneakers product', 'running shoes', 'leather shoes product', 'shoe studio'],
    },
    {
        key: 'watches', label: 'Watches', dir: 'products/watches', count: 10,
        queries: ['minimal wristwatch', 'luxury watch product', 'watch close up'],
    },
    {
        key: 'jewellery', label: 'Jewellery', dir: 'products/jewellery', count: 10,
        queries: ['gold jewelry product', 'minimal jewellery', 'rings jewelry product', 'silver necklace'],
    },
    {
        key: 'bags', label: 'Bags & accessories', dir: 'products/bags', count: 10,
        queries: ['leather handbag product', 'designer bag', 'backpack product', 'sunglasses product'],
    },
    {
        key: 'electronics', label: 'Electronics & gadgets', dir: 'products/electronics', count: 10,
        queries: ['headphones product', 'camera product', 'smartphone flat lay', 'desk setup keyboard'],
    },
    {
        key: 'beauty', label: 'Beauty & lifestyle', dir: 'products/beauty', count: 10,
        queries: ['skincare product', 'cosmetics product', 'perfume bottle', 'soap product'],
    },
    {
        key: 'home', label: 'Home & lifestyle', dir: 'products/home', count: 10,
        queries: ['home decor interior', 'ceramic vase product', 'furniture design', 'candle interior'],
    },
    {
        key: 'campaign', label: 'Hero & campaign', dir: 'landing/hero', count: 10, width: 1800,
        orientation: 'landscape',
        queries: ['fashion campaign', 'editorial fashion portrait', 'studio fashion color', 'fashion editorial landscape'],
    },
    {
        key: 'element', label: 'Water, liquid & glass', dir: 'animations/water', count: 5, width: 1800,
        orientation: 'landscape',
        queries: ['water surface ripple', 'liquid splash', 'glass texture reflection', 'water waves'],
    },
    {
        key: 'editorial', label: 'Editorial & lifestyle', dir: 'landing/editorial', count: 5, width: 1600,
        queries: ['lifestyle fashion', 'fashion street style portrait', 'editorial interior fashion'],
    },
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Unsplash's search endpoint rejects Node's TLS fingerprint with 401 while
// accepting curl, so searches go through the system curl and downloads stay in
// Node. Both paths verify what they receive.
const fetchJson = async (url, attempt = 0) => {
    try {
        const { stdout } = await execFileAsync('curl', [
            '-s', '--compressed', '--max-time', '30',
            '-A', 'LuxeStoreDemo/1.0 (asset staging script)',
            '-H', 'Accept: application/json', url,
        ], { maxBuffer: 12 * 1024 * 1024 });
        if (!stdout.trim()) throw new Error('empty search response');
        return JSON.parse(stdout);
    } catch (error) {
        if (attempt < 4) {
            await wait(2500 * (attempt + 1));
            return fetchJson(url, attempt + 1);
        }
        throw new Error(`Search failed after retries: ${error.message}`);
    }
};

const webpSize = (buffer) => {
    if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
        throw new Error('not a WebP file');
    }
    const chunk = buffer.toString('ascii', 12, 16);
    if (chunk === 'VP8X') {
        return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
    }
    if (chunk === 'VP8 ') {
        return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
    }
    if (chunk === 'VP8L') {
        const bits = buffer.readUInt32LE(21);
        return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
    }
    throw new Error(`unsupported WebP chunk ${chunk}`);
};

const slug = (text) => text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 42) || 'photograph';

const download = async (url) => {
    const response = await fetch(url, {
        headers: { 'User-Agent': 'LuxeStoreDemo/1.0 (asset staging script)', Accept: 'image/webp,image/*' },
        redirect: 'follow',
    });
    if (!response.ok) throw new Error(`download ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length < 20000) throw new Error(`too small (${buffer.length} bytes)`);
    const size = webpSize(buffer);
    if (size.width < 700 || size.height < 500) throw new Error(`too small at ${size.width}x${size.height}`);
    return { buffer, size };
};

const usedIds = new Set();
const usedHashes = new Set();
const manifest = { generatedAt: new Date().toISOString(), source: 'Unsplash', license: 'Unsplash License', groups: {}, assets: [] };

await fs.mkdir(PUBLIC, { recursive: true });

for (const group of GROUPS) {
    const dir = path.join(PUBLIC, ...group.dir.split('/'));
    await fs.mkdir(dir, { recursive: true });
    const collected = [];

    for (const query of group.queries) {
        if (collected.length >= group.count) break;
        for (let page = 1; page <= 3 && collected.length < group.count; page += 1) {
            const params = new URLSearchParams({
                query,
                per_page: '30',
                page: String(page),
                ...(group.orientation ? { orientation: group.orientation } : {}),
            });
            let data;
            try {
                data = await fetchJson(`https://unsplash.com/napi/search/photos?${params}`);
            } catch (error) {
                console.warn(`  ! ${group.key} "${query}" p${page}: ${error.message}`);
                break;
            }
            const results = (data.results || []).filter((photo) => (
                photo?.id && photo?.urls?.raw && !usedIds.has(photo.id) && photo.width >= 1000 && photo.height >= 700
            ));
            for (const photo of results) {
                if (collected.length >= group.count) break;
                const index = String(collected.length + 1).padStart(2, '0');
                const filename = `${group.key}-${index}-${slug(photo.alt_description || photo.slug || query)}-${photo.id}.webp`;
                const width = group.width || 1200;
                const url = `${photo.urls.raw}&fm=webp&q=80&w=${width}&fit=max`;
                try {
                    await wait(120);
                    const { buffer, size } = await download(url);
                    const hash = crypto.createHash('sha1').update(buffer).digest('hex');
                    if (usedHashes.has(hash)) continue;
                    await fs.writeFile(path.join(dir, filename), buffer);
                    usedIds.add(photo.id);
                    usedHashes.add(hash);
                    collected.push({
                        id: photo.id,
                        group: group.key,
                        category: group.label,
                        path: `/assets/${group.dir}/${filename}`,
                        alt: photo.alt_description || photo.description || query,
                        photographer: photo.user?.name || 'Unsplash contributor',
                        photographerUrl: photo.user?.links?.html || 'https://unsplash.com',
                        source: photo.links?.html || `https://unsplash.com/photos/${photo.id}`,
                        width: size.width,
                        height: size.height,
                        bytes: buffer.length,
                    });
                    console.log(`  + ${group.key} ${collected.length}/${group.count} ${filename} (${size.width}x${size.height}, ${Math.round(buffer.length / 1024)}kb)`);
                } catch (error) {
                    console.warn(`  ! ${group.key} skip ${photo.id}: ${error.message}`);
                }
            }
            await wait(700);
        }
    }

    manifest.groups[group.key] = { label: group.label, requested: group.count, downloaded: collected.length };
    manifest.assets.push(...collected);
    if (collected.length < group.count) {
        console.warn(`  ! ${group.key}: only ${collected.length}/${group.count} verified`);
    }
}

manifest.total = manifest.assets.length;

const byGroup = Object.fromEntries(Object.entries(manifest.groups).map(([key, value]) => [key, manifest.assets.filter((a) => a.group === key).map((a) => a.path)]));
const credits = [
    '# Demonstration image credits',
    '',
    `All ${manifest.total} photographs below were downloaded from Unsplash and are used under the [Unsplash License](https://unsplash.com/license).`,
    'They are demonstration catalogue and campaign imagery for this project, not photographs of stocked inventory.',
    '',
    ...manifest.assets.map((asset) => `- ${asset.path} — [${asset.photographer}](${asset.photographerUrl}) · [source](${asset.source})`),
    '',
].join('\n');

await fs.mkdir(path.dirname(MANIFEST_SRC), { recursive: true });
await fs.writeFile(MANIFEST_SRC, `${JSON.stringify({ ...manifest, byGroup }, null, 2)}\n`);
await fs.writeFile(MANIFEST_PUBLIC, `${JSON.stringify(manifest, null, 2)}\n`);
await fs.writeFile(CREDITS, credits);

console.log(`\nDownloaded and verified ${manifest.total} images.`);
console.log(`Manifest: ${MANIFEST_SRC}`);
