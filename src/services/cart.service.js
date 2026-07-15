import { Cart, Product } from "../models/index.js";
import AppError from "../utils/AppError.js";
import { getEffectivePrice, getActivePromotions } from "./promotion.service.js";

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
  }
  return cart;
};

const enrichCartItems = async (cart) => {
  const activePromos = await getActivePromotions();
  const enrichedItems = await Promise.all(
    cart.items.map(async (item) => {
      const product = await Product.findById(item.productId).populate('categoryId', 'name');
      if (!product) {
        return {
          ...item.toObject(),
          product: null,
          priceChanged: false,
        };
      }

      const currentPricing =  getEffectivePrice(product, activePromos);
      const snapshotFinalPrice = item.priceAtAdd - item.discountApplied;
      const priceChanged = Math.abs(currentPricing.finalPrice - snapshotFinalPrice) > 0.01;

      return {
        ...item.toObject(),
        product,
        priceChanged,
        currentPrice: currentPricing.finalPrice,
        currentBasePrice: currentPricing.basePrice,
        currentDiscountApplied: currentPricing.discountApplied,
      };
    })
  );

  const subtotal = enrichedItems.reduce(
    (sum, item) => sum + (item.priceAtAdd - item.discountApplied) * item.quantity,
    0
  );

  return { ...cart.toObject(), items: enrichedItems, subtotal };
};

const addToCart = async (userId, productId, quantity) => {
  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new AppError('Product not found', 404);
  }
  if (product.stock < quantity) {
    throw new AppError('Insufficient stock', 400);
  }
  const activePromos = await getActivePromotions();
  const pricing =  getEffectivePrice(product, activePromos);
  const cart = await getOrCreateCart(userId);
  const existingIndex = cart.items.findIndex((i) => i.productId.toString() === productId);

  if (existingIndex >= 0) {
    const newQty = cart.items[existingIndex].quantity + quantity;
    if (product.stock < newQty) {
      throw new AppError('Insufficient stock', 400);
    }
    cart.items[existingIndex].quantity = newQty;
  } else {
    cart.items.push({
      productId,
      quantity,
      priceAtAdd: pricing.basePrice,
      discountApplied: pricing.discountApplied,
    });
  }

  await cart.save();
  return enrichCartItems(cart);
};

const updateCartItem = async (userId, productId, quantity) => {
  const cart = await getOrCreateCart(userId);
  const itemIndex = cart.items.findIndex((i) => i.productId.toString() === productId);
  if (itemIndex < 0) {
    throw new AppError('Item not in cart', 404);
  }

  const product = await Product.findById(productId);
  if (!product || product.stock < quantity) {
    throw new AppError('Insufficient stock', 400);
  }

  cart.items[itemIndex].quantity = quantity;
  await cart.save();
  return enrichCartItems(cart);
};

const removeFromCart = async (userId, productId) => {
  const cart = await getOrCreateCart(userId);
  const initialLength = cart.items.length;
  cart.items = cart.items.filter((i) => i.productId.toString() !== productId);

  if (cart.items.length === initialLength) {
    throw new AppError('Item not in cart', 404);
  }

  await cart.save();
  return enrichCartItems(cart);
};

const getCarts = async (userId) => {
  const cart = await getOrCreateCart(userId);
  return enrichCartItems(cart);
};

const clearCart = async (userId) => {
  await Cart.findOneAndUpdate({ userId }, { items: [], lastReminderSent: null });
};

export default {
  getOrCreateCart,
  enrichCartItems,
  addToCart,
  updateCartItem,
  removeFromCart,
  getCarts,
  clearCart,
};
