/** Verifies every manifest file on disk and over the dev server, plus demo products. */
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'frontend', 'src', 'lib', 'demoAssets.json'), 'utf8'));
const base = 'http://127.0.0.1:5173';

let missing = 0;
let bad = 0;
let httpBad = 0;
const ids = new Set();
const hashes = new Set();

for (const asset of manifest.assets) {
    const file = path.join(ROOT, 'frontend', 'public', asset.path.replace(/^\//, ''));
    try {
        const buffer = await fs.readFile(file);
        if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') bad += 1;
    } catch {
        missing += 1;
        console.log('MISSING', asset.path);
    }
    if (ids.has(asset.id)) console.log('DUPLICATE ID', asset.id);
    ids.add(asset.id);
    const response = await fetch(`${base}${asset.path}`);
    const type = response.headers.get('content-type') || '';
    if (!response.ok || !type.includes('image/webp')) {
        httpBad += 1;
        console.log('HTTP', response.status, type, asset.path);
    }
}

const products = [];
for (let page = 1; page <= 14; page += 1) {
    const response = await fetch(`${base}/api/products?pageNumber=${page}`);
    const json = await response.json();
    products.push(...(json.products || []));
}
const demo = products.filter((product) => product.isDemo);
let productMissing = 0;
const names = new Set();
const images = new Set();
for (const product of demo) {
    const file = path.join(ROOT, 'frontend', 'public', product.image.replace(/^\//, ''));
    try { await fs.access(file); } catch { productMissing += 1; console.log('PRODUCT IMAGE MISSING', product.name, product.image); }
    if (names.has(product.name)) console.log('DUPLICATE NAME', product.name);
    names.add(product.name);
    images.add(product.image);
}

console.log(JSON.stringify({
    assets: manifest.assets.length,
    uniqueIds: ids.size,
    missingFiles: missing,
    invalidWebp: bad,
    httpFailures: httpBad,
    apiProducts: products.length,
    demoProducts: demo.length,
    uniqueDemoNames: names.size,
    uniqueDemoImages: images.size,
    demoMissingImages: productMissing,
}, null, 2));
