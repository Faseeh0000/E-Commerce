import orderService from "../services/order.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";

const checkout = asyncHandler(async (req, res) => {
  const { shippingAddress } = req.body;
  if (!shippingAddress) throw new AppError('Shipping address is required', 400);

  const result = await orderService.checkout(req.user._id, shippingAddress);
  res.status(201).json({ success: true, data: result });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getUserOrders(req.user._id, req.query);
  res.json({ success: true, ...result });
});

const getOrder = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id, req.user._id, false);
  res.json({ success: true, data: order });
});

const getAllOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getAllOrders(req.query);
  res.json({ success: true, ...result });
});

const updateStatus = asyncHandler(async (req, res) => {

  const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
  res.json({ success: true, data: order });
});

export default { checkout, getMyOrders, getOrder, getAllOrders, updateStatus };
