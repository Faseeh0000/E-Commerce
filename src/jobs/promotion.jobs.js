import getAgenda from "../config/agenda.js";
import { Promotion, User } from "../models/index.js";
import{ sendSaleStartedEmail } from "../services/email.service.js";

const schedulePromotionJobs = async (promotion) => {
  const agenda = getAgenda();
  const promoId = promotion._id.toString();

  if (promotion.startDate > new Date()) {
    await agenda.schedule(promotion.startDate, 'activatePromotion', { promotionId: promoId });
  } else if (promotion.endDate >= new Date()) {
    await Promotion.findByIdAndUpdate(promotion._id, { isActive: true });
  }

  if (promotion.endDate > new Date()) {
    await agenda.schedule(promotion.endDate, 'deactivatePromotion', { promotionId: promoId });
  }
};

const cancelPromotionJobs = async (promotionId) => {
  const agenda = getAgenda();
  await agenda.cancel({ name: 'activatePromotion', 'data.promotionId': promotionId.toString() });
  await agenda.cancel({ name: 'deactivatePromotion', 'data.promotionId': promotionId.toString() });
};

const definePromotionJobs = (agenda) => {
  agenda.define('activatePromotion', async (job) => {
    const { promotionId } = job.attrs.data;
    const promotion = await Promotion.findByIdAndUpdate(promotionId, { isActive: true }, { new: true });
    if (!promotion) return;

    const users = await User.find({ role: 'customer' }).select('name email');
    for (const user of users) {
      await sendSaleStartedEmail(user, promotion);
    }
  });

  agenda.define('deactivatePromotion', async (job) => {
    const { promotionId } = job.attrs.data;
    await Promotion.findByIdAndUpdate(promotionId, { isActive: false });
  });
};

export { schedulePromotionJobs, cancelPromotionJobs, definePromotionJobs };
