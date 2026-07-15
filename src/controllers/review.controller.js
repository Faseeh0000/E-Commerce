import { Review, Order } from "../models/index.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { paginateQuery, isValidObjectId } from "../utils/paginate.js";

const listReviews = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.productId)) throw new AppError('Invalid product ID', 400);

  const result = await paginateQuery(
    Review,
    { productId: req.params.productId },
    req.query,
    { populate: { path: 'userId', select: 'name' } }
  );
  res.json({ success: true, ...result });
});

const createReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const productId = req.params.productId;

  const hasDeliveredOrder = await Order.findOne({
    userId: req.user._id,
    status: 'delivered',
    'items.productId': productId,
  });

  if (!hasDeliveredOrder) {
    throw new AppError('You can only review products from delivered orders', 403);
  }

  const review = await Review.create({
    userId: req.user._id,
    productId,
    rating,
    comment,
  });

  await review.populate('userId', 'name');
  res.status(201).json({ success: true, data: review });
});

export default { listReviews, createReview };
