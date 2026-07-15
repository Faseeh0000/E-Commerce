import paymentService from "../services/payment.service.js";
import asyncHandler from "../utils/asyncHandler.js";

const webhook = asyncHandler(async (req, res) => {
  const signature = req.headers['stripe-signature'];
  const result = await paymentService.handleWebhook(req.body, signature);
  res.json(result);
});

export default { webhook };
