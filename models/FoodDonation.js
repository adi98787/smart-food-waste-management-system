const mongoose = require('mongoose');

const foodDonationSchema = new mongoose.Schema({
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  foodName: { type: String, required: true },
  foodType: { type: String, required: true },
  quantity: { type: String, required: true },
  description: String,
  expiryTime: { type: Date, required: true },
  image: String,
  location: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'requested', 'picked', 'rejected'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('FoodDonation', foodDonationSchema);
