const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

function ensureAuth(req, res, proceed) {
  if (typeof proceed !== 'function') {
    console.error('Middleware proceed function is not available');
    return res.status(500).send('Server error');
  }
  const token = req.cookies && req.cookies.token;
  if (!token) {
    res.redirect('/auth/login');
    return;
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    proceed();
  } catch (err) {
    res.clearCookie('token');
    res.redirect('/auth/login');
  }
}

function requireRole(role) {
  return (req, res, proceed) => {
    if (typeof proceed !== 'function') {
      console.error('Middleware proceed function is not available');
      return res.status(500).send('Server error');
    }
    if (!req.user) {
      res.status(401).send('Not authenticated');
      return;
    }
    if (req.user.role !== role) {
      res.status(403).send('Forbidden');
      return;
    }
    proceed();
  };
}

function attachUser(req, res, proceed) {
  if (typeof proceed !== 'function') {
    console.error('Middleware proceed function is not available');
    return res.status(500).send('Server error');
  }
  const token = req.cookies && req.cookies.token;
  if (!token) {
    proceed();
    return;
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    // coerce id to string to make comparisons consistent
    if (payload && payload.id) payload.id = payload.id.toString();
    req.user = payload;
    res.locals.user = payload;
  } catch (err) {
    // ignore invalid token; clear cookie
    res.clearCookie('token');
  }
  proceed();
}

module.exports = { ensureAuth, requireRole, attachUser };

