import cartService from "../services/cart.service.js";
import asyncHandler from "../utils/asyncHandler.js";

const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCarts(req.user._id);
  res.json({ success: true, data: cart });
});

const addItem = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const cart = await cartService.addToCart(req.user._id, productId, quantity);
  res.status(201).json({ success: true, data: cart });
});

const updateItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await cartService.updateCartItem(req.user._id, req.params.productId, quantity);
  res.json({ success: true, data: cart });
});

const removeItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeFromCart(req.user._id, req.params.productId);
  res.json({ success: true, data: cart });
});

export default { getCart, addItem, updateItem, removeItem };
