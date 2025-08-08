const mongoose = require('mongoose');

const workHistorySchema = new mongoose.Schema({
  company: String,
  title: String,
  from: String,
  to: String,
  description: String
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['seeker', 'employer'], required: true },
  contact: String,
  skills: [String],
  workHistory: [workHistorySchema],
  company: String,
  bio: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
