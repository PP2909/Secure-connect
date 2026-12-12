const { verifyToken, extractToken } = require('../utils/token');

// Protects a route: requires a valid JWT
function authenticate(req, res, next) {
  const token = extractToken(req.headers);
  if (!token) return res.status(403).json({ message: 'No token provided' });
  try {
    req.user = verifyToken(token); // { id, username, role }
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// RBAC: allows only the listed roles
const authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ message: 'Forbidden: insufficient role' });

module.exports = { authenticate, authorize };
