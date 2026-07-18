const { store } = require('../models/store');
const { sendSuccess } = require('../utils/http');

function subscribe(req, res) {
  const existing = store.read('newsletter').find((subscriber) => subscriber.email === req.body.email);
  if (existing) {
    const updated = store.update('newsletter', existing.id, { ...req.body, status: 'active' });
    return sendSuccess(res, { message: 'Subscription is active.', subscriber: { email: updated.email, status: updated.status } });
  }
  const subscriber = store.create('newsletter', { ...req.body, status: 'active' });
  return sendSuccess(res, { message: 'Subscribed successfully.', subscriber: { email: subscriber.email, status: subscriber.status } }, 201);
}

module.exports = { subscribe };
