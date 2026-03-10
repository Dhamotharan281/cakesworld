import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Branch from '../models/Branch.js';
import { Category } from '../models/models.js';

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ma-cake-platform');
    console.log('🔗 Connected to MongoDB');

    // Clean up
    await Promise.all([
      User.deleteMany({}),
      Branch.deleteMany({}),
      Category.deleteMany({}),
    ]);

    // Categories
    const categories = await Category.insertMany([
      { name: 'Birthday Cakes', icon: '🎂', sortOrder: 1, productCount: 0, description: 'Make their day special' },
      { name: 'Wedding Cakes', icon: '💍', sortOrder: 2, productCount: 0, description: 'For the most special day' },
      { name: 'Designer Cakes', icon: '✨', sortOrder: 3, productCount: 0, description: 'Custom artistic creations' },
      { name: 'Cupcakes', icon: '🧁', sortOrder: 4, productCount: 0, description: 'Bite-sized perfection' },
      { name: 'Photo Cakes', icon: '📷', sortOrder: 5, productCount: 0, description: 'Your memories in cake' },
      { name: 'Cheesecakes', icon: '🍰', sortOrder: 6, productCount: 0, description: 'Rich and creamy' },
    ]);
    console.log(`✅ ${categories.length} categories created`);

    // Super Admin
    const superAdmin = await User.create({
      name: 'Super Admin',
      email: 'admin@macake.com',
      password: 'admin123',
      role: 'super_admin',
      isEmailVerified: true,
    });
    console.log('✅ Super Admin created:', superAdmin.email);

    console.log('\n🎂 Seed completed!\n');
    console.log('Login credentials:');
    console.log('  Super Admin: admin@macake.com / admin123\n');
    console.log('Note: Super Admin can create branches. Branch Admins can create products, inventory, and employees.\n');

  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seed();
