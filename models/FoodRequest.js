const mongoose = require('mongoose');

const foodRequestSchema = new mongoose.Schema({
  foodId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodDonation', required: true },
  ngoId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pickupTime: Date,
  feedback: String,
  requestStatus: { type: String, enum: ['requested', 'accepted', 'completed', 'rejected'], default: 'requested' }
}, { timestamps: true });

module.exports = mongoose.model('FoodRequest', foodRequestSchema);
