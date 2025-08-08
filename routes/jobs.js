const express = require('express');
const Job = require('../models/Job');
const router = express.Router();

function ensureAuth(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}
function ensureEmployer(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'employer') return res.redirect('/login');
  next();
}
function ensureSeeker(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'seeker') return res.redirect('/login');
  next();
}

router.get('/', async (req, res) => {
  const { q, location, jobType } = req.query;
  const filter = { isFilled: false };
  if (q) filter.$or = [
    { title: new RegExp(q, 'i') },
    { description: new RegExp(q, 'i') },
    { requirements: new RegExp(q, 'i') }
  ];
  if (location) filter.location = new RegExp(location, 'i');
  if (jobType) filter.jobType = jobType;
  const jobs = await Job.find(filter).populate('postedBy').sort({ createdAt: -1 });
  res.render('jobs', { jobs, q: q || '', location: location || '', jobType: jobType || '' });
});

router.get('/view/:id', async (req, res) => {
  const job = await Job.findById(req.params.id).populate('postedBy');
  if (!job) return res.redirect('/jobs');
  res.render('job-details', { job });
});

router.get('/seeker-dashboard', ensureSeeker, async (req, res) => {
  const jobs = await Job.find({ isFilled: false }).populate('postedBy');
  res.render('dashboard-seeker', { jobs });
});

router.get('/employer-dashboard', ensureEmployer, async (req, res) => {
  const jobs = await Job.find({ postedBy: req.session.user._id }).sort({ createdAt: -1 });
  res.render('dashboard-employer', { jobs });
});

router.get('/post', ensureEmployer, (req, res) => res.render('post-job'));

router.post('/add', ensureEmployer, async (req, res) => {
  const { title, description, requirements, location, jobType, isRemote, deadline } = req.body;
  const job = new Job({
    title,
    description,
    requirements,
    location,
    jobType,
    isRemote: isRemote === 'on',
    deadline: deadline ? new Date(deadline) : undefined,
    postedBy: req.session.user._id
  });
  await job.save();
  res.redirect('/jobs/employer-dashboard');
});

router.get('/edit/:id', ensureEmployer, async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.redirect('/jobs/employer-dashboard');
  if (job.postedBy.toString() !== req.session.user._id) return res.redirect('/jobs/employer-dashboard');
  res.render('edit-job', { job });
});

router.post('/edit/:id', ensureEmployer, async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.redirect('/jobs/employer-dashboard');
  if (job.postedBy.toString() !== req.session.user._id) return res.redirect('/jobs/employer-dashboard');
  const { title, description, requirements, location, jobType, isRemote, deadline } = req.body;
  job.title = title;
  job.description = description;
  job.requirements = requirements;
  job.location = location;
  job.jobType = jobType;
  job.isRemote = isRemote === 'on';
  job.deadline = deadline ? new Date(deadline) : undefined;
  await job.save();
  res.redirect('/jobs/employer-dashboard');
});

router.post('/delete/:id', ensureEmployer, async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.redirect('/jobs/employer-dashboard');
  if (job.postedBy.toString() !== req.session.user._id) return res.redirect('/jobs/employer-dashboard');
  await job.remove();
  res.redirect('/jobs/employer-dashboard');
});

router.post('/mark-filled/:id', ensureEmployer, async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.redirect('/jobs/employer-dashboard');
  if (job.postedBy.toString() !== req.session.user._id) return res.redirect('/jobs/employer-dashboard');
  job.isFilled = !job.isFilled;
  await job.save();
  res.redirect('/jobs/employer-dashboard');
});

module.exports = router;
