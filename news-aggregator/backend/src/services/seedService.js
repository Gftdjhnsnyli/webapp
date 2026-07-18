const bcrypt = require('bcryptjs');
const config = require('../config');
const { store } = require('../models/store');

async function seedAdmin() {
  const users = store.read('users');
  if (users.some((user) => user.role === 'admin')) return false;
  if (!config.adminEmail || !config.adminPassword) return false;

  const passwordHash = await bcrypt.hash(config.adminPassword, 12);
  store.create('users', {
    name: 'NewsReader Admin',
    email: config.adminEmail,
    passwordHash,
    role: 'admin',
    status: 'active',
    preferences: {},
  });
  console.log('Seeded the configured NewsReader administrator.');
  return true;
}

module.exports = { seedAdmin };
