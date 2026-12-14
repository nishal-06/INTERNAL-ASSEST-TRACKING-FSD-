
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = 'admin@example.com';

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      console.log('Admin already exists!');
      return;
    }

    const hashedPassword = await bcrypt.hash('Admin123', 10);

    await User.create({
      name: 'Admin',
      email,
      password: hashedPassword,
      role: 'ADMIN'
    });

    console.log('Admin created successfully!');
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
