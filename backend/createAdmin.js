
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');

const resetAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = 'admin@example.com';
    const hashedPassword = await bcrypt.hash('Admin123', 10);

    const admin = await User.findOneAndUpdate(
      { email },
      {
        $set: {
          name: 'Admin',
          password: hashedPassword,
          role: 'ADMIN'
        }
      },
      {
  new: true,
  upsert: true,
  runValidators: true
}
    );

    if (!admin) {
      console.log('Admin account not found.');
    } else {
      console.log('Admin password reset successfully!');
    }

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await mongoose.disconnect();
  }
};

resetAdmin();
