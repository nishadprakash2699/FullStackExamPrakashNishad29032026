import { knex } from '../config/dbSQL.js';

export const getDailyRevenue = async (days = 7) => {
  const client = knex?.client?.config?.client || 'sqlite3';
  if (client === 'pg') {
    return await knex
      .select(knex.raw("date_trunc('day', created_at) as day"))
      .sum({ revenue: 'total_amount' })
      .from('orders')
      .whereRaw(`created_at >= now() - interval '${days} days'`)
      .groupBy('day')
      .orderBy('day', 'asc');
  } else if (client === 'mysql2') {
    return await knex('orders')
      .select(knex.raw('DATE(created_at) as day'))
      .sum({ revenue: 'total_amount' })
      .whereRaw('created_at >= NOW() - INTERVAL ? DAY', [days])
      .groupBy('day')
      .orderBy('day', 'asc');
  } else {
    return await knex('orders')
      .select(knex.raw('DATE(created_at) as day'))
      .sum({ revenue: 'total_amount' })
      .whereRaw(`created_at >= datetime('now', '-${days} days')`)
      .groupBy('day')
      .orderBy('day', 'asc');
  }
};

export const getTopSpenders = async (limit = 3) => {
  const rows = await knex('users as u')
    .leftJoin('orders as o', 'o.user_id', 'u.id')
    .select('u.id', 'u.email')
    .sum({ total_spent: 'o.total_amount' })
    .groupBy('u.id', 'u.email')
    .orderBy('total_spent', 'desc')
    .limit(limit);
  return rows;
};
