
const express = require('express');
const router = express.Router();

const {
  createRequest,
  getAllRequests,
  approveRequest,
  rejectRequest
} = require('../controllers/requestController');

const {
  protect,
  adminOnly
} = require('../middleware/authMiddleware');

// USER: Create request
router.post('/', protect, createRequest);

// ADMIN: View all requests
router.get('/', protect, adminOnly, getAllRequests);

// ADMIN: Approve request
router.put('/:id/approve', protect, adminOnly, approveRequest);

// ADMIN: Reject request
router.put('/:id/reject', protect, adminOnly, rejectRequest);

module.exports = router;
