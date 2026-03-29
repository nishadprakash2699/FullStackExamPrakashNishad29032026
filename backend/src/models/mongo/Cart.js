import mongoose from 'mongoose';

const CartSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, required: true },
        name: { type: String, required: true },
        category: { type: String, required: false },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true }
      }
    ]
  },
  { timestamps: true }
);

export const Cart = mongoose.models.Cart || mongoose.model('Cart', CartSchema);
