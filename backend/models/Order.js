import mongoose from 'mongoose';

const orderSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    customerName: { type: String, required: true },
    address: { type: String, required: true },
    products: [
      {
        name: { type: String, required: true },
        qty: { type: Number, required: true },
        price: { type: Number, required: true },
        image: { type: String, required: true },
        weight: { type: String },
      },
    ],
    totalAmount: { type: Number, required: true },
    paymentMode: { type: String, required: true },
    paymentDetails: { type: String },
    status: { type: String, default: 'Placed' },
  },
  { timestamps: true }
);

const Order = mongoose.model('Order', orderSchema);
export default Order;
