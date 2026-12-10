const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');
const AppError = require('../utils/AppError');

/**
 * Generates a signed JWT for an authenticated user.
 * @param {object} user
 * @returns {string}
 */
function generateToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

/**
 * Registers a new user account.
 * Admin role is only granted when a valid adminSecret is supplied.
 */
async function registerUser({ name, email, password, role, adminSecret }) {
  if (!name || !String(name).trim() || !email || !password) {
    throw new AppError('Name, email, and password are required', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError('Email already registered', 409);
  }

  // Prevent unverified self-promotion to admin
  let assignedRole = 'user';
  if (
    role === 'admin' &&
    env.adminRegistrationSecret &&
    adminSecret === env.adminRegistrationSecret
  ) {
    assignedRole = 'admin';
  }

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password,
    role: assignedRole,
  });

  const token = generateToken(user);
  return { user: user.toSafeObject(), token };
}

/**
 * Authenticates an existing user using email and password.
 */
async function loginUser({ email, password }) {
  if (!email || !String(email).trim() || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = generateToken(user);
  return { user: user.toSafeObject(), token };
}

module.exports = {
  registerUser,
  loginUser,
  generateToken,
};
