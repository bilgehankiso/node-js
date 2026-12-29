const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const usersFile = path.join(__dirname, '..', 'data', 'users.json');
let users = {};

if (fs.existsSync(usersFile)) {
  users = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
} else {
  fs.writeFileSync(usersFile, JSON.stringify({}, null, 2));
}

function normalizeUsername(username) {
  return typeof username === 'string' ? username.trim().toLowerCase() : '';
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derivedKey}`;
}

function verifyPassword(password, storedHash) {
  if (typeof password !== 'string' || typeof storedHash !== 'string' ||
      !storedHash.startsWith('scrypt:')) {
    return false;
  }

  const [, salt, expectedHex] = storedHash.split(':');
  const expected = Buffer.from(expectedHex, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function persistUsers() {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

function registerUser(username, password) {
  const normalizedUsername = normalizeUsername(username);
  if (!normalizedUsername || typeof password !== 'string' || password.length < 8) {
    return { success: false, message: 'Username and a password of at least 8 characters are required' };
  }
  if (users[normalizedUsername]) {
    return { success: false, message: 'User already exists' };
  }

  users[normalizedUsername] = {
    passwordHash: hashPassword(password),
    registeredAt: new Date().toISOString()
  };
  persistUsers();
  return { success: true, message: `User ${normalizedUsername} registered successfully` };
}

function loginUser(username, password) {
  const normalizedUsername = normalizeUsername(username);
  const user = users[normalizedUsername];
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { success: false, message: 'Invalid credentials' };
  }
  return { success: true, message: `User ${normalizedUsername} logged in successfully` };
}

function isUserAuthenticated(username) {
  return Boolean(users[normalizeUsername(username)]);
}

module.exports = {
  registerUser,
  loginUser,
  isUserAuthenticated,
  users
};
