const express = require('express');
const User = require('../models/User');
const router = express.Router();

function ensureAuth(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

router.get('/', ensureAuth, async (req, res) => {
  const user = await User.findById(req.session.user._id);
  res.render('profile', { user });
});

router.post('/edit', ensureAuth, async (req, res) => {
  const { name, contact, skills, bio, company } = req.body;
  const user = await User.findById(req.session.user._id);
  user.name = name || user.name;
  user.contact = contact || user.contact;
  user.skills = skills ? skills.split(',').map(s => s.trim()).filter(Boolean) : [];
  user.bio = bio || user.bio;
  if (user.role === 'employer') user.company = company || user.company;
  await user.save();
  req.session.user.name = user.name;
  res.redirect('/profile');
});

module.exports = router;
