const { store } = require('../models/store');
const { AppError, sendSuccess } = require('../utils/http');

function list(req, res) {
  const comments = store.read('comments')
    .filter((comment) => comment.articleSlug === req.params.slug && comment.status !== 'hidden')
    .sort((left, right) => new Date(left.createdAt) - new Date(right.createdAt));
  return sendSuccess(res, { comments });
}

function create(req, res) {
  const body = typeof req.body.body === 'string' ? req.body.body.trim() : '';
  if (!body || body.length > 1000) throw new AppError(400, 'Comment must contain between 1 and 1000 characters.', 'INVALID_COMMENT');
  const comment = store.create('comments', {
    articleSlug: req.params.slug,
    userId: req.user.id,
    userName: req.user.name,
    body,
    status: 'published',
  });
  return sendSuccess(res, { comment }, 201);
}

module.exports = { create, list };
