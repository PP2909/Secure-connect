const jwt = require('jsonwebtoken');
const parseCookies = require('./cookies');

const signToken = (user) =>
  jwt.sign(
    { id: user._id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );

const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);

// Token from "Authorization: Bearer <t>" header or "token" cookie
const extractToken = (headers = {}) => {
  const h = headers.authorization;
  if (h && h.startsWith('Bearer ')) return h.slice(7);
  return parseCookies(headers.cookie).token || null;
};

module.exports = { signToken, verifyToken, extractToken };
