import { Cart, Order, User } from "../models/index.js";
import  cancelUnpaidOrder  from "../services/order.service.js";

const defineCartJobs = (agenda) => {
  agenda.define('abandonedCartReminder', async () => {
    const hours = parseInt(process.env.ABANDONED_CART_HOURS, 10) || 48;
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
    const reminderCooldown = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const carts = await Cart.find({
      'items.0': { $exists: true },
      updatedAt: { $lte: cutoff },
      $or: [{ lastReminderSent: null }, { lastReminderSent: { $lte: reminderCooldown } }],
    });

    for (const cart of carts) {
      const user = await User.findById(cart.userId);
      if (!user) continue;

      await sendAbandonedCartReminder(user, cart);
      cart.lastReminderSent = new Date();
      await cart.save();
    }
  });
};

const defineOrderJobs = (agenda) => {
  agenda.define('cancelUnpaidOrders', async () => {
    const hours = parseInt(process.env.UNPAID_ORDER_CANCEL_HOURS, 10) || 24;
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);

    const orders = await Order.find({ status: 'pending', createdAt: { $lte: cutoff } });
    for (const order of orders) {
      await cancelUnpaidOrder(order);
    }
  });
};

export default { defineCartJobs, defineOrderJobs };
