
const Asset = require('../models/Asset');

// CREATE A NEW ASSET (ADMIN ONLY)
const createAsset = async (req, res) => {
  try {
    const { name, type } = req.body;

    if (!name || !type) {
      return res.status(400).json({
        message: 'Please provide asset name and type'
      });
    }

    const asset = await Asset.create({
      name: name.trim(),
      type: type.trim(),
      status: 'Available'
    });

    res.status(201).json({
      message: 'Asset created successfully',
      asset
    });

  } catch (error) {
    console.error('Create asset error:', error.message);

    res.status(500).json({
      message: 'Failed to create asset'
    });
  }
};


// GET ALL ASSETS
const getAllAssets = async (req, res) => {
  try {
    const assets = await Asset.find().sort({ createdAt: -1 });

    res.status(200).json({
      count: assets.length,
      assets
    });

  } catch (error) {
    console.error('Get assets error:', error.message);

    res.status(500).json({
      message: 'Failed to fetch assets'
    });
  }
};


// UPDATE AN ASSET (ADMIN ONLY)
const updateAsset = async (req, res) => {
  try {
    const { name, type, status } = req.body;

    const asset = await Asset.findByIdAndUpdate(
      req.params.id,
      { name, type, status },
      { new: true, runValidators: true }
    );

    if (!asset) {
      return res.status(404).json({
        message: 'Asset not found'
      });
    }

    res.status(200).json({
      message: 'Asset updated successfully',
      asset
    });

  } catch (error) {
    console.error('Update asset error:', error.message);

    res.status(500).json({
      message: 'Failed to update asset',
      error: error.message
    });
  }
};


// DELETE AN ASSET (ADMIN ONLY)
const deleteAsset = async (req, res) => {
  try {
    const asset = await Asset.findByIdAndDelete(req.params.id);

    if (!asset) {
      return res.status(404).json({
        message: 'Asset not found'
      });
    }

    res.status(200).json({
      message: 'Asset deleted successfully',
      asset
    });

  } catch (error) {
    console.error('Delete asset error:', error.message);

    res.status(500).json({
      message: 'Failed to delete asset',
      error: error.message
    });
  }
};


module.exports = {
  createAsset,
  getAllAssets,
  updateAsset,
  deleteAsset
};
