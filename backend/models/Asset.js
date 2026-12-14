const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, required: true, trim: true },
  status: {
    type: String,
    enum: ['Available', 'Assigned', 'Maintenance'],
    default: 'Available'
  }
}, { timestamps: true });

module.exports = mongoose.model('Asset', assetSchema);