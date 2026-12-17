
const express = require('express');
const router = express.Router();

const {
  createAssignment,
  getAssignments,
  getMyAssignments,
  returnMyAssignment,
  unassignAsset
} = require('../controllers/assignmentController');

const {
  protect,
  adminOnly
} = require('../middleware/authMiddleware');

// USER: View own assigned assets
router.get('/my', protect, getMyAssignments);

// USER: Return own assigned asset
router.put('/:id/return', protect, returnMyAssignment);

// ADMIN: Create assignment
router.post('/', protect, adminOnly, createAssignment);

// ADMIN: View all assignments
router.get('/', protect, adminOnly, getAssignments);

// ADMIN: Unassign asset
router.put('/:id/unassign', protect, adminOnly, unassignAsset);

module.exports = router;
