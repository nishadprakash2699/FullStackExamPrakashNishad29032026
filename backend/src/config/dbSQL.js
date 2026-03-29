import knexLib from 'knex';

const url = process.env.SQL_DATABASE_URL || '';
let client = 'sqlite3';
let config = { connection: { filename: './data.sqlite' }, useNullAsDefault: true };

if (url.startsWith('postgres://') || url.startsWith('postgresql://')) {
  client = 'pg';
  config = { connection: url, pool: { min: 0, max: 5 } };
} else if (url.startsWith('mysql://') || url.startsWith('mysql2://')) {
  client = 'mysql2';
  config = { connection: url, pool: { min: 0, max: 5 } };
}

export const knex = knexLib({ client, ...config });
