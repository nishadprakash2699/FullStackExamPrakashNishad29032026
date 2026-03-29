import mongoose from 'mongoose';
import { Product } from '../models/mongo/Product.js';

export const connectMongoAndSeed = async () => {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) return;
    await mongoose.connect(uri);
    await Product.ensureIndexes();
    const count = await Product.countDocuments();
    if (count === 0) {
      await Product.insertMany([
        { name: 'Phone X', description: 'Smartphone', price: 699, category: 'Electronics', stock: 20 },
        { name: 'Laptop Pro', description: 'High performance laptop', price: 1299, category: 'Electronics', stock: 15 },
        { name: 'Running Shoes', description: 'Comfortable shoes', price: 89, category: 'Apparel', stock: 50 },
        { name: 'Novel Book', description: 'Fiction', price: 19, category: 'Books', stock: 100 }
      ]);
    }
  } catch (e) {}
};
