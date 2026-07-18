const { store } = require('../models/store');
const { AppError, sendSuccess } = require('../utils/http');

function create(req, res) {
  const reason = typeof req.body.reason === 'string' ? req.body.reason.trim().slice(0, 500) : '';
  if (!reason) throw new AppError(400, 'A report reason is required.', 'INVALID_REPORT');
  const report = store.create('reports', {
    userId: req.user.id,
    articleSlug: String(req.body.articleSlug || '').slice(0, 240),
    articleUrl: String(req.body.articleUrl || '').slice(0, 1000),
    reason,
    status: 'open',
  });
  return sendSuccess(res, { report }, 201);
}

module.exports = { create };
