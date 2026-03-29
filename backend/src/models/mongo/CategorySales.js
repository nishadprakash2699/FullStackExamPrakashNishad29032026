import mongoose from 'mongoose';

const CategorySalesSchema = new mongoose.Schema(
  {
    category: { type: String, unique: true, index: true },
    totalSalesAmount: { type: Number, default: 0 },
    totalUnitsSold: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const CategorySales =
  mongoose.models.CategorySales || mongoose.model('CategorySales', CategorySalesSchema);
