import { knex } from '../config/dbSQL.js';

export const ensureSqlSchema = async () => {
  if (!knex) return;
  const hasUsers = await knex.schema.hasTable('users');
  if (!hasUsers) {
    await knex.schema.createTable('users', (t) => {
      t.string('id').primary();
      t.string('email').notNullable().unique().index();
      t.string('password_hash').notNullable();
      t.string('name').notNullable();
      t.timestamp('created_at').defaultTo(knex.fn.now());
    });
  }
  const hasOrders = await knex.schema.hasTable('orders');
  if (!hasOrders) {
    await knex.schema.createTable('orders', (t) => {
      t.string('id').primary();
      t.string('user_id').notNullable().index();
      t.decimal('total_amount', 10, 2).notNullable();
      t.string('status').defaultTo('PAID');
      t.timestamp('created_at').defaultTo(knex.fn.now()).index();
    });
  }
  const hasOrderItems = await knex.schema.hasTable('order_items');
  if (!hasOrderItems) {
    await knex.schema.createTable('order_items', (t) => {
      t.string('id').primary();
      t.string('order_id').notNullable().index();
      t.string('product_id').notNullable();
      t.string('product_name').notNullable();
      t.decimal('unit_price', 10, 2).notNullable();
      t.integer('quantity').notNullable();
    });
  }
};
