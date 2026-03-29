import { checkout, listOrders } from '../services/OrderService.js';

export const postCheckout = async (req, res) => {
  const result = await checkout(req.user.id);
  if (!result.ok) {
    res.status(result.status).json({ error: { code: result.code, message: result.message } });
    return;
  }
  res.json({ data: { orderId: result.orderId } });
};

export const getOrders = async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '10', 10);
  const result = await listOrders(req.user.id, page, limit);
  if (!result.ok) {
    res.status(result.status).json({ error: { code: result.code, message: result.message } });
    return;
  }
  res.json({ data: result.data });
};
