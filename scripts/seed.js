require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Product = require('../models/Product');

const products = [
  {
    name: 'Classic White T-Shirt',
    description: 'Our signature classic t-shirt made from 100% organic cotton. Soft, breathable, and perfect for any casual occasion. Features a relaxed fit and reinforced stitching for lasting durability.',
    price: 29.99,
    category: 't-shirts',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['White', 'Black', 'Gray'],
    imageGradient: 'linear-gradient(135deg, #e0e0e0 0%, #f5f5f5 50%, #bdbdbd 100%)',
    stock: 150
  },
  {
    name: 'Slim Fit Jeans',
    description: 'Modern slim fit jeans crafted from premium stretch denim. These jeans move with you throughout the day while keeping a sharp, tailored silhouette. Five-pocket design with YKK zipper.',
    price: 79.99,
    category: 'jeans',
    sizes: ['28', '30', '32', '34', '36', '38'],
    colors: ['Blue', 'Black', 'Light Blue'],
    imageGradient: 'linear-gradient(135deg, #1565c0 0%, #42a5f5 50%, #0d47a1 100%)',
    stock: 80
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecom_website');
    console.log('Connected to MongoDB');

    await Product.deleteMany({});
    const inserted = await Product.insertMany(products);
    console.log(`Seeded ${inserted.length} products:`);
    inserted.forEach(p => console.log(`  - ${p.name} (${p._id})`));

    await mongoose.disconnect();
    console.log('Done. Run "npm run dev" to start the server.');
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seed();
