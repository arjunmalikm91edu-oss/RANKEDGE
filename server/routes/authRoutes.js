const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database');
const { verifyToken, JWT_SECRET } = require('../middleware/verifyToken');
const { VALID_BRANCHES } = require('../data/aktuPresets');

const router = express.Router();

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Register a new student (strict case-sensitive email & unique username)
router.post('/register', (req, res) => {
  const username = (req.body.username || '').trim();
  const email = (req.body.email || '').trim();
  const password = req.body.password || '';
  const branch = VALID_BRANCHES.includes(req.body.branch) ? req.body.branch : 'CSE-DS';

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address' });
  }
  if (password.trim().length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters' });
  }

  // Check both unique username and unique email
  db.get(
    'SELECT id, username, email FROM users WHERE username = ? OR email = ?',
    [username, email],
    (checkErr, existing) => {
      if (checkErr) return res.status(500).json({ error: checkErr.message });
      if (existing) {
        if (existing.username === username) {
          return res.status(409).json({ error: 'Username already taken' });
        }
        return res.status(409).json({ error: 'Email already registered' });
      }

      const passwordHash = bcrypt.hashSync(password, 10);
      db.run(
        'INSERT INTO users (username, email, password_hash, branch, target_cgpa) VALUES (?, ?, ?, ?, 8.0)',
        [username, email, passwordHash, branch],
        function (err) {
          if (err) return res.status(500).json({ error: err.message });

          const userId = this.lastID;
          const token = jwt.sign({ id: userId, email }, JWT_SECRET, { expiresIn: '7d' });
          res.status(201).json({
            token,
            user: {
              id: userId,
              username,
              email,
              branch,
              target_cgpa: 8.0
            }
          });
        }
      );
    }
  );
});

// Login student (strict case-sensitive email matching)
router.post('/login', (req, res) => {
  const email = (req.body.email || '').trim();
  const password = req.body.password || '';

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        branch: user.branch,
        target_cgpa: user.target_cgpa
      }
    });
  });
});

// One-click Demo Login
router.post('/demo', (req, res) => {
  db.get('SELECT * FROM users WHERE email = ?', ['demo@rankedge.app'], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(404).json({ error: 'Demo account not found' });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        branch: user.branch,
        target_cgpa: user.target_cgpa
      }
    });
  });
});

// Get logged-in user profile
router.get('/me', verifyToken, (req, res) => {
  db.get(
    'SELECT id, username, email, branch, target_cgpa FROM users WHERE id = ?',
    [req.user.id],
    (err, user) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!user) return res.status(404).json({ error: 'User not found' });
      res.json(user);
    }
  );
});

// Update student's personal target CGPA
router.put('/target', verifyToken, (req, res) => {
  const parsed = parseFloat(req.body.target_cgpa);
  if (isNaN(parsed) || parsed < 4.0 || parsed > 10.0) {
    return res.status(400).json({ error: 'Target CGPA must be between 4.0 and 10.0' });
  }

  const rounded = Math.round(parsed * 100) / 100;
  db.run(
    'UPDATE users SET target_cgpa = ? WHERE id = ?',
    [rounded, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'User not found' });
      res.json({ success: true, target_cgpa: rounded });
    }
  );
});

module.exports = router;
