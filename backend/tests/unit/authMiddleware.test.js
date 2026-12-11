const jwt = require('jsonwebtoken');
const User = require('../../src/models/User');
const env = require('../../src/config/env');
const { authenticate, authorize } = require('../../src/middleware/authMiddleware');

describe('authMiddleware unit & DB-edge tests', () => {
  it('rejects Bearer header with empty token', async () => {
    const req = { headers: { authorization: 'Bearer ' } };
    const next = jest.fn();

    await authenticate(req, {}, next);
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });

  it('rejects valid JWT when user no longer exists in DB', async () => {
    const user = await User.create({
      name: 'Temp User',
      email: 'temp@rizztix.com',
      password: 'Password123!',
    });
    const token = jwt.sign({ sub: user._id.toString() }, env.jwtSecret, { expiresIn: '1h' });
    await User.findByIdAndDelete(user._id);

    const req = { headers: { authorization: `Bearer ${token}` } };
    const next = jest.fn();

    await authenticate(req, {}, next);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(401);
    expect(err.message).toMatch(/no longer exists/i);
  });

  it('authorize rejects requests lacking req.user with 401', () => {
    const middleware = authorize('admin');
    const next = jest.fn();

    middleware({}, {}, next);
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });

  it('authorize permits allowed roles', () => {
    const middleware = authorize('admin');
    const next = jest.fn();

    middleware({ user: { role: 'admin' } }, {}, next);
    expect(next).toHaveBeenCalledWith();
  });
});
