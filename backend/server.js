require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const authRoutes = require('./controllers/authRoutes');
const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/assets', require('./routes/assetRoutes'));
app.use('/api/auth', authRoutes);
app.get('/', (req, res) => {
  res.json({ message: 'Asset Tracker API is running' });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`Server running on port ${port}`));
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });