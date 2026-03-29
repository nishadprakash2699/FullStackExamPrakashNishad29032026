import { Product } from '../models/mongo/Product.js';

export const getProductCategoryStats = async () => {
  const rows = await Product.aggregate([
    {
      $group: {
        _id: { $ifNull: ['$category', 'Uncategorized'] },
        count: { $sum: 1 },
        avg_price: { $avg: '$price' },
        min_price: { $min: '$price' },
        max_price: { $max: '$price' }
      }
    },
    { $sort: { count: -1 } }
  ]);
  return rows.map((r) => ({
    category: r._id,
    count: r.count,
    avg_price: r.avg_price,
    min_price: r.min_price,
    max_price: r.max_price
  }));
};
