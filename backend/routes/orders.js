// [kiran] Admin orders log views and fulfillment status update route
import express from 'express';
import Order from '../models/Order.js';
import verifyAdminToken from '../middleware/auth.js';

const router = express.Router();

// GET /api/orders (Admin Only) - Get list of all orders
router.get('/', verifyAdminToken, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error('Fetch orders error:', error);
    res.status(500).json({ message: 'Server error retrieving orders' });
  }
});

// PUT /api/orders/:id/status (Admin Only) - Update order fulfillment status
router.put('/:id/status', verifyAdminToken, async (req, res) => {
  const { fulfillmentStatus } = req.body;

  if (!fulfillmentStatus) {
    return res.status(400).json({ message: 'Fulfillment status is required' });
  }

  const validStatuses = ['Placed', 'Shipped', 'Delivered'];
  if (!validStatuses.includes(fulfillmentStatus)) {
    return res.status(400).json({ message: 'Invalid fulfillment status. Must be Placed, Shipped, or Delivered.' });
  }

  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.fulfillmentStatus = fulfillmentStatus;
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error updating order status' });
  }
});

export default router;
