import { getCart, addItem, updateItem, removeItem, clearCart } from '../services/CartService.js';

export const getMyCart = async (req, res) => {
  const cart = await getCart(req.user.id);
  res.json({ data: cart });
};

export const postItem = async (req, res) => {
  const { productId, quantity } = req.body || {};
  const cart = await addItem(req.user.id, productId, parseInt(quantity || 1, 10));
  if (!cart) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found' } });
    return;
  }
  res.json({ data: cart });
};

export const putItem = async (req, res) => {
  const { quantity } = req.body || {};
  const cart = await updateItem(req.user.id, req.params.productId, parseInt(quantity || 1, 10));
  res.json({ data: cart });
};

export const deleteItem = async (req, res) => {
  const cart = await removeItem(req.user.id, req.params.productId);
  res.json({ data: cart });
};

export const deleteCart = async (req, res) => {
  const cart = await clearCart(req.user.id);
  res.json({ data: cart });
};
