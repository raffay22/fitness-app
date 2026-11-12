const jwt = require('jsonwebtoken');
const asyncHandler = require('../middleware/asyncHandler');
const User = require('../models/User');

const generateToken = (id) => {
  if (!process.env.JWT_SECRET) {
    const error = new Error('JWT_SECRET is not configured');
    error.statusCode = 500;
    throw error;
  }

  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

const toPublicUser = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  profilePicture: user.profilePicture,
  createdAt: user.createdAt,
});

/**
 * POST /api/auth/register
 * Create a user with a bcrypt-hashed password and return a JWT.
 */
const register = asyncHandler(async (req, res) => {
  const { username, email, password, profilePicture } = req.body;

  if (!username || !email || !password) {
    res.status(400);
    throw new Error('Username, email, and password are required');
  }

  if (String(password).length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters');
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({
    username,
    email: normalizedEmail,
    password,
    profilePicture: profilePicture || '',
  });

  res.status(201).json({
    ...toPublicUser(user),
    token: generateToken(user._id),
  });
});

/**
 * POST /api/auth/login
 * Check email and password, then return a JWT.
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Email and password are required');
  }

  const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select(
    '+password'
  );

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  res.status(200).json({
    ...toPublicUser(user),
    token: generateToken(user._id),
  });
});

/**
 * GET /api/auth/profile
 * Return the authenticated user. Password is never selected.
 */
const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json(toPublicUser(req.user));
});

module.exports = { register, login, getProfile };
