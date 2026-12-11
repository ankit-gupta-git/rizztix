const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');

/**
 * POST /api/auth/register
 */
const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);
  res.status(201).json(result);
});

/**
 * POST /api/auth/login
 */
const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body);
  res.status(200).json(result);
});

/**
 * GET /api/auth/me
 */
function getMe(req, res) {
  res.status(200).json({ user: req.user.toSafeObject() });
}

module.exports = {
  register,
  login,
  getMe,
};
