import{ User } from "../models/index.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

const getAddresses = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user.addresses });
});

const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = req.body;

  if (address.isDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }

  user.addresses.push(address);
  await user.save();

  res.status(201).json({ success: true, data: user.addresses });
});

const updateAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) throw new AppError('Address not found', 404);

  Object.assign(address, req.body);

  if (req.body.isDefault) {
    user.addresses.forEach((a) => {
      if (a._id.toString() !== req.params.addressId) a.isDefault = false;
    });
  }

  await user.save();
  res.json({ success: true, data: user.addresses });
});

const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) throw new AppError('Address not found', 404);

  address.deleteOne();
  await user.save();
  res.json({ success: true, data: user.addresses });
});

export default { getAddresses, addAddress, updateAddress, deleteAddress };
