import Order from '../models/Order.js';
import Product from '../models/Product.js';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req, res) => {
  try {
    const {
      customerName,
      address,
      products,
      totalAmount,
      paymentMode,
      paymentDetails,
    } = req.body;

    if (products && products.length === 0) {
      res.status(400).json({ message: 'No order items' });
      return;
    }

    const order = new Order({
      user: req.user._id,
      customerName,
      address,
      products,
      totalAmount,
      paymentMode,
      paymentDetails,
    });

    const createdOrder = await order.save();

    // Increment growthRate for each product ordered
    if (products && products.length > 0) {
      for (const item of products) {
        if (item.name) {
          await Product.findOneAndUpdate(
            { name: item.name },
            { $inc: { growthRate: item.qty || 1 } }
          );
        }
      }
    }

    res.status(201).json(createdOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get orders (Admin sees all, User sees own)
// @route   GET /api/orders
// @access  Private
export const getOrders = async (req, res) => {
  try {
    let orders;
    if (req.user.isAdmin) {
      orders = await Order.find({}).sort({ createdAt: -1 });
    } else {
      orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    }
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
