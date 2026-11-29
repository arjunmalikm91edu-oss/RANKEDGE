const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'rankedge_secret_key';

function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  jwt.verify(token, JWT_SECRET, (err, payload) => {
    if (err) {
      return res.status(403).json({ error: 'Session expired. Please log in again.' });
    }
    req.user = payload;
    next();
  });
}

module.exports = { verifyToken, JWT_SECRET };
