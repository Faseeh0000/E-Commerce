
import mongoose from 'mongoose';
const reviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', required: true },
    productId: { type: mongoose.Schema.Types.ObjectId,
       ref: 'Product', required: true },
    rating: { type: Number,  min: 1, max: 5 },
    comment: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

reviewSchema.index({ userId: 1, productId: 1 }, { unique: true });
reviewSchema.index({ productId: 1, createdAt: -1 });

const Review = mongoose.model('Review', reviewSchema);
export default Review;

