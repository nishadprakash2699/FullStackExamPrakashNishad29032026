import mongoose from 'mongoose';
import { Product } from '../src/models/mongo/Product.js';

const parseSeedTarget = () => {
  const fromEnv = process.env.SEED_PRODUCTS;
  if (fromEnv && Number.isFinite(Number(fromEnv))) return parseInt(fromEnv, 10);
  const arg = process.argv.find((a) => a.startsWith('--seed='));
  if (!arg) return null;
  const value = arg.split('=')[1] || '';
  if (!value || !Number.isFinite(Number(value))) return null;
  return parseInt(value, 10);
};

const seedProductsUpTo = async (targetCount) => {
  if (!targetCount || targetCount <= 0) return { inserted: 0, existing: 0, finalCount: 0 };

  await Product.ensureIndexes();
  const existing = await Product.countDocuments();
  const toAdd = Math.max(0, targetCount - existing);
  if (toAdd === 0) return { inserted: 0, existing, finalCount: existing };

  const categories = ['Electronics', 'Apparel', 'Books', 'Home', 'Beauty', 'Sports', 'Toys', 'Grocery'];
  const adjectives = ['Air', 'Ultra', 'Smart', 'Pro', 'Classic', 'Lite', 'Max', 'Prime', 'Eco', 'Power'];
  const nouns = [
    'Runner',
    'Phone',
    'Laptop',
    'Bottle',
    'Backpack',
    'Mixer',
    'Headphones',
    'Sneakers',
    'Watch',
    'Lamp',
    'Chair',
    'Keyboard',
    'Mouse',
    'Camera',
    'Book'
  ];

  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[rand(0, arr.length - 1)];

  let inserted = 0;
  const batchSize = 500;
  while (inserted < toAdd) {
    const n = Math.min(batchSize, toAdd - inserted);
    const batch = Array.from({ length: n }, (_, i) => {
      const category = pick(categories);
      const index = existing + inserted + i + 1;
      const name = `${pick(adjectives)} ${pick(nouns)} ${index}`;
      const price = rand(50, 5000) * 10;
      const stock = rand(0, 200);
      return { name, description: `${name} - ${category}`, price, category, stock };
    });
    await Product.insertMany(batch);
    inserted += n;
  }

  const finalCount = await Product.countDocuments();
  return { inserted, existing, finalCount };
};

const run = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.log(JSON.stringify({ ok: false, message: 'MONGO_URI not set' }));
    return;
  }
  await mongoose.connect(uri);
  const seedTarget = parseSeedTarget();
  const seed = seedTarget ? await seedProductsUpTo(seedTarget) : null;
  const count = await Product.countDocuments();
  const sample = await Product.find({}).limit(10).lean();
  console.log(JSON.stringify({ ok: true, seed, products: { count, sample } }, null, 2));
  await mongoose.disconnect();
};

run();
