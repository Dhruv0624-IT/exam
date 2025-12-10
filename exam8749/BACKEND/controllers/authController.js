const User = require('../models/User');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

function createToken(user) {
  // ensure we store the id as a string in the token payload
  const id = (user._id && user._id.toString) ? user._id.toString() : String(user.id || user._id);
  return jwt.sign({ id, username: user.username, role: user.role }, JWT_SECRET, {
    expiresIn: '7d'
  });
}

exports.register = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).send('Missing fields');
    const existing = await User.findOne({ username });
    if (existing) return res.status(400).send('User already exists');
    // Hash password here to avoid relying on mongoose pre-save hooks
    const bcrypt = require('bcrypt');
    const SALT_ROUNDS = 10;
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    // Insert directly into the collection to avoid any mongoose pre-save hooks
    try {
      await User.collection.insertOne({ username, password: hash, role: 'user', recipes: [] });
    } catch (e) {
      // rethrow so outer catch handles duplicate key
      throw e;
    }
    res.redirect('/auth/login');
  } catch (err) {
    console.error('Register error:', err);
    // Handle duplicate key error from MongoDB
    if (err && err.code === 11000) {
      return res.status(400).render('register', { error: 'Username already taken', username: req.body.username });
    }
    // Validation or other errors: render the register page with a helpful message
    const msg = err && err.message ? err.message : 'Server error';
    return res.status(500).render('register', { error: msg, username: req.body.username });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).send('Missing fields');
    const user = await User.findOne({ username });
    if (!user) return res.status(400).send('Invalid credentials');
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(400).send('Invalid credentials');

    const token = createToken(user);
    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: 'lax'
    });
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

exports.logout = (req, res) => {
  res.clearCookie('token');
  res.redirect('/');
};
