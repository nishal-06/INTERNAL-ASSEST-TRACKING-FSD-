
const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    asset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
      required: true
    },

    status: {
      type: String,
      enum: ['Assigned', 'Returned'],
      default: 'Assigned',
      required: true
    },

    assignedAt: {
      type: Date,
      default: Date.now
    },

    returnedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);


assignmentSchema.index(
  { asset: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: 'Assigned'
    }
  }
);

module.exports = mongoose.model('Assignment', assignmentSchema);
