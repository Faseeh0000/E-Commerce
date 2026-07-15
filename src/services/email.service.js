
import createTransporter from '../config/email.js';
const sendEmail = async ({ to, subject, html }) => {
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[Email stub] To: ${to} | Subject: ${subject}`);
    return;
  }

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
  });
};

const sendOrderConfirmation = async (user, order) => {
  const itemsHtml = order.items
    .map(
      (item) =>
        `<li>${item.quantity}x product — $${(item.priceAtPurchase - item.discountApplied).toFixed(2)} each</li>`
    )
    .join('');

  await sendEmail({
    to: user.email,
    subject: `Order Confirmation #${order._id}`,
    html: `
      <h2>Thank you for your order, ${user.name}!</h2>
      <p>Your order has been confirmed and payment received.</p>
      <p><strong>Order ID:</strong> ${order._id}</p>
      <p><strong>Total:</strong> $${order.totalAmount.toFixed(2)}</p>
      <ul>${itemsHtml}</ul>
      <p>Status: ${order.status}</p>
    `,
  });
};

const sendSaleStartedEmail = async (user, promotion) => {
  await sendEmail({
    to: user.email,
    subject: `Sale Alert: ${promotion.name}`,
    html: `
      <h2>${promotion.name} is now live!</h2>
      <p>Enjoy ${promotion.discountPercent}% off on selected items.</p>
      <p><a href="${process.env.CLIENT_URL || '#'}">Shop now</a></p>
    `,
  });
};

const sendAbandonedCartReminder = async (user, cart) => {
  await sendEmail({
    to: user.email,
    subject: 'You left items in your cart',
    html: `
      <h2>Hi ${user.name},</h2>
      <p>You have ${cart.items.length} item(s) waiting in your cart.</p>
      <p><a href="${process.env.CLIENT_URL || '#'}/cart">Complete your purchase</a></p>
    `,
  });
};

export {
  sendEmail,
  sendOrderConfirmation,
  sendSaleStartedEmail,
  sendAbandonedCartReminder,
};
