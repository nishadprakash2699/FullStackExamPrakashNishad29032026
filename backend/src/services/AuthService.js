import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { knex } from '../config/dbSQL.js';
import crypto from 'crypto';

export const register = async ({ email, password, name }) => {
  if (!knex) return { ok: false, status: 500, code: 'SQL_NOT_CONFIGURED', message: 'SQL not configured' };
  if (!email || !password || !name) return { ok: false, status: 400, code: 'INVALID_INPUT', message: 'Invalid input' };
  const existing = await knex('users').where({ email }).first();
  if (existing) return { ok: false, status: 409, code: 'EMAIL_EXISTS', message: 'Email exists' };
  const hash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10));
  const id = crypto.randomUUID();
  await knex('users').insert({ id, email, password_hash: hash, name });
  return { ok: true, user: { id, email, name } };
};

export const login = async ({ email, password }) => {
  if (!knex) return { ok: false, status: 500, code: 'SQL_NOT_CONFIGURED', message: 'SQL not configured' };
  const user = await knex('users').where({ email }).first();
  if (!user) return { ok: false, status: 401, code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' };
  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) return { ok: false, status: 401, code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' };
  const token = jwt.sign({ sub: user.id, email: user.email, name: user.name }, process.env.JWT_SECRET || 'dev-secret', {
    expiresIn: process.env.JWT_EXPIRY || '7d'
  });
  return { ok: true, token, user: { id: user.id, email: user.email, name: user.name } };
};

export const me = async (userId) => {
  if (!knex) return { ok: false, status: 500, code: 'SQL_NOT_CONFIGURED', message: 'SQL not configured' };
  const user = await knex('users').where({ id: userId }).first();
  if (!user) return { ok: false, status: 404, code: 'NOT_FOUND', message: 'Not found' };
  return { ok: true, user: { id: user.id, email: user.email, name: user.name } };
};

export const logout = async () => {
  return { ok: true };
};
