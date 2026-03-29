import { register, login, me, logout } from '../services/AuthService.js';

export const postRegister = async (req, res) => {
  const { email, password, name } = req.body || {};
  const result = await register({ email, password, name });
  if (!result.ok) {
    res.status(result.status).json({ error: { code: result.code, message: result.message } });
    return;
  }
  res.json({ data: result.user });
};

export const postLogin = async (req, res) => {
  const { email, password } = req.body || {};
  const result = await login({ email, password });
  if (!result.ok) {
    res.status(result.status).json({ error: { code: result.code, message: result.message } });
    return;
  }
  res.cookie('token', result.token, { httpOnly: true, sameSite: 'lax' });
  res.json({ data: result.user });
};

export const getMe = async (req, res) => {
  const result = await me(req.user?.id || '');
  if (!result.ok) {
    res.status(result.status).json({ error: { code: result.code, message: result.message } });
    return;
  }
  res.json({ data: result.user });
};

export const postLogout = async (req, res) => {
  await logout();
  res.clearCookie('token');
  res.json({ ok: true });
};
