import{ Category, Product, Promotion } from "../models/index.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { paginateQuery } from "../utils/paginate.js";
import { syncPromotionActiveState } from "../services/promotion.service.js";
import { schedulePromotionJobs, cancelPromotionJobs } from "../jobs/promotion.jobs.js";
import { getEffectivePrice, getActivePromotions } from "../services/promotion.service.js";
// Categories
const listCategories = asyncHandler(async (req, res) => {
  const result = await paginateQuery(Category, {}, req.query);
  res.json({ success: true, ...result });
});

const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, data: category });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) throw new AppError('Category not found', 404);
  res.json({ success: true, data: category });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new AppError('Category not found', 404);
  res.json({ success: true, message: 'Category deleted' });
});

// Products
const listProducts = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.categoryId) {
    filter.categoryId = req.query.categoryId;
  }

  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === "true";
  }

  const result = await paginateQuery(Product, filter, req.query, {
    populate: {
      path: "categoryId",
      select: "name",
    },
  });

  // Fetch promotions only once
  const activePromos = await getActivePromotions();

  const products = result.data.map((product) => ({
    ...product.toObject(),
    ...getEffectivePrice(product, activePromos),
  }));

  res.json({
    success: true,
    ...result,
    data: products,
  });
});

const createProduct = asyncHandler(async (req, res) => {

  const imageUrls = req.files.map(file => file.location);

  const product = await Product.create({
    ...req.body,
    images: imageUrls,
    
  });

  res.status(201).json({
    success: true,
    data: product,
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true, data: product });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true, message: 'Product deleted' });
});

const updateStock = asyncHandler(async (req, res) => {
  const { stock } = req.body;
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { stock },
    { new: true, runValidators: true }
  );
  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true, data: product });
});

// Promotions
const listPromotions = asyncHandler(async (req, res) => {
  const result = await paginateQuery(Promotion, {}, req.query);
  res.json({ success: true, ...result });
});

const createPromotion = asyncHandler(async (req, res) => {
  const promotion = await Promotion.create(req.body);
  await syncPromotionActiveState(promotion);
  await schedulePromotionJobs(promotion);
  res.status(201).json({ success: true, data: promotion });
});

const updatePromotion = asyncHandler(async (req, res) => {
  const promotion = await Promotion.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!promotion) throw new AppError('Promotion not found', 404);
  await syncPromotionActiveState(promotion);
  await cancelPromotionJobs(promotion._id);
  await schedulePromotionJobs(promotion);
  res.json({ success: true, data: promotion });
});

const deletePromotion = asyncHandler(async (req, res) => {
  const promotion = await Promotion.findByIdAndDelete(req.params.id);
  if (!promotion) throw new AppError('Promotion not found', 404);
  await cancelPromotionJobs(promotion._id);
  res.json({ success: true, message: 'Promotion deleted' });
});

export default {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
  listPromotions,
  createPromotion,
  updatePromotion,
  deletePromotion,
};
