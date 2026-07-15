import connectDB from "../config/db.js"
import dotenv from "dotenv";
dotenv.config();
import { User, Category, Product, Promotion } from "../models/index.js";
import { syncPromotionActiveState } from "../services/promotion.service.js";

const seed = async () => {
  await connectDB();

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@ecom.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });
    console.log(`Admin created: ${adminEmail}`);
  } else {
    console.log(`Admin already exists: ${adminEmail}`);
  }

  const categories = [
    { name: 'Electronics', description: 'Gadgets and devices' },
    { name: 'Fashion', description: 'Clothing and accessories' },
    { name: 'Home', description: 'Home and living' },
  ];

  for (const cat of categories) {
    await Category.findOneAndUpdate({ name: cat.name }, cat, { upsert: true, new: true });
  }

  const electronics = await Category.findOne({ name: 'Electronics' });
  const fashion = await Category.findOne({ name: 'Fashion' });

  const products = [
    {
      name: 'Wireless Headphones',
      description: 'Premium noise-cancelling headphones',
      actualPrice: 199.99,
      stock: 50,
      images: ['https://placehold.co/400x400?text=Headphones'],
      categoryId: electronics._id,
    },
    {
      name: 'Smart Watch',
      description: 'Fitness tracking smartwatch',
      actualPrice: 149.99,
      stock: 30,
      images: ['https://placehold.co/400x400?text=Watch'],
      categoryId: electronics._id,
    },
    {
      name: 'Classic T-Shirt',
      description: 'Comfortable cotton t-shirt',
      actualPrice: 29.99,
      stock: 100,
      images: ['https://placehold.co/400x400?text=T-Shirt'],
      categoryId: fashion._id,
    },
  ];

  for (const prod of products) {
    await Product.findOneAndUpdate({ name: prod.name }, prod, { upsert: true, new: true });
  }

  const now = new Date();
  const summerSale = {
    name: 'Summer Sale',
    discountPercent: 20,
    startDate: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
    endDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
    appliesTo: 'all',
    productIds: [],
    categoryIds: [],
  };

  let promotion = await Promotion.findOne({ name: 'Summer Sale' });
  if (!promotion) {
    promotion = await Promotion.create(summerSale);
  }
  await syncPromotionActiveState(promotion);

  console.log('Seed completed successfully');
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
