const bcrypt = require('bcryptjs');
const { store } = require('../models/store');
const { publicUser } = require('../models/serializers');
const { createToken } = require('../utils/jwt');
const { AppError, sendSuccess } = require('../utils/http');

function findByEmail(email) {
  return store.read('users').find((user) => user.email.toLowerCase() === email.toLowerCase());
}

async function register(req, res) {
  const { email, password } = req.body;
  const name = (req.body.name || req.body.fullName).trim();
  if (findByEmail(email)) throw new AppError(409, 'An account with that email already exists.', 'EMAIL_IN_USE');

  const user = store.create('users', {
    name,
    email,
    passwordHash: await bcrypt.hash(password, 12),
    role: 'user',
    status: 'active',
    preferences: {},
  });
  return sendSuccess(res, { user: publicUser(user), token: createToken(user) }, 201);
}

async function login(req, res) {
  const user = findByEmail(req.body.email);
  const valid = user && user.status !== 'suspended' && user.status !== 'deleted'
    ? await bcrypt.compare(req.body.password, user.passwordHash)
    : false;
  if (!valid) throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  return sendSuccess(res, { user: publicUser(user), token: createToken(user) });
}

function me(req, res) {
  return sendSuccess(res, { user: publicUser(req.user) });
}

function forgotPassword(req, res) {
  // Do not reveal whether the address belongs to an account.
  return sendSuccess(res, { message: 'If an account exists for that email, password reset instructions will be sent.' });
}

module.exports = { forgotPassword, login, me, register };
