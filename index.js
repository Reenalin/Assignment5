const express = require('express');
const nodemailer = require('nodemailer');
const { v4: uuidv4 } = require('uuid');
const app = express();
require('dotenv').config();

const PORT = 3000;
app.use(express.json());
app.use(express.static('public'));

const users = []; 


const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});


function validateUser(req, res, next) {
  const { username, email } = req.body;
  if (!username || !email) {
    return res.status(400).json({ error: 'Username and email required' });
  }
  next();
}


app.post('/register', validateUser, async (req, res) => {
  const { username, email } = req.body;
  const token = uuidv4();

  const newUser = { id: uuidv4(), username, email, verified: false, token };
  users.push(newUser); 

  const confirmLink = `${process.env.SERVER_URL}/confirm?token=${token}`;
  const mail = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Please Confirm Your Email',
    text: `Hello ${username},\n\nPlease confirm your email by clicking the link:\n${confirmLink}`,
  };

  try {
    await transporter.sendMail(mail);
    res.json({ message: ' Registered successfully. Check your email to confirm.' });
  } catch (err) {
    res.status(500).json({ error: ' Failed to send confirmation email.' });
  }
});


app.get('/confirm', (req, res) => {
  const { token } = req.query;
  const user = users.find(u => u.token === token);

  if (!user) {
    return res.status(400).send('<h2> Invalid or expired token</h2>');
  }

  user.verified = true;
  user.token = null;
  res.send('<h2> Email successfully confirmed</h2>');
});


app.listen(PORT, () => {
  console.log(` Server running at http://localhost:${PORT}`);
});