// [kiran] Database seeding script populating initial admin and spice catalog
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import Admin from '../models/Admin.js';
import Product from '../models/Product.js';

// Load environment variables from the parent backend folder
dotenv.config();

const adminEmail = 'kiran12kurhade@gmail.com';
const adminPlainPassword = 'rkadmin123'; // Default secure initial password

const initialProducts = [
  {
    name: 'शेफ स्पेशल मसाला (Chef Special Masala)',
    description: 'RK शेफ स्पेशल मसाला - हॉटेल सारखी चव आता तुमच्या स्वयंपाकघरात. कोल्हापूरची खरी चव आणि सुगंध.',
    category: 'Masala',
    image: '/images/chef_special.jpeg',
    basePrice: 100,
    weightOptions: [
      { label: '250g', price: 100 },
      { label: '500g', price: 180 },
      { label: '1kg', price: 350 }
    ],
    inStock: true
  },
  {
    name: 'कोल्हापुरी मिरची मिक्स मसाला पावडर (Kolhapuri Mirchi Mix Masala Powder)',
    description: 'अस्सल कोल्हापुरी तिखटपणा आणि सुगंध देणारा पारंपारिक पद्धतीने बनवलेला घरगुती मिक्स मसाला.',
    category: 'Mirchi Powder',
    image: '/images/kolhapuri_mix.jpeg',
    basePrice: 120,
    weightOptions: [
      { label: '250g', price: 120 },
      { label: '500g', price: 220 },
      { label: '1kg', price: 420 }
    ],
    inStock: true
  },
  {
    name: 'हॉटेल स्पेशल मिरची पावडर (Hotel Special Mirchi Powder)',
    description: 'हॉटेल आणि ढाबा स्टाईल भाज्यांसाठी खास दाट लाल रंग आणि तरी देणारी स्पेशल मिरची पावडर.',
    category: 'Mirchi Powder',
    image: '/images/hotel_special.jpeg',
    basePrice: 130,
    weightOptions: [
      { label: '250g', price: 130 },
      { label: '500g', price: 240 },
      { label: '1kg', price: 450 }
    ],
    inStock: true
  },
  {
    name: 'Hot मिरची पावडर (Hot Mirchi Powder)',
    description: 'तीव्र तिखटपणा शोधणाऱ्यांसाठी खास शुद्ध तिखट मिरची पावडर. स्वयंपाकात घाला थोडी आणि मिळवा भरपूर तिखटपणा.',
    category: 'Mirchi Powder',
    image: '/images/hot_mirchi.jpeg',
    basePrice: 90,
    weightOptions: [
      { label: '250g', price: 90 },
      { label: '500g', price: 170 },
      { label: '1kg', price: 320 }
    ],
    inStock: true
  },
  {
    name: 'स्पेशल मटण मसाला (Special Mutton Masala)',
    description: 'मटण, चिकन आणि चिकन रश्श्याला अप्रतिम चव आणि कोल्हापुरी झटका देणारा खास मटण मसाला.',
    category: 'Masala',
    image: '/images/mutton_masala.jpeg',
    basePrice: 140,
    weightOptions: [
      { label: '250g', price: 140 },
      { label: '500g', price: 260 },
      { label: '1kg', price: 500 }
    ],
    inStock: true
  },
  {
    name: 'बिर्याणी मसाला (Biryani Masala)',
    description: 'घरीच बनवा रेस्टॉरंट सारखी स्वादिष्ट, सुगंधी आणि मसालेदार व्हेज किंवा नॉन-व्हेज बिर्याणी.',
    category: 'Masala',
    image: '/images/biryani_masala.jpeg',
    basePrice: 150,
    weightOptions: [
      { label: '250g', price: 150 },
      { label: '500g', price: 280 },
      { label: '1kg', price: 550 }
    ],
    inStock: true
  },
  {
    name: '3 in 1 – 65 मसाला (3 in 1 - 65 Masala)',
    description: 'चिकन ६५, पनीर ६५ आणि गोबी ६५ बनवण्यासाठी एकच परिपूर्ण ऑल-इन-वन मसाला.',
    category: 'Masala',
    image: '/images/three_in_one.jpeg',
    basePrice: 110,
    weightOptions: [
      { label: '250g', price: 110 },
      { label: '500g', price: 200 },
      { label: '1kg', price: 380 }
    ],
    inStock: true
  },
  {
    name: 'उडीद पापड स्पेशल (Udid Papad Special)',
    description: 'स्वच्छ आणि पारंपारिक पद्धतीने बनवलेले अत्यंत चवदार आणि कुरकुरीत स्पेशल उडीद पापड.',
    category: 'Papad',
    image: '/images/chef_special.jpeg', // Reuse first image
    basePrice: 80,
    weightOptions: [
      { label: '250g', price: 80 },
      { label: '500g', price: 150 },
      { label: '1kg', price: 280 }
    ],
    inStock: true
  }
];

const seedDatabase = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Database connected.');

    // 1. Seed Admin
    console.log('Clearing old admin entries...');
    await Admin.deleteMany({});
    
    console.log(`Hashing default password for ${adminEmail}...`);
    const passwordHash = await bcrypt.hash(adminPlainPassword, 10);
    
    const admin = new Admin({
      email: adminEmail,
      passwordHash
    });
    
    await admin.save();
    console.log(`Successfully seeded Admin. Login Email: ${adminEmail} | Password: ${adminPlainPassword}`);

    // 2. Seed Products
    console.log('Clearing old products catalog...');
    await Product.deleteMany({});
    
    console.log(`Seeding ${initialProducts.length} spice products...`);
    await Product.insertMany(initialProducts);
    console.log('Successfully seeded RK Masale spice catalog!');

    mongoose.disconnect();
    console.log('Disconnected database. Seeding process complete.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding process failed with error:', error);
    process.exit(1);
  }
};

seedDatabase();
