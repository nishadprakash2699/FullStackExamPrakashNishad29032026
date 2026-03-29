import { listProducts, getProductById } from '../services/ProductService.js';

export const getList = async (req, res) => {
  const { search = '', category = '', page = '1', limit = '12' } = req.query;
  const result = await listProducts({ search, category, page: parseInt(page, 10), limit: parseInt(limit, 10) });
  res.json(result);
};

export const getDetail = async (req, res) => {
  const id = req.params.id;
  const product = await getProductById(id);
  if (!product) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found' } });
    return;
  }
  res.json({ data: product });
};
