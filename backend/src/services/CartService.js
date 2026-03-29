import mongoose from 'mongoose';
import { Cart } from '../models/mongo/Cart.js';
import { Product } from '../models/mongo/Product.js';

export const getCart = async (userId) => {
  const cart = await Cart.findOne({ userId }).lean();
  return cart || { userId, items: [] };
};

export const addItem = async (userId, productId, quantity) => {
  if (!mongoose.Types.ObjectId.isValid(productId)) return null;
  const product = await Product.findById(productId).lean();
  if (!product) return null;
  const cart = (await Cart.findOne({ userId })) || new Cart({ userId, items: [] });
  const idx = cart.items.findIndex((i) => String(i.productId) === String(product._id));
  if (idx >= 0) {
    cart.items[idx].quantity += quantity;
  } else {
    cart.items.push({
      productId: product._id,
      name: product.name,
      category: product.category,
      price: product.price,
      quantity
    });
  }
  await cart.save();
  return cart;
};

export const updateItem = async (userId, productId, quantity) => {
  const cart = (await Cart.findOne({ userId })) || new Cart({ userId, items: [] });
  const idx = cart.items.findIndex((i) => String(i.productId) === String(productId));
  if (idx >= 0) {
    if (quantity <= 0) {
      cart.items.splice(idx, 1);
    } else {
      cart.items[idx].quantity = quantity;
    }
  }
  await cart.save();
  return cart;
};

export const removeItem = async (userId, productId) => {
  const cart = (await Cart.findOne({ userId })) || new Cart({ userId, items: [] });
  cart.items = cart.items.filter((i) => String(i.productId) !== String(productId));
  await cart.save();
  return cart;
};

export const clearCart = async (userId) => {
  const cart = (await Cart.findOne({ userId })) || new Cart({ userId, items: [] });
  cart.items = [];
  await cart.save();
  return cart;
};
