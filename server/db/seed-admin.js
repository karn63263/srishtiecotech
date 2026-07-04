// Creates (or resets the password for) the admin user.
// Usage: node server/db/seed-admin.js
// Reads ADMIN_USERNAME / ADMIN_PASSWORD from .env, falling back to defaults
// that MUST be changed before deploying anywhere public.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./index');

const username = process.env.ADMIN_USERNAME || 'admin';
const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';

const hash = bcrypt.hashSync(password, 10);

const existing = db.prepare('SELECT id FROM admin_users WHERE username = ?').get(username);
if (existing) {
  db.prepare('UPDATE admin_users SET password_hash = ? WHERE username = ?').run(hash, username);
  console.log(`Updated password for existing admin user "${username}".`);
} else {
  db.prepare('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)').run(username, hash);
  console.log(`Created admin user "${username}".`);
}
console.log('You can log in at /admin/login.html with this username and password.');
