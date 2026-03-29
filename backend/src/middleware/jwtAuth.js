import jwt from 'jsonwebtoken';

export const jwtAuth = (req, res, next) => {
  const header = req.headers.authorization || '';
  const tokenFromHeader = header.startsWith('Bearer ') ? header.slice(7) : null;
  const token = req.cookies.token || tokenFromHeader || null;
  if (!token) {
    res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Unauthorized' } });
    return;
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    req.user = { id: payload.sub, email: payload.email, name: payload.name };
    next();
  } catch {
    res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Unauthorized' } });
  }
};
