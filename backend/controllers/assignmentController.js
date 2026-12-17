
const mongoose = require('mongoose');
const Assignment = require('../models/Assignment');
const Asset = require('../models/Asset');
const User = require('../models/User');

// ADMIN: CREATE ASSIGNMENT
const createAssignment = async (req, res) => {
  try {
    const { userId, assetId } = req.body;

    if (!userId || !assetId ||
        !mongoose.Types.ObjectId.isValid(userId) ||
        !mongoose.Types.ObjectId.isValid(assetId)) {
      return res.status(400).json({
        message: 'Please provide valid user and asset IDs'
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const asset = await Asset.findOneAndUpdate(
      { _id: assetId, status: 'Available' },
      { $set: { status: 'Assigned' } },
      { new: true }
    );

    if (!asset) {
      return res.status(400).json({
        message: 'Asset not found or is not available'
      });
    }

    try {
      const assignment = await Assignment.create({
        user: userId,
        asset: assetId
      });

      return res.status(201).json({
        message: 'Asset assigned successfully',
        assignment
      });

    } catch (error) {
      await Asset.findByIdAndUpdate(assetId, {
        $set: { status: 'Available' }
      });
      throw error;
    }

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// ADMIN: VIEW ALL ASSIGNMENTS
const getAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .populate('user', 'name email')
      .populate('asset', 'name type status')
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: assignments.length,
      assignments
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// USER: VIEW OWN ASSIGNED ASSETS
const getMyAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find({
      user: req.user._id,
      status: 'Assigned'
    })
      .populate('asset', 'name type status')
      .sort({ assignedAt: -1 });

    res.status(200).json({
      count: assignments.length,
      assignments
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// COMMON: RETURN AN ASSIGNMENT
const returnAssignment = async (req, res, isAdmin = false) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid assignment ID'
      });
    }

    const filter = {
      _id: id,
      status: 'Assigned'
    };

    // Regular users can only return their own assignments.
    if (!isAdmin) {
      filter.user = req.user._id;
    }

    const assignment = await Assignment.findOne(filter);

    if (!assignment) {
      return res.status(404).json({
        message: 'Active assignment not found'
      });
    }

    // Mark assignment as returned.
    const updatedAssignment = await Assignment.findOneAndUpdate(
      filter,
      {
        $set: {
          status: 'Returned',
          returnedAt: new Date()
        }
      },
      { new: true }
    );

    if (!updatedAssignment) {
      return res.status(400).json({
        message: 'Assignment has already been returned'
      });
    }

    // Make the asset available again.
    const asset = await Asset.findOneAndUpdate(
      { _id: assignment.asset, status: 'Assigned' },
      { $set: { status: 'Available' } },
      { new: true }
    );

    if (!asset) {
      // Restore assignment if asset status could not be updated.
      await Assignment.findByIdAndUpdate(assignment._id, {
        $set: {
          status: 'Assigned',
          returnedAt: null
        }
      });

      return res.status(400).json({
        message: 'Could not return asset. Please check its current status.'
      });
    }

    return res.status(200).json({
      message: 'Asset returned successfully',
      assignment: updatedAssignment,
      asset
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// USER: RETURN OWN ASSET
const returnMyAssignment = (req, res) => {
  return returnAssignment(req, res, false);
};


// ADMIN: UNASSIGN ASSET
const unassignAsset = (req, res) => {
  return returnAssignment(req, res, true);
};


module.exports = {
  createAssignment,
  getAssignments,
  getMyAssignments,
  returnMyAssignment,
  unassignAsset
};
