const express = require('express');
const User = require('../models/User');
const FoodDonation = require('../models/FoodDonation');
const FoodRequest = require('../models/FoodRequest');
const { protect, role } = require('../middleware/auth');
const router = express.Router();

router.get('/dashboard', protect, role('admin'), async (req, res) => {
  const [users, donations, completed, pending] = await Promise.all([
    User.countDocuments(),
    FoodDonation.countDocuments(),
    FoodDonation.countDocuments({ status: 'picked' }),
    FoodDonation.countDocuments({ status: 'pending' })
  ]);
  res.json({ users, donations, completedPickups: completed, pendingApprovals: pending });
});

router.get('/users', protect, role('admin'), async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json(users);
});

router.get('/donations', protect, role('admin'), async (req, res) => {
  const donations = await FoodDonation.find().populate('donorId', 'name email role').sort({ createdAt: -1 });
  res.json(donations);
});

router.get('/requests', protect, role('admin'), async (req, res) => {
  const requests = await FoodRequest.find().populate('foodId').populate('ngoId', 'name email').sort({ createdAt: -1 });
  res.json(requests);
});

module.exports = router;
