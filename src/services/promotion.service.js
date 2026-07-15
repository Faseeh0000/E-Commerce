
import { Promotion } from '../models/index.js';
const isPromotionApplicable = (product, promo) => {
  if (promo.appliesTo === 'all') return true;
  if (promo.appliesTo === 'category') {
    return promo.categoryIds.some((id) => id.toString() === product.categoryId.toString());
  }
  if (promo.appliesTo === 'product') {
    return promo.productIds.some((id) => id.toString() === product._id.toString());
  }
  return false;
};

const resolveBestDiscount = (product, promos) => {
  let bestPercent = 0;
  for (const promo of promos) {
    if (isPromotionApplicable(product, promo) && promo.discountPercent > bestPercent) {
      bestPercent = promo.discountPercent;
    }
  }
  return bestPercent;
};

const getActivePromotions = async () => {
  const now = new Date();
  return Promotion.find({
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  });
};

const getEffectivePrice = (product, activePromos) => {
  const discountPercent = resolveBestDiscount(product, activePromos);

  if (discountPercent === 0) {
    return {
      basePrice: product.actualPrice,
      discountPercent: 0,
      discountApplied: 0,
      finalPrice: product.actualPrice,
    };
  }

  const discountApplied =
    (product.actualPrice * discountPercent) / 100;

  return {
    basePrice: product.actualPrice,
    discountPercent,
    discountApplied,
    finalPrice: product.actualPrice - discountApplied,
  };
};

const syncPromotionActiveState = async (promotion) => {
  const now = new Date();
  const shouldBeActive = promotion.startDate <= now && promotion.endDate >= now;
  if (promotion.isActive !== shouldBeActive) {
    promotion.isActive = shouldBeActive;
    await promotion.save();
  }
  return promotion;
};

export {
  isPromotionApplicable,
  resolveBestDiscount,
  getActivePromotions,
  getEffectivePrice,
  syncPromotionActiveState,
};
