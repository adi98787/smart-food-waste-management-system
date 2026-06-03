const express = require('express');
const multer = require('multer');
const FoodDonation = require('../models/FoodDonation');
const { protect, role } = require('../middleware/auth');
const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/uploads'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '-'))
});
const upload = multer({ storage });

router.post('/', protect, role('donor', 'admin'), upload.single('image'), async (req, res) => {
  try {
    const food = await FoodDonation.create({
      ...req.body,
      donorId: req.user._id,
      image: req.file ? `/uploads/${req.file.filename}` : ''
    });
    res.status(201).json(food);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { location } = req.query;
    const filter = { status: 'approved', expiryTime: { $gt: new Date() } };
    if (location) filter.location = new RegExp(location, 'i');
    const foods = await FoodDonation.find(filter).populate('donorId', 'name phone location').sort({ createdAt: -1 });
    res.json(foods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my', protect, role('donor', 'admin'), async (req, res) => {
  const foods = await FoodDonation.find({ donorId: req.user._id }).sort({ createdAt: -1 });
  res.json(foods);
});

router.patch('/:id/status', protect, role('admin'), async (req, res) => {
  const food = await FoodDonation.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  res.json(food);
});

module.exports = router;
