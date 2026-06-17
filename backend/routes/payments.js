// [kiran] Razorpay order creation and server-side HMAC payment verification routes
import express from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { sendInvoiceEmail } from '../utils/sendEmail.js';
import rateLimit from 'express-rate-limit';

const router = express.Router();

// Initialize Razorpay SDK instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Rate limiter for order creation to prevent spamming payment endpoints
const orderLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 20, // Limit each IP to 20 requests per window
  message: { message: 'Too many order requests, please try again later' }
});

// POST /api/payments/order (Public) - Create a Razorpay Order
router.post('/order', orderLimiter, async (req, res) => {
  const { items } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Cart items are required to create an order' });
  }

  try {
    let computedSubtotal = 0;

    // Server-side price validation to prevent client-side tampering of totals
    for (const cartItem of items) {
      const dbProduct = await Product.findById(cartItem.productId);
      if (!dbProduct) {
        return res.status(404).json({ message: `Product not found: ${cartItem.name}` });
      }

      if (!dbProduct.inStock) {
        return res.status(400).json({ message: `${dbProduct.name} is currently out of stock` });
      }

      // Find price matching the selected weight label
      const weightOption = dbProduct.weightOptions.find(opt => opt.label === cartItem.weight);
      const expectedItemPrice = weightOption ? weightOption.price : dbProduct.basePrice;

      computedSubtotal += expectedItemPrice * cartItem.qty;
    }

    // Razorpay processes payments in paise (1 INR = 100 paise)
    const amountInPaise = computedSubtotal * 100;

    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: `receipt_rk_${Date.now()}`
    };

    const razorpayOrder = await razorpay.orders.create(options);

    res.status(201).json({
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      subtotal: computedSubtotal
    });
  } catch (error) {
    console.error('Create Razorpay order error:', error);
    res.status(500).json({ message: 'Error creating payment gateway order' });
  }
});

// POST /api/payments/verify (Public) - Verify Razorpay payment signature
router.post('/verify', async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    customerDetails,
    items
  } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !customerDetails || !items) {
    return res.status(400).json({ message: 'Missing transaction details' });
  }

  const { customerName, phone, address, pincode } = customerDetails;

  if (!customerName || !phone || !address || !pincode) {
    return res.status(400).json({ message: 'Missing shipping details' });
  }

  try {
    // 1. Re-verify the Razorpay HMAC signature
    const hmacSource = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(hmacSource)
      .digest('hex');

    const isVerified = expectedSignature === razorpay_signature;

    if (!isVerified) {
      return res.status(400).json({ message: 'Invalid payment signature. Verification failed.' });
    }

    // 2. Compute grand subtotal on the server to record in order database
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const dbProduct = await Product.findById(item.productId);
      if (!dbProduct) {
        return res.status(404).json({ message: `Product not found during verification: ${item.name}` });
      }

      const weightOption = dbProduct.weightOptions.find(opt => opt.label === item.weight);
      const verifiedPrice = weightOption ? weightOption.price : dbProduct.basePrice;

      subtotal += verifiedPrice * item.qty;

      validatedItems.push({
        productId: dbProduct._id,
        name: dbProduct.name,
        weight: item.weight,
        qty: item.qty,
        price: verifiedPrice
      });
    }

    // 3. Write paid order to MongoDB
    const order = new Order({
      customerName,
      phone,
      address,
      pincode,
      items: validatedItems,
      subtotal,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      paymentStatus: 'paid',
      fulfillmentStatus: 'Placed'
    });

    const savedOrder = await order.save();

    // 4. Trigger order invoice confirmation email (asynchronous to avoid checkout blocking)
    try {
      await sendInvoiceEmail(savedOrder);
    } catch (emailError) {
      console.error('Invoice sending error (order recorded successfully):', emailError);
      // We do not fail the request if the email notification fails, since the transaction succeeded.
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified and order created',
      order: savedOrder
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ message: 'Server error verifying payment' });
  }
});

export default router;
