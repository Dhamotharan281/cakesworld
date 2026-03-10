import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Branch from '../models/Branch.js';

dotenv.config();

const migrateBranchCodes = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ma-cake-platform');
    console.log('🔗 Connected to MongoDB');

    const branches = await Branch.find({});
    console.log(`Found ${branches.length} branches`);

    let counter = 1;
    for (const branch of branches) {
      if (!branch.branchCode) {
        const code = `BR${String(counter).padStart(3, '0')}`;
        branch.branchCode = code;
        await branch.save();
        console.log(`✅ Updated ${branch.name} with code: ${code}`);
        counter++;
      } else {
        console.log(`⏭️  ${branch.name} already has code: ${branch.branchCode}`);
      }
    }

    console.log('\n✅ Migration completed!');
  } catch (err) {
    console.error('❌ Migration error:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

migrateBranchCodes();
