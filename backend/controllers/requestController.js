
const mongoose = require('mongoose');

const Request = require('../models/Request');
const Asset = require('../models/Asset');
const Assignment = require('../models/Assignment');

// USER: CREATE ASSET REQUEST
const createRequest = async (req, res) => {
  try {
    const { assetId } = req.body;

    if (!assetId || !mongoose.Types.ObjectId.isValid(assetId)) {
      return res.status(400).json({
        message: 'Please provide a valid asset ID'
      });
    }

    const asset = await Asset.findById(assetId);

    if (!asset) {
      return res.status(404).json({
        message: 'Asset not found'
      });
    }

    if (asset.status !== 'Available') {
      return res.status(400).json({
        message: 'Asset is not available'
      });
    }

    const existingRequest = await Request.findOne({
      user: req.user._id,
      asset: assetId,
      status: 'Pending'
    });

    if (existingRequest) {
      return res.status(400).json({
        message: 'You already have a pending request for this asset'
      });
    }

    const request = await Request.create({
      user: req.user._id,
      asset: assetId,
      status: 'Pending'
    });

    return res.status(201).json({
      message: 'Request created successfully',
      request
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};


// ADMIN: VIEW ALL REQUESTS
const getAllRequests = async (req, res) => {
  try {
    const requests = await Request.find()
      .populate('user', 'name email role')
      .populate('asset', 'name type status')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: requests.length,
      requests
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};


// ADMIN: APPROVE REQUEST AND ASSIGN ASSET
const approveRequest = async (req, res) => {
  let assetLocked = false;
  let assetId = null;
  let assignment = null;

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid request ID'
      });
    }

    const request = await Request.findById(id);

    if (!request) {
      return res.status(404).json({
        message: 'Request not found'
      });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({
        message: 'Only pending requests can be approved'
      });
    }

    assetId = request.asset;

    // Lock an available asset.
    const asset = await Asset.findOneAndUpdate(
      {
        _id: assetId,
        status: 'Available'
      },
      {
        $set: { status: 'Assigned' }
      },
      { new: true }
    );

    if (!asset) {
      return res.status(400).json({
        message: 'Asset is not available and cannot be assigned'
      });
    }

    assetLocked = true;

    // Create assignment.
    assignment = await Assignment.create({
      user: request.user,
      asset: assetId,
      status: 'Assigned'
    });

    // Approve only if request is still pending.
    const updatedRequest = await Request.findOneAndUpdate(
      {
        _id: id,
        status: 'Pending'
      },
      {
        $set: { status: 'Approved' }
      },
      { new: true }
    );

    if (!updatedRequest) {
      throw new Error('Request could not be approved');
    }

    return res.status(200).json({
      message: 'Request approved and asset assigned successfully',
      request: updatedRequest,
      assignment
    });

  } catch (error) {

    // Remove assignment if approval failed.
    if (assignment) {
      await Assignment.findByIdAndDelete(assignment._id);
    }

    // Restore asset only if no active assignment exists.
    if (assetLocked && assetId) {
      const activeAssignment = await Assignment.findOne({
        asset: assetId,
        status: 'Assigned'
      });

      if (!activeAssignment) {
        await Asset.findOneAndUpdate(
          {
            _id: assetId,
            status: 'Assigned'
          },
          {
            $set: { status: 'Available' }
          }
        );
      }
    }

    return res.status(500).json({
      message: error.message
    });
  }
};


// ADMIN: REJECT REQUEST
const rejectRequest = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid request ID'
      });
    }

    const request = await Request.findOneAndUpdate(
      {
        _id: id,
        status: 'Pending'
      },
      {
        $set: { status: 'Rejected' }
      },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({
        message: 'Pending request not found'
      });
    }

    return res.status(200).json({
      message: 'Request rejected successfully',
      request
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};


module.exports = {
  createRequest,
  getAllRequests,
  approveRequest,
  rejectRequest
};
