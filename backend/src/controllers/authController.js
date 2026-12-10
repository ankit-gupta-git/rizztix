const authService = require('../services/authService');

/**
 * POST /api/auth/register
 */
async function register(req, res, next) {
  try {
    const result = await authService.registerUser(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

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
