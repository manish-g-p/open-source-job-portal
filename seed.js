const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');
const Job = require('./models/Job');
const Application = require('./models/Application');

mongoose.connect('mongodb://127.0.0.1:27017/jobportal', { useNewUrlParser: true, useUnifiedTopology: true }).then(async () => {
  console.log('Connected');
  await User.deleteMany(); await Job.deleteMany(); await Application.deleteMany();
  const pass1 = await bcrypt.hash('password123', 10);
  const employer = new User({ name:'Acme Corp', email:'employer@example.com', password: pass1, role:'employer', company:'Acme Corp', contact:'+91-99999' });
  const seekerPass = await bcrypt.hash('password123', 10);
  const seeker = new User({ name:'Jane Doe', email:'seeker@example.com', password: seekerPass, role:'seeker', skills:['JavaScript','Node.js'], contact:'+91-88888' });
  await employer.save(); await seeker.save();
  const j1 = new Job({ title:'Frontend Developer', description:'Build UIs with HTML/CSS/JS', requirements:'2+ years', location:'Bengaluru', jobType:'Full-time', isRemote:true, deadline: new Date(Date.now()+1000*60*60*24*30), postedBy: employer._id });
  const j2 = new Job({ title:'Backend Developer', description:'Node.js + MongoDB dev', requirements:'API design', location:'Remote', jobType:'Contract', isRemote:true, deadline: new Date(Date.now()+1000*60*60*24*20), postedBy: employer._id });
  await j1.save(); await j2.save();
  const app = new Application({ job: j1._id, applicant: seeker._id, coverLetter:'I am interested', status:'Applied' });
  await app.save();
  console.log('Seed done. Login: employer@example.com / password123  AND seeker@example.com / password123');
  process.exit(0);
}).catch(e => { console.error(e); process.exit(1); });
