const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true },
  capacity: { type: Number, required: true, default: 2 },
  occupied: { type: Number, default: 0 },
  type: { type: String, enum: ['AC', 'Non-AC'], default: 'Non-AC' },
  rentPerMonth: { type: Number, required: true },
  status: { type: String, enum: ['Available', 'Full', 'Maintenance'], default: 'Available' }
}, { timestamps: true });

module.exports = mongoose.model('Room', roomSchema);