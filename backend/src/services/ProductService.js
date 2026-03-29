import mongoose from 'mongoose';
import { Product } from '../models/mongo/Product.js';

export const listProducts = async ({ search, category, page, limit }) => {
  if (mongoose.connection.readyState !== 1) {
    return { data: [], page, limit, total: 0, totalPages: 1 };
  }
  const filter = {};
  if (search) {
    filter.$text = { $search: search };
  }
  if (category) {
    filter.category = category;
  }
  const skip = Math.max(0, (page - 1) * limit);
  const cursor = Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit);
  const [items, total] = await Promise.all([cursor.exec(), Product.countDocuments(filter)]);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return { data: items, page, limit, total, totalPages };
};

export const getProductById = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  if (mongoose.connection.readyState !== 1) return null;
  return Product.findById(id).lean();
};
