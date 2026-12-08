/**
 * Idempotent demo catalogue import.
 *
 * Safety: refuses to run in production, and requires SEED_DEMO=1. It never
 * deletes or overwrites existing products — new demo rows are inserted with
 * $setOnInsert keyed by their unique SKU, so re-running is a no-op.
 *
 * Usage (from /backend):
 *   SEED_DEMO=1 node seed/demo-seed.js
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Product from '../models/productModel.js';
import User from '../models/userModel.js';
import { buildDemoProducts, DEMO_PRODUCT_COUNT } from './demoProducts.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const manifestPath = path.join(__dirname, '..', '..', 'frontend', 'src', 'lib', 'demoAssets.json');

const exit = (message, code = 1) => {
    console.error(message);
    process.exit(code);
};

if (process.env.NODE_ENV === 'production') {
    exit('Refusing to seed demo inventory with NODE_ENV=production.');
}
if (process.env.SEED_DEMO !== '1') {
    exit('Demo seed is opt-in. Run with SEED_DEMO=1 after reviewing the target database.');
}
if (/prod/i.test(process.env.MONGO_URI || '')) {
    exit('Refusing to seed: MONGO_URI looks like a production connection.');
}

if (!fs.existsSync(manifestPath)) {
    exit(`No verified asset manifest at ${manifestPath}. Run scripts/fetch-assets.mjs first.`);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
if (!manifest.total || manifest.total < 100) {
    exit(`The asset manifest contains ${manifest.total || 0} verified images; at least 100 are required.`);
}

const demoProducts = buildDemoProducts(manifest);
if (demoProducts.length !== DEMO_PRODUCT_COUNT) {
    exit(`Expected ${DEMO_PRODUCT_COUNT} demo products, built ${demoProducts.length}.`);
}

await connectDB();

const admin = await User.findOne({ isAdmin: true }) || await User.findOne();
if (!admin) {
    exit('No owner account exists. Create an admin user first, then re-run the demo seed.');
}

const before = await Product.countDocuments({});
const refresh = process.env.SEED_DEMO_REFRESH === '1';
let created = 0;
let refreshed = 0;

for (const product of demoProducts) {
    const { user: ignoredUser, sku: ignoredSku, ...fields } = product;
    const result = await Product.updateOne(
        { sku: product.sku },
        refresh
            ? { $set: { ...fields, user: admin._id } }
            : { $setOnInsert: { ...product, user: admin._id } },
        { upsert: true },
    );
    if (result.upsertedCount) created += 1;
    else if (refresh && result.matchedCount) refreshed += 1;
}

const after = await Product.countDocuments({});
const demoCount = await Product.countDocuments({ isDemo: true });

console.log(`Demo seed complete: ${created} created, ${refreshed} refreshed, ${demoProducts.length - created - refreshed} already present.`);
console.log(`Products before: ${before}, after: ${after}, demo rows: ${demoCount}.`);
await mongoose.connection.close();
process.exit(0);
