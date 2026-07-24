const mongoose = require('mongoose');
const Product = require('../models/Product');
require('dotenv').config({ path: './config/config.env' });

const connectDB = require('../config/db');

const sampleProducts = [
  {
    name: 'Mobility Walker with Seat',
    price: 89.99,
    category: 'Wellness Tools',
    description: 'Lightweight aluminum walker with comfortable padded seat and handbrakes for safety.',
    image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    stock: 25,
    minStock: 5
  },
  {
    name: 'Orthopedic Pillow Set',
    price: 49.99,
    category: 'Comfort Accessories',
    description: 'Memory foam pillows designed for proper neck and spine support during sleep.',
    image: 'https://images.unsplash.com/photo-1584622181563-430f63602d4b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    stock: 40,
    minStock: 5
  },
  {
    name: 'Digital Blood Pressure Monitor',
    price: 34.99,
    category: 'Wellness Tools',
    description: 'Automatic blood pressure monitor with large display and irregular heartbeat detection.',
    image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    stock: 35,
    minStock: 5
  },
  {
    name: 'Bathroom Safety Grab Bars',
    price: 44.99,
    category: 'Home Safety',
    description: 'Stainless steel grab bars for shower and bathroom safety with non-slip coating.',
    image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    stock: 50,
    minStock: 5
  },
  {
    name: 'Senior Vitamin Supplement Bundle',
    price: 29.99,
    category: 'Wellness Tools',
    description: 'Complete vitamin and mineral complex formulated specifically for seniors.',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5f400f628?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    stock: 60,
    minStock: 5
  },
  {
    name: 'Arthritis Relief Hand Exerciser',
    price: 24.99,
    category: 'Wellness Tools',
    description: 'Grip strengthening device with adjustable resistance for arthritis relief.',
    image: 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    stock: 45,
    minStock: 5
  },
  {
    name: 'Electric Heating Pad',
    price: 39.99,
    category: 'Comfort Accessories',
    description: 'Auto-shutoff heating pad perfect for muscle relaxation and pain relief.',
    image: 'https://images.unsplash.com/photo-1576091160657-112405c3db1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    stock: 30,
    minStock: 5
  },
  {
    name: 'Reading Glasses with LED Light',
    price: 19.99,
    category: 'Daily Living',
    description: 'Anti-glare reading glasses with built-in LED light for optimal visibility.',
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    stock: 55,
    minStock: 5
  },
  {
    name: 'Non-Slip Compression Socks',
    price: 22.99,
    category: 'Comfort Accessories',
    description: 'Medical-grade compression socks with non-slip sole for safety and circulation.',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    stock: 70,
    minStock: 5
  },
  {
    name: 'Medication Reminder System',
    price: 54.99,
    category: 'Daily Living',
    description: 'Digital medication dispenser with alarm reminders and easy-to-read display.',
    image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    stock: 20,
    minStock: 5
  },
];

const seedProducts = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Clear existing products
    await Product.deleteMany({});
    console.log('Cleared existing products');

    // Insert sample products
    const insertedProducts = await Product.insertMany(sampleProducts);
    console.log(`Successfully seeded ${insertedProducts.length} products!`);

    // Display inserted products
    console.log('\nSample Products:');
    insertedProducts.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name} - $${product.price}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('Error seeding products:', error.message);
    process.exit(1);
  }
};

seedProducts();
