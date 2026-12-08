/** Audits every downloaded asset against Unsplash's plus/premium flag. */
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const ROOT = path.resolve(import.meta.dirname, '..');
const MANIFEST_SRC = path.join(ROOT, 'frontend', 'src', 'lib', 'demoAssets.json');
const manifest = JSON.parse(await fs.readFile(MANIFEST_SRC, 'utf8'));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const details = async (id, attempt = 0) => {
    try {
        const { stdout } = await execFileAsync('curl', [
            '-s', '--compressed', '--max-time', '25',
            '-A', 'LuxeStoreDemo/1.0 (asset staging script)',
            `https://unsplash.com/napi/photos/${id}`,
        ], { maxBuffer: 4 * 1024 * 1024 });
        if (!stdout.trim()) throw new Error('empty');
        const json = JSON.parse(stdout);
        return { plus: Boolean(json.plus || json.premium), host: json.urls?.raw || '' };
    } catch (error) {
        if (attempt < 3) {
            await wait(4000 * (attempt + 1));
            return details(id, attempt + 1);
        }
        console.warn(`! ${id}: ${error.message}`);
        return { plus: null, host: '' };
    }
};

let plusCount = 0;
let failed = 0;
for (let i = 0; i < manifest.assets.length; i += 1) {
    const asset = manifest.assets[i];
    const info = await details(asset.id);
    asset.plus = info.plus;
    if (info.plus) {
        plusCount += 1;
        console.log(`PLUS ${asset.group} ${asset.path}`);
    }
    if (info.plus === null) failed += 1;
    if ((i + 1) % 10 === 0) console.log(`… ${i + 1}/${manifest.assets.length}`);
    await wait(180);
}

await fs.writeFile(MANIFEST_SRC, `${JSON.stringify(manifest, null, 2)}\n`);
await fs.writeFile(path.join(ROOT, 'frontend', 'public', 'assets', 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`\nAudited ${manifest.assets.length}: ${plusCount} plus/premium, ${failed} unknown.`);
