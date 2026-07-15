import mongoose from 'mongoose';
import { Order, Product, Payment, User } from '../models/index.js';
import AppError from '../utils/AppError.js';
import { paginateQuery } from '../utils/paginate.js';
import cart from './cart.service.js';
const { getOrCreateCart, clearCart } = cart;
import { getEffectivePrice, getActivePromotions } from './promotion.service.js';
import stripe from '../config/stripe.js';

const buildOrderItemsFromCart = async (cart) => {
  const orderItems = [];

  for (const item of cart.items) {
    const product = await Product.findById(item.productId);
    if (!product || !product.isActive) {
      throw new AppError(`Product ${item.productId} is no longer available`, 400);
    }
    if (product.stock < item.quantity) {
      throw new AppError(`Insufficient stock for ${product.name}`, 400);
    }
  const activePromos = await getActivePromotions();
    const pricing = await getEffectivePrice(product, activePromos);
    orderItems.push({
      productId: product._id,
      quantity: item.quantity,
      priceAtPurchase: pricing.basePrice,
      discountApplied: pricing.discountApplied,
    });
  }

  return orderItems;
};

const calculateTotal = (items) =>
  items.reduce(
    (sum, item) => sum + (item.priceAtPurchase - item.discountApplied) * item.quantity,
    0
  );

const decrementStock = async (items, session) => {
  for (const item of items) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.productId, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
      { new: true, session }
    );
    if (!updated) {
      throw new AppError('Stock update failed during checkout', 400);
    }
  }
};

const restoreStock = async (items, session) => {
  for (const item of items) {
    await Product.findByIdAndUpdate(
      item.productId,
      { $inc: { stock: item.quantity } },
      { session }
    );
  }
};

const checkout = async (userId, shippingAddress) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const cart = await getOrCreateCart(userId);
    if (!cart.items.length) {
      throw new AppError('Cart is empty', 400);
    }

    const orderItems = await buildOrderItemsFromCart(cart);
    const totalAmount = calculateTotal(orderItems);

    const [order] = await Order.create(
      [
        {
          userId,
          items: orderItems,
          totalAmount,
          status: 'pending',
          shippingAddress,
        },
      ],
      { session }
    );

    await decrementStock(orderItems, session);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(totalAmount * 100),
      currency: 'usd',
      metadata: {
        orderId: order._id.toString(),
        userId: userId.toString(),
      },
    });

    const [payment] = await Payment.create(
      [
        {
          orderId: order._id,
          userId,
          stripePaymentIntentId: paymentIntent.id,
          amount: totalAmount,
          currency: 'usd',
          status: 'pending',
        },
      ],
      { session }
    );

    order.paymentId = payment._id;
    await order.save({ session });

    await clearCart(userId);
    await session.commitTransaction();

    return {
      order,
      payment,
      clientSecret: paymentIntent.client_secret,
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const getUserOrders = async (userId, query) =>
  paginateQuery(Order, { userId }, query, { populate: [{ path: 'paymentId' }] });

const getAllOrders = async (query) => {
  const filter = {};
  if (query.status) filter.status = query.status;
  return paginateQuery(Order, filter, query, {
    populate: [{ path: 'userId', select: 'name email' }, { path: 'paymentId' }],
  });
};

const getOrderById = async (orderId, userId, isAdmin = false) => {
  const order = await Order.findById(orderId)
    .populate('items.productId')
    .populate('paymentId')
    .populate('userId', 'name email');

  if (!order) throw new AppError('Order not found', 404);
  if (!isAdmin && order.userId._id.toString() !== userId.toString()) {
    throw new AppError('Order not found', 404);
  }
  return order;
};

const updateOrderStatus = async (orderId, status) => {
  const order = await Order.findByIdAndUpdate(orderId, { status }, { new: true });
  if (!order) throw new AppError('Order not found', 404);
  return order;
};

const cancelUnpaidOrder = async (order) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    await restoreStock(order.items, session);
    order.status = 'cancelled';
    await order.save({ session });
    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export default {
  checkout,
  getUserOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelUnpaidOrder,
  restoreStock,
  calculateTotal,
};
