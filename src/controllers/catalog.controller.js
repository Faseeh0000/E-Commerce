import { Product, Category } from "../models/index.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { paginateQuery, isValidObjectId } from "../utils/paginate.js";
import { getEffectivePrice, getActivePromotions } from "../services/promotion.service.js";

const listProducts = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.categoryId) filter.categoryId = req.query.categoryId;
  if (req.query.search) filter.$text = { $search: req.query.search };

  const result = await paginateQuery(Product, filter, req.query, {
    populate: { path: 'categoryId', select: 'name' },
  });
 const activePromos = await getActivePromotions();
  const data = await Promise.all(
   
    result.data.map(async (product) => {
      const pricing = await getEffectivePrice(product, activePromos);
      return { ...product.toObject(), pricing };
    })
  );

  res.json({ success: true, ...result, data });
});

const getProduct = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError('Invalid product ID', 400);

  const product = await Product.findOne({ _id: req.params.id, isActive: true }).populate(
    'categoryId',
    'name'
  );
  if (!product) throw new AppError('Product not found', 404);

  const pricing = await getEffectivePrice(product);
  res.json({ success: true, data: { ...product.toObject(), pricing } });
});

const listCategories = asyncHandler(async (req, res) => {
  const result = await paginateQuery(Category, {}, req.query);
  res.json({ success: true, ...result });
});

export default { listProducts, getProduct, listCategories };

