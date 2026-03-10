import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { Category } from '../models/models.js';
import Branch from '../models/Branch.js';

const products = [
  {
    "productName": "Chocolate Truffle Cake",
    "description": "Rich layered chocolate cake with silky truffle ganache and dark chocolate frosting",
    "price": 799,
    "offerPrice": 649,
    "category": "Birthday Cakes",
    "type": "Veg",
    "images": [
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80",
      "https://images.pexels.com/photos/45202/brownie-dessert-cake-chocolate-45202.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    "status": "Available"
  },
  {
    "productName": "Red Velvet Cake",
    "description": "Classic moist red velvet layers with creamy cheese frosting and subtle cocoa flavor",
    "price": 849,
    "offerPrice": 699,
    "category": "Birthday Cakes",
    "type": "Veg",
    "images": [
      "https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?auto=format&fit=crop&q=80",
      "https://images.pexels.com/photos/410999/pexels-photo-410999.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    "status": "Available"
  },
  {
    "productName": "Black Forest Cake",
    "description": "Chocolate sponge with whipped cream, cherries and chocolate shavings – timeless classic",
    "price": 699,
    "offerPrice": 579,
    "category": "Birthday Cakes",
    "type": "Veg",
    "images": [
      "https://images.unsplash.com/photo-1586985289906-8d2a31e3a8d4?auto=format&fit=crop&q=80",
      "https://images.pexels.com/photos/1095550/pexels-photo-1095550.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    "status": "Available"
  },
  {
    "productName": "Vanilla Birthday Cake",
    "description": "Light and fluffy vanilla sponge with buttercream frosting and elegant decorations",
    "price": 649,
    "offerPrice": 549,
    "category": "Birthday Cakes",
    "type": "Veg",
    "images": [
      "https://images.unsplash.com/photo-1562440499-64c9a111f713?auto=format&fit=crop&q=80",
      "https://images.pexels.com/photos/139746/pexels-photo-139746.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    "status": "Available"
  },
  {
    "productName": "Pineapple Cake",
    "description": "Fresh pineapple chunks in moist vanilla cake with whipped cream frosting",
    "price": 599,
    "offerPrice": 499,
    "category": "Birthday Cakes",
    "type": "Veg",
    "images": [
      "https://images.unsplash.com/photo-1550617931-eb3a88e84519?auto=format&fit=crop&q=80",
      "https://images.pexels.com/photos/1126359/pexels-photo-1126359.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    "status": "Available"
  }
];

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ma-cake-platform');
    
    // Get first branch and category
    const branch = await Branch.findOne();
    const category = await Category.findOne({ name: 'Birthday Cakes' });
    
    if (!branch || !category) {
      console.log('Please run main seed first to create branches and categories');
      return;
    }

    // Clear existing products
    await Product.deleteMany({});
    
    // Create products
    for (const productData of products) {
      await Product.create({
        name: productData.productName,
        description: productData.description,
        price: productData.price,
        offerPrice: productData.offerPrice,
        category: category._id,
        branchId: branch._id,
        type: productData.type.toLowerCase(),
        images: productData.images,
        isAvailable: productData.status === 'Available',
        flavour: 'other'
      });
    }
    
    console.log('Products seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding products:', error);
    process.exit(1);
  }
};

seedProducts();