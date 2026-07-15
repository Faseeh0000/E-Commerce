import { Wishlist, Product } from "../models/index.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

const getWishlist = asyncHandler(async (req, res) => {
  let wishlist = await Wishlist.findOne({ userId: req.user._id }).populate({
    path: 'products',
    populate: { path: 'categoryId', select: 'name' },
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({ userId: req.user._id, products: [] });
  }

  res.json({ success: true, data: wishlist });
});

const addToWishlist = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new AppError('Product not found', 404);

  let wishlist = await Wishlist.findOne({ userId: req.user._id });
  if (!wishlist) {
    wishlist = await Wishlist.create({ userId: req.user._id, products: [product._id] });
  } else {
    const exists = wishlist.products.some((p) => p.toString() === req.params.productId);
    if (!exists) {
      wishlist.products.push(product._id);
      await wishlist.save();
    }
  }

  await wishlist.populate({ path: 'products', populate: { path: 'categoryId', select: 'name' } });
  res.status(201).json({ success: true, data: wishlist });
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ userId: req.user._id });
  if (!wishlist) throw new AppError('Wishlist not found', 404);

  wishlist.products = wishlist.products.filter((p) => p.toString() !== req.params.productId);
  await wishlist.save();
  await wishlist.populate({ path: 'products', populate: { path: 'categoryId', select: 'name' } });

  res.json({ success: true, data: wishlist });
});

export default{ getWishlist, addToWishlist, removeFromWishlist };
