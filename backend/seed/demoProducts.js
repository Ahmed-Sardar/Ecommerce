/**
 * Deterministic demonstration catalogue. Names, brands and prices are fictional
 * and exist only to exercise the storefront with the staged photography.
 */
const NAMES = {
    fashion: [
        'Linen Overshirt', 'Pleated Wide-Leg Trouser', 'Cropped Cotton Jacket', 'Silk Slip Dress',
        'Ribbed Knit Vest', 'Relaxed Denim Jacket', 'Tailored Wool Blazer', 'Cotton Poplin Shirt',
        'Satin Midi Skirt', 'Merino Crew Sweater', 'Utility Cargo Pant', 'Draped Jersey Top',
        'Structured Trench Coat', 'Striped Cotton Tee', 'High-Rise Straight Jean', 'Sheer Layering Shirt',
        'Boxy Leather Jacket', 'Textured Cardigan', 'Column Maxi Dress', 'Cropped Denim Shirt',
        'Canvas Chore Coat', 'Ribbed Lounge Set', 'Asymmetric Draped Dress', 'Quilted Liner Jacket',
        'Fine-Gauge Polo', 'Pleated Tennis Skirt', 'Oversized Poplin Shirt', 'Knitted Column Skirt',
        'Relaxed Linen Short', 'Belted Shirt Dress',
    ],
    shoes: [
        'Court Leather Sneaker', 'Mesh Runner', 'Studio Low-Top', 'Everyday Leather Sneaker',
        'High-Top Canvas', 'Perforated Low-Top', 'Floater Trainer', 'Trail Runner', 'Minimal Sneaker', 'Classic High-Top',
    ],
    watches: [
        'Meridian Steel Watch', 'Petite Gold Watch', 'Field Canvas Watch', 'Midnight Dial Watch',
        'Brushed Cushion Watch', 'Two-Tone Bracelet Watch', 'Skeleton Automatic', 'Square Dress Watch',
        'Diver 200M', 'Slim Leather Strap Watch',
    ],
    jewellery: [
        'Signet Ring', 'Fine Chain Necklace', 'Pearl Drop Earring', 'Cuff Bracelet', 'Solitaire Stud',
        'Layered Chain Set', 'Organic Hoop', 'Engraved Pendant', 'Stacking Ring Set', 'Sculpted Cuff',
    ],
    bags: [
        'Structured Leather Tote', 'Soft Crescent Shoulder Bag', 'Mini Crossbody', 'Canvas Weekender',
        'Quilted Clutch', 'Everyday Backpack', 'Woven Market Basket', 'Boxy Camera Bag',
        'Leather Belt Bag', 'Fold-Top Shopper',
    ],
    electronics: [
        'Studio Over-Ear Headphones', 'Compact Mirrorless Camera', 'Mechanical Keyboard', 'Portable Speaker',
        'Wireless Earbuds', 'Desk Light with Dock', 'Analogue Film Camera', 'Smart Training Watch',
        'Open-Back Headphones', 'Instant Print Camera',
    ],
    beauty: [
        'Hydrating Face Serum', 'Barrier Repair Cream', 'Botanical Body Oil', 'Cashmere Hand Balm',
        'Cedar Eau de Parfum', 'Rosewater Toning Mist', 'Clay Cleansing Bar', 'Overnight Lip Mask',
        'Mineral Sunscreen', 'Silk Hair Oil',
    ],
    home: [
        'Sculpted Ceramic Vase', 'Pleated Table Lamp', 'Wool Bouclé Throw', 'Oak Side Table',
        'Stoneware Dinner Set', 'Ribbed Glass Carafe', 'Linen Cushion', 'Brass Candle Holder',
        'Woven Floor Rug', 'Cedar Incense Set',
    ],
};

const CATEGORY = {
    fashion: { category: 'Fashion', subCategory: 'Apparel', base: 1499, brand: ['Atelier North', 'Studio Marrow', 'Field Notes', 'Kindred'] },
    shoes: { category: 'Shoes', subCategory: 'Footwear', base: 2299, brand: ['Ardent', 'Northbound', 'Salvage'] },
    watches: { category: 'Watches', subCategory: 'Watches', base: 4999, brand: ['Meridian', 'Cinder', 'Noon'] },
    jewellery: { category: 'Jewellery', subCategory: 'Jewellery', base: 1899, brand: ['Lumen & Co.', 'Moss', 'Kindred'] },
    bags: { category: 'Bags', subCategory: 'Bags & accessories', base: 2799, brand: ['Atelier North', 'Salvage', 'Field Notes'] },
    electronics: { category: 'Electronics', subCategory: 'Audio & cameras', base: 3499, brand: ['Noon Audio', 'Cinder Labs', 'Studio Marrow'] },
    beauty: { category: 'Beauty', subCategory: 'Skincare & fragrance', base: 899, brand: ['Moss Botanics', 'Lumen & Co.', 'Soft Hours'] },
    home: { category: 'Home', subCategory: 'Home & living', base: 1199, brand: ['Field Notes', 'Moss', 'Atelier North'] },
};

const COLORS = {
    fashion: ['Ink', 'Clay', 'Cream', 'Butter'],
    shoes: ['Chalk', 'Tan', 'Black'],
    watches: ['Steel', 'Gold', 'Black'],
    jewellery: ['Gold', 'Silver', 'Pearl'],
    bags: ['Tan', 'Black', 'Olive'],
    electronics: ['Graphite', 'Mist', 'Cream'],
    beauty: ['Clear', 'Amber'],
    home: ['Natural', 'Chalk', 'Moss'],
};

const FEATURES = {
    fashion: ['Natural fibres', 'Relaxed fit', 'Made for layering'],
    shoes: ['Cushioned footbed', 'Everyday sole', 'Leather upper'],
    watches: ['Sapphire crystal', 'Quartz movement', 'Water resistant'],
    jewellery: ['Recycled metal', 'Hand finished', 'Everyday wear'],
    bags: ['Structured base', 'Cotton lining', 'Adjustable strap'],
    electronics: ['Wireless', 'USB-C charging', 'Two-year warranty'],
    beauty: ['Dermatologist tested', 'Vegan formula', 'Refillable'],
    home: ['Hand finished', 'Natural material', 'Made to last'],
};

const description = (name, group) => {
    const { category } = CATEGORY[group];
    return `${name} — a demonstration ${category.toLowerCase()} piece from the LuxeStore sample catalogue. `
        + 'Considered materials, an easy point of view and a colour that earns its place in the everyday. '
        + 'This listing is fictional sample inventory created to test the shopping experience.';
};

export const buildDemoProducts = (assets) => {
    const byGroup = assets.byGroup || {};
    const products = [];
    const fashionCampaign = (byGroup.campaign || []).slice(0, 10);
    const entries = Object.entries(NAMES);

    entries.forEach(([group, names]) => {
        const config = CATEGORY[group];
        const images = [...(byGroup[group] || [])];
        if (group === 'fashion') images.push(...fashionCampaign);
        let used = 0;

        names.forEach((name, index) => {
            const primary = images[index % images.length];
            if (!primary) return;
            const gallery = [
                primary,
                images[(index + 1) % images.length],
                images[(index + 2) % images.length],
            ].filter(Boolean);
            const price = Math.round((config.base + ((index * 137) % 2600)) / 10) * 10 - 1;
            const hasOriginal = index % 4 === 0;
            const number = products.length + 1;

            products.push({
                sku: `DEMO-${String(number).padStart(3, '0')}`,
                name,
                image: primary,
                images: [...new Set(gallery)],
                description: description(name, group),
                brand: config.brand[index % config.brand.length],
                category: config.category,
                subCategory: config.subCategory,
                price,
                originalPrice: hasOriginal ? Math.round(price * 1.28) : undefined,
                countInStock: index % 17 === 16 ? 0 : 12 + ((index * 7) % 74),
                rating: Number((4.1 + ((index * 3) % 9) / 10).toFixed(1)),
                numReviews: 18 + ((index * 11) % 230),
                colors: COLORS[group],
                features: FEATURES[group],
                isFeatured: index === 0,
                isDemo: true,
            });
            used += 1;
        });

        if (used !== names.length) {
            throw new Error(`Not enough ${group} images to build ${names.length} demo products (got ${images.length}).`);
        }
    });

    return products;
};

export const DEMO_PRODUCT_COUNT = Object.values(NAMES).reduce((total, names) => total + names.length, 0);
