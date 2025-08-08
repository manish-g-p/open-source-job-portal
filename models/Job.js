const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  requirements: String,
  location: String,
  jobType: { type: String, enum: ['Full-time','Part-time','Contract','Internship','Temporary'], default: 'Full-time' },
  isRemote: { type: Boolean, default: false },
  deadline: Date,
  isFilled: { type: Boolean, default: false },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Job', jobSchema);
