import { knex } from '../src/config/dbSQL.js';

const run = async () => {
  if (!knex) {
    console.log(JSON.stringify({ ok: false, message: 'SQL not configured' }));
    return;
  }
  const tables = [];
  const hasUsers = await knex.schema.hasTable('users');
  const hasOrders = await knex.schema.hasTable('orders');
  const hasOrderItems = await knex.schema.hasTable('order_items');
  if (hasUsers) {
    const users = await knex('users').select('*').limit(10);
    tables.push({ table: 'users', count: users.length, sample: users });
  }
  if (hasOrders) {
    const orders = await knex('orders').select('*').limit(10);
    tables.push({ table: 'orders', count: orders.length, sample: orders });
  }
  if (hasOrderItems) {
    const items = await knex('order_items').select('*').limit(10);
    tables.push({ table: 'order_items', count: items.length, sample: items });
  }
  console.log(JSON.stringify({ ok: true, tables }, null, 2));
  await knex.destroy();
};

run();
