const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isAllowedAdminPassword } = require('../config/demoAccounts');
const { getDemoAccounts, login } = require('../controllers/authController');

const keys = ['DEMO_LOGIN_ENABLED', 'ADMIN_USERNAME', 'ADMIN_PASSWORD', 'JWT_SECRET'];
const originalEnv = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
const originalFindOne = User.findOne;
afterEach(() => {
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  User.findOne = originalFindOne;
});

const configureDemo = () => {
  process.env.DEMO_LOGIN_ENABLED = 'true';
  process.env.ADMIN_USERNAME = 'admin';
  process.env.ADMIN_PASSWORD = 'Admin123@';
};
const response = () => ({
  statusCode: 200, headers: {},
  set(name, value) { this.headers[name] = value; return this; },
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
});

test('demo picker is disabled by default', () => {
  delete process.env.DEMO_LOGIN_ENABLED;
  const res = response();
  getDemoAccounts({}, res);
  assert.deepEqual(res.body.accounts, []);
  assert.equal(res.headers['Cache-Control'], 'no-store');
  assert.equal(isAllowedAdminPassword('admin', 'Admin123@'), false);
});

test('enabled picker returns the explicitly configured public demo account', () => {
  configureDemo();
  const res = response();
  getDemoAccounts({}, res);
  assert.deepEqual(res.body.accounts, [{ label: 'Admin demo', username: 'admin', password: 'Admin123@' }]);
});

test('demo picker never exposes an arbitrary configured administrator password', () => {
  configureDemo();
  process.env.ADMIN_PASSWORD = 'private-admin-password';
  const res = response();
  getDemoAccounts({}, res);
  assert.deepEqual(res.body.accounts, []);
  assert.ok(!JSON.stringify(res.body).includes(process.env.ADMIN_PASSWORD));
});

test('only the known demo account gets the short-password exception', () => {
  configureDemo();
  assert.equal(isAllowedAdminPassword('admin', 'Admin123@'), true);
  assert.equal(isAllowedAdminPassword('staff', 'Admin123@'), false);
  assert.equal(isAllowedAdminPassword('admin', 'Other123@'), false);
  assert.equal(isAllowedAdminPassword('admin', 'long-admin-password'), true);
  process.env.DEMO_LOGIN_ENABLED = 'false';
  assert.equal(isAllowedAdminPassword('admin', 'Admin123@'), false);
});

test('User model accepts demo password only when demo mode is enabled', async () => {
  configureDemo();
  await new User({ username: 'admin', password: 'Admin123@' }).validate();
  process.env.DEMO_LOGIN_ENABLED = 'false';
  await assert.rejects(new User({ username: 'admin', password: 'Admin123@' }).validate(), /Mật khẩu/);
  await new User({ username: 'admin', password: 'long-admin-password' }).validate();
});

test('demo login verifies a bcrypt password and issues a valid admin session', async () => {
  configureDemo();
  process.env.JWT_SECRET = 'test-only-secret-with-at-least-32-characters';
  const user = User.hydrate({ _id: '507f1f77bcf86cd799439011', username: 'admin', password: await bcrypt.hash('Admin123@', 4) });
  User.findOne = () => ({ select: async () => user });
  const res = response();
  await login({ body: { username: 'admin', password: 'Admin123@' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(jwt.verify(res.body.token, process.env.JWT_SECRET).id, String(user._id));
});

test('demo account still rejects an incorrect password', async () => {
  const user = User.hydrate({ username: 'admin', password: await bcrypt.hash('Admin123@', 4) });
  User.findOne = () => ({ select: async () => user });
  const res = response();
  await login({ body: { username: 'admin', password: 'Wrong123@' } }, res);
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.token, undefined);
});
