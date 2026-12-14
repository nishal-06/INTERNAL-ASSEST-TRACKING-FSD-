
const express = require('express');
const router = express.Router();

const {
  createAsset,
  getAllAssets,
  updateAsset,
  deleteAsset
} = require('../controllers/assetController');

const {
  protect,
  adminOnly
} = require('../middleware/authMiddleware');

// Admin only: create an asset
router.post('/', protect, adminOnly, createAsset);

// Logged-in users: view all assets
router.get('/', protect, getAllAssets);

// Admin only: update an asset
router.put('/:id', protect, adminOnly, updateAsset);

// Admin only: delete an asset
router.delete('/:id', protect, adminOnly, deleteAsset);

module.exports = router;
