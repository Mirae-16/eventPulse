const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');
const Category = require('../models/Category');
const Event = require('../models/Event');

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await User.deleteMany({});
    await Category.deleteMany({});
    await Event.deleteMany({});

    const admin = await User.create({ name: 'Admin User', email: 'admin@example.com', password: 'Password123!', role: 'admin' });
    const attendee = await User.create({ name: 'John Doe', email: 'john@example.com', password: 'Password123!', role: 'attendee' });

    const techCat = await Category.create({ name: 'Technology', description: 'Tech related events' });

    await Event.create({
      title: 'Node.js Summit 2026',
      description: 'Annual backend dev event.',
      category: techCat._id,
      city: 'Austin',
      date: new Date('2026-11-15'),
      capacity: 100,
      createdBy: admin._id,
    });

    console.log('Database seeded successfully.');
    process.exit();
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
};

seedDB();