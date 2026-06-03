const express = require('express');
const FoodRequest = require('../models/FoodRequest');
const FoodDonation = require('../models/FoodDonation');
const { protect, role } = require('../middleware/auth');
const router = express.Router();

router.post('/:foodId', protect, role('ngo', 'admin'), async (req, res) => {
  try {
    const request = await FoodRequest.create({ foodId: req.params.foodId, ngoId: req.user._id, pickupTime: req.body.pickupTime });
    await FoodDonation.findByIdAndUpdate(req.params.foodId, { status: 'requested' });
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my', protect, async (req, res) => {
  const requests = await FoodRequest.find({ ngoId: req.user._id }).populate('foodId').sort({ createdAt: -1 });
  res.json(requests);
});

router.patch('/:id', protect, async (req, res) => {
  const request = await FoodRequest.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (req.body.requestStatus === 'completed') await FoodDonation.findByIdAndUpdate(request.foodId, { status: 'picked' });
  res.json(request);
});

module.exports = router;
