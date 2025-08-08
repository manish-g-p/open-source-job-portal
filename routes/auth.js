const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const router = express.Router();

router.get('/register', (req, res) => res.render('register'));

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, contact, skills, company, bio } = req.body;
    if (!name || !email || !password || !role) {
      return res.render('register', { error: 'Please fill required fields' });
    }
    const existing = await User.findOne({ email });
    if (existing) return res.render('register', { error: 'Email already in use' });
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      email,
      password: hashed,
      role,
      contact,
      skills: skills ? skills.split(',').map(s => s.trim()).filter(Boolean) : [],
      company: company || undefined,
      bio
    });
    await user.save();
    res.redirect('/login');
  } catch (err) {
    console.error(err);
    res.render('register', { error: 'Server error' });
  }
});

router.get('/login', (req, res) => res.render('login'));

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.render('login', { error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.render('login', { error: 'Invalid credentials' });
    req.session.user = { _id: user._id.toString(), name: user.name, role: user.role, email: user.email };
    if (user.role === 'employer') return res.redirect('/jobs/employer-dashboard');
    return res.redirect('/jobs/seeker-dashboard');
  } catch (err) {
    console.error(err);
    res.render('login', { error: 'Server error' });
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy(err => {
    res.redirect('/');
  });
});

module.exports = router;
