const { store } = require('../models/store');
const { verifyToken } = require('../utils/jwt');
const { AppError } = require('../utils/http');

function getToken(req) {
  const header = req.get('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : null;
}

function authenticate(req, res, next) {
  const token = getToken(req);
  if (!token) return next(new AppError(401, 'Authentication required.', 'AUTH_REQUIRED'));

  try {
    const payload = verifyToken(token);
    const user = store.read('users').find((candidate) => candidate.id === payload.sub);
    if (!user || user.status === 'suspended' || user.status === 'deleted') {
      return next(new AppError(401, 'Authentication required.', 'AUTH_REQUIRED'));
    }
    req.user = user;
    return next();
  } catch {
    return next(new AppError(401, 'Authentication required.', 'AUTH_REQUIRED'));
  }
}

function requireAdmin(req, res, next) {
  return authenticate(req, res, (error) => {
    if (error) return next(error);
    if (req.user.role !== 'admin') return next(new AppError(403, 'Administrator access required.', 'ADMIN_REQUIRED'));
    return next();
  });
}

module.exports = { authenticate, requireAdmin };
