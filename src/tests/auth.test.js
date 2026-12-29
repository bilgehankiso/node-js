const test = require('node:test');
const assert = require('node:assert/strict');
const auth = require('../services/authService');

test('register requires a strong password', () => {
  const result = auth.registerUser('Test User', 'short');
  assert.equal(result.success, false);
});

test('register and login use the normalized username', () => {
  const username = `user-${Date.now()}`;
  const registered = auth.registerUser(`  ${username}  `, 'a-secure-password');
  assert.equal(registered.success, true);
  assert.equal(auth.loginUser(username, 'a-secure-password').success, true);
  assert.equal(auth.loginUser(username, 'wrong-password').success, false);
});
