const express = require('express');
const Application = require('../models/Application');
const Job = require('../models/Job');
const router = express.Router();

function ensureSeeker(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'seeker') return res.redirect('/login');
  next();
}
function ensureEmployer(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'employer') return res.redirect('/login');
  next();
}

router.post('/apply/:jobId', ensureSeeker, async (req, res) => {
  try {
    const { coverLetter } = req.body;
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.redirect('/jobs');
    const existing = await Application.findOne({ job: job._id, applicant: req.session.user._id });
    if (existing) return res.render('job-details', { job, error: 'You have already applied for this job' });
    const app = new Application({
      job: job._id,
      applicant: req.session.user._id,
      coverLetter
    });
    await app.save();
    res.redirect('/applications/seeker');
  } catch (err) {
    console.error(err);
    res.redirect('/jobs');
  }
});

router.get('/seeker', ensureSeeker, async (req, res) => {
  const apps = await Application.find({ applicant: req.session.user._id }).populate('job');
  res.render('applications-seeker', { apps });
});

router.get('/employer', ensureEmployer, async (req, res) => {
  const jobs = await Job.find({ postedBy: req.session.user._id });
  const jobIds = jobs.map(j => j._id);
  const apps = await Application.find({ job: { $in: jobIds } }).populate('job').populate('applicant');
  res.render('applications-employer', { apps });
});

router.post('/status/:id', ensureEmployer, async (req, res) => {
  const app = await Application.findById(req.params.id).populate('job');
  if (!app) return res.redirect('/applications/employer');
  if (app.job.postedBy.toString() !== req.session.user._id) return res.redirect('/applications/employer');
  const { status } = req.body;
  if (['Applied','Shortlisted','Rejected','Accepted'].includes(status)) {
    app.status = status;
    await app.save();
  }
  res.redirect('/applications/employer');
});

module.exports = router;
