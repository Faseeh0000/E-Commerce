import { Order, Product, User, Category } from "../models/index.js";

const PAID_STATUSES = ['paid', 'shipped', 'delivered'];

const getRevenueReport = async (period = 'monthly') => {
  const groupId =
    period === 'weekly'
      ? {
          year: { $isoWeekYear: '$createdAt' },
          week: { $isoWeek: '$createdAt' },
        }
      : {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        };

  return Order.aggregate([
    { $match: { status: { $in: PAID_STATUSES } } },
    {
      $group: {
        _id: groupId,
        revenue: { $sum: '$totalAmount' },
        orderCount: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, ...(period === 'weekly' ? { '_id.week': 1 } : { '_id.month': 1 }) } },
  ]);
};

const getTopSellingProducts = async (limit = 10) =>
  Order.aggregate([
    { $match: { status: { $in: PAID_STATUSES } } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.productId',
        totalRevenue: {
          $sum: { $multiply: ['$items.quantity', { $subtract: ['$items.priceAtPurchase', '$items.discountApplied'] }] },
        },
        totalQuantity: { $sum: '$items.quantity' },
      },
    },
    { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
    { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
    { $sort: { totalRevenue: -1 } },
    { $limit: limit },
  ]);

const getOrdersByStatus = async () =>
  Order.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

const getTopSellingCategories = async (limit = 10) =>
  Order.aggregate([
    { $match: { status: { $in: PAID_STATUSES } } },
    { $unwind: '$items' },
    {
      $lookup: {
        from: 'products',
        localField: 'items.productId',
        foreignField: '_id',
        as: 'product',
      },
    },
    { $unwind: '$product' },
    {
      $lookup: {
        from: 'categories',
        localField: 'product.categoryId',
        foreignField: '_id',
        as: 'category',
      },
    },
    { $unwind: '$category' },
    {
      $group: {
        _id: '$category._id',
        categoryName: { $first: '$category.name' },
        totalRevenue: {
          $sum: { $multiply: ['$items.quantity', { $subtract: ['$items.priceAtPurchase', '$items.discountApplied'] }] },
        },
        totalQuantity: { $sum: '$items.quantity' },
      },
    },
    { $sort: { totalRevenue: -1 } },
    { $limit: limit },
  ]);

const getUserActivity = async () => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [totalUsers, activeUsers] = await Promise.all([
    User.countDocuments(),
    Order.distinct('userId', { createdAt: { $gte: thirtyDaysAgo } }).then((ids) => ids.length),
  ]);

  return { totalUsers, activeUsers };
};

const getDashboardSummary = async () => {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [ordersByStatus, revenueMTD, lowStockProducts, userActivity, topProducts] =
    await Promise.all([
      getOrdersByStatus(),
      Order.aggregate([
        {
          $match: {
            status: { $in: PAID_STATUSES },
            createdAt: { $gte: startOfMonth },
          },
        },
        { $group: { _id: null, revenue: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      ]),
      Product.find({ stock: { $lte: 10 }, isActive: true })
        .select('name stock actualPrice')
        .limit(10),
      getUserActivity(),
      getTopSellingProducts(5),
    ]);

  return {
    ordersByStatus,
    revenueMTD: revenueMTD[0]?.revenue || 0,
    ordersMTD: revenueMTD[0]?.count || 0,
    lowStockProducts,
    userActivity,
    topProducts,
  };
};

export default {
  getRevenueReport,
  getTopSellingProducts,
  getOrdersByStatus,
  getTopSellingCategories,
  getUserActivity,
  getDashboardSummary,
};
