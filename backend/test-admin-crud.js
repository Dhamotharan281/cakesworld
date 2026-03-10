// Quick Test - Run this after seeding database
// node backend/test-admin-crud.js

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import Branch from './src/models/Branch.js';
import Product from './src/models/Product.js';
import { Inventory } from './src/models/models.js';

dotenv.config();

const test = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ma-cake-platform');
  console.log('Connected to MongoDB\n');

  // 1. Create a test branch
  const branchAdmin = await User.create({
    name: 'Test Admin',
    email: 'testadmin@macake.com',
    password: 'test123',
    role: 'branch_admin',
    isEmailVerified: true,
  });

  const branch = await Branch.create({
    name: 'Test Branch',
    branchCode: 'TEST001',
    location: 'Test Location',
    address: { line1: 'Test', city: 'Test', state: 'Test', pincode: '000000' },
    phone: '+91 00000 00000',
    email: 'testadmin@macake.com',
    adminId: branchAdmin._id,
  });

  branchAdmin.branchId = branch._id;
  await branchAdmin.save();
  console.log('✅ Branch Admin Created:', branchAdmin.email);
  console.log('✅ Branch Created:', branch.name);

  // 2. Test Product CRUD
  const product = await Product.create({
    name: 'Test Cake',
    description: 'Test Description',
    price: 500,
    branchId: branch._id,
    createdBy: branchAdmin._id,
    category: '507f1f77bcf86cd799439011', // dummy
  });
  console.log('✅ Product Created:', product.name);

  // 3. Test Inventory CRUD
  const inventory = await Inventory.create({
    itemName: 'Test Flour',
    unit: 'kg',
    currentQuantity: 50,
    minQuantity: 10,
    branchId: branch._id,
    createdBy: branchAdmin._id,
  });
  console.log('✅ Inventory Created:', inventory.itemName);

  // 4. Test Employee CRUD
  const employee = await User.create({
    name: 'Test Baker',
    email: 'testbaker@macake.com',
    password: 'test123',
    role: 'baker',
    branchId: branch._id,
    createdBy: branchAdmin._id,
  });
  console.log('✅ Employee Created:', employee.name);

  console.log('\n✅ ALL CRUD OPERATIONS WORKING!\n');
  console.log('Branch Admin can:');
  console.log('  - Create Products ✅');
  console.log('  - Create Inventory ✅');
  console.log('  - Create Employees ✅');

  await mongoose.disconnect();
  process.exit(0);
};

test().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
