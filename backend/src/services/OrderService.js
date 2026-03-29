import crypto from 'crypto';
import { knex } from '../config/dbSQL.js';
import { Cart } from '../models/mongo/Cart.js';
import { CategorySales } from '../models/mongo/CategorySales.js';

export const checkout = async (userId) => {
  if (!knex) return { ok: false, status: 500, code: 'SQL_NOT_CONFIGURED', message: 'SQL not configured' };
  const cart = await Cart.findOne({ userId });
  if (!cart || cart.items.length === 0) return { ok: false, status: 400, code: 'EMPTY_CART', message: 'Empty cart' };
  const total = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const orderId = crypto.randomUUID();
  await knex.transaction(async (trx) => {
    await trx('orders').insert({ id: orderId, user_id: userId, total_amount: total, status: 'PAID' });
    for (const item of cart.items) {
      await trx('order_items').insert({
        id: crypto.randomUUID(),
        order_id: orderId,
        product_id: String(item.productId),
        product_name: item.name,
        unit_price: item.price,
        quantity: item.quantity
      });
      await CategorySales.updateOne(
        { category: item.category || 'Uncategorized' },
        { $inc: { totalSalesAmount: item.price * item.quantity, totalUnitsSold: item.quantity } },
        { upsert: true }
      );
    }
  });
  cart.items = [];
  await cart.save();
  return { ok: true, orderId };
};

export const listOrders = async (userId, page = 1, limit = 10) => {
  if (!knex) return { ok: false, status: 500, code: 'SQL_NOT_CONFIGURED', message: 'SQL not configured' };
  const offset = Math.max(0, (page - 1) * limit);
  const orders = await knex('orders').where({ user_id: userId }).orderBy('created_at', 'desc').limit(limit).offset(offset);
  const ids = orders.map((o) => o.id);
  const items = ids.length ? await knex('order_items').whereIn('order_id', ids) : [];
  return { ok: true, data: orders.map((o) => ({ ...o, items: items.filter((i) => i.order_id === o.id) })) };
};
