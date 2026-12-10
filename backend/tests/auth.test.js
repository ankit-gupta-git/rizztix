const request = require('supertest');
const app = require('../src/app');

describe('Auth API (/api/auth)', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new standard user and return a JWT token without password', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.token).toBeDefined();
      expect(res.body.user).toMatchObject({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'user',
      });
      expect(res.body.user.id).toBeDefined();
      expect(res.body.user.password).toBeUndefined();
    });

    it('should reject duplicate email registration', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Two',
        email: 'ALICE@example.com',
        password: 'Password123!',
      });

      expect(res.statusCode).toBe(409);
      expect(res.body.message).toMatch(/email already/i);
    });

    it('should reject missing or invalid registration fields', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: '',
        email: 'not-an-email',
        password: '123',
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toBeDefined();
    });

    it('should prevent unauthorized admin role escalation during registration', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Sneaky User',
        email: 'sneaky@example.com',
        password: 'Password123!',
        role: 'admin',
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.user.role).toBe('user');
    });

    it('should allow admin registration when valid adminSecret is supplied', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'Password123!',
        role: 'admin',
        adminSecret: process.env.ADMIN_REGISTRATION_SECRET,
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.user.role).toBe('admin');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Bob Builder',
        email: 'bob@example.com',
        password: 'SecretPassword1',
      });
    });

    it('should log in with valid credentials and return JWT token', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'SecretPassword1',
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.user).toMatchObject({
        name: 'Bob Builder',
        email: 'bob@example.com',
        role: 'user',
      });
      expect(res.body.user.password).toBeUndefined();
    });

    it('should reject wrong password with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'WrongPassword',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toMatch(/invalid/i);
    });

    it('should reject unknown email with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'SecretPassword1',
      });

      expect(res.statusCode).toBe(401);
    });

    it('should reject missing credentials with 400', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: '',
        password: '',
      });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('GET /api/auth/me', () => {
    it('should reject requests without a Bearer token', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.statusCode).toBe(401);
    });

    it('should reject requests with an invalid token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');
      expect(res.statusCode).toBe(401);
    });

    it('should return the authenticated user profile for a valid token', async () => {
      const reg = await request(app).post('/api/auth/register').send({
        name: 'Carol Danvers',
        email: 'carol@example.com',
        password: 'Password123!',
      });

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${reg.body.token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.user).toMatchObject({
        name: 'Carol Danvers',
        email: 'carol@example.com',
        role: 'user',
      });
    });
  });
});
