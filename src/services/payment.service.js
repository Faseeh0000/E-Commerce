import stripe from "../config/stripe.js";
import { Order, Payment, User } from "../models/index.js";
import AppError from "../utils/AppError.js";
import  { sendOrderConfirmation } from "./email.service.js";

const handleWebhook = async (rawBody, signature) => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new AppError('Stripe webhook secret not configured', 500);
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    throw new AppError(`Webhook signature verification failed: ${err.message}`, 400);
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    await handlePaymentSucceeded(paymentIntent);
  } else if (event.type === 'payment_intent.payment_failed') {
    const paymentIntent = event.data.object;
    await handlePaymentFailed(paymentIntent);
  }

  return { received: true };
};

const handlePaymentSucceeded = async (paymentIntent) => {
  const payment = await Payment.findOne({ stripePaymentIntentId: paymentIntent.id });
  if (!payment || payment.status === 'succeeded') return;

  payment.status = 'succeeded';
  await payment.save();

  const order = await Order.findByIdAndUpdate(
    payment.orderId,
    { status: 'paid' },
    { new: true }
  ).populate('items.productId');

  if (order) {
    const user = await User.findById(order.userId);
    if (user) {
      await sendOrderConfirmation(user, order);
    }
  }
};

const handlePaymentFailed = async (paymentIntent) => {
  const payment = await Payment.findOne({ stripePaymentIntentId: paymentIntent.id });
  if (!payment) return;

  payment.status = 'failed';
  await payment.save();
};

export default { handleWebhook };
