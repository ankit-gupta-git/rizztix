const AppError = require('../../src/utils/AppError');
const { notFoundHandler, errorHandler } = require('../../src/middleware/errorMiddleware');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('errorMiddleware unit tests', () => {
  const originalNodeEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv;
  });

  it('notFoundHandler forwards a 404 AppError', () => {
    const next = jest.fn();
    notFoundHandler({ method: 'GET', originalUrl: '/api/missing' }, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err).toBeInstanceOf(AppError);
    expect(err.statusCode).toBe(404);
    expect(err.message).toContain('/api/missing');
  });

  it('errorHandler maps Mongoose ValidationError to 400', () => {
    const res = mockRes();
    const err = {
      name: 'ValidationError',
      errors: {
        name: { message: 'Name is required' },
        price: { message: 'Price cannot be negative' },
      },
    };

    errorHandler(err, {}, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Name is required, Price cannot be negative',
    });
  });

  it('errorHandler maps Mongoose CastError to 400', () => {
    const res = mockRes();
    const err = { name: 'CastError', path: '_id', value: 'bad-id' };

    errorHandler(err, {}, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid _id: bad-id' });
  });

  it('errorHandler maps Mongo duplicate key 11000 to 409', () => {
    const res = mockRes();
    const err = { code: 11000, keyPattern: { eventCode: 1 } };

    errorHandler(err, {}, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ message: 'Duplicate value for eventCode' });
  });

  it('errorHandler defaults to 500 and hides stack outside development', () => {
    process.env.NODE_ENV = 'production';
    const res = mockRes();
    errorHandler(new Error('Unexpected failure'), {}, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: 'Unexpected failure' });
  });

  it('errorHandler includes stack trace in development mode', () => {
    process.env.NODE_ENV = 'development';
    const res = mockRes();
    const err = new AppError('Dev trace test', 400);
    errorHandler(err, {}, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json.mock.calls[0][0].stack).toBeDefined();
  });
});
