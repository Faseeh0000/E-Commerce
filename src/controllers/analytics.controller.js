import { User } from "../models/index.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { paginateQuery } from "../utils/paginate.js";
import analyticsService from "../services/analytics.service.js";

const listUsers = asyncHandler(async (req, res) => {
  const result = await paginateQuery(User, {}, req.query);
  res.json({ success: true, ...result });
});

const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, data: user });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, data: user });
});

const getRevenue = asyncHandler(async (req, res) => {
  const data = await analyticsService.getRevenueReport(req.query.period || 'monthly');
  res.json({ success: true, data });
});

const getTopProducts = asyncHandler(async (req, res) => {
  const data = await analyticsService.getTopSellingProducts(
    parseInt(req.query.limit, 10) || 10
  );
  res.json({ success: true, data });
});

const getOrdersByStatus = asyncHandler(async (req, res) => {
  const data = await analyticsService.getOrdersByStatus();
  res.json({ success: true, data });
});

const getTopCategories = asyncHandler(async (req, res) => {
  const data = await analyticsService.getTopSellingCategories(
    parseInt(req.query.limit, 10) || 10
  );
  res.json({ success: true, data });
});

const getDashboard = asyncHandler(async (req, res) => {
  const data = await analyticsService.getDashboardSummary();
  res.json({ success: true, data });
});

export default {
  listUsers,
  getUser,
  updateUserRole,
  getRevenue,
  getTopProducts,
  getOrdersByStatus,
  getTopCategories,
  getDashboard,
};
