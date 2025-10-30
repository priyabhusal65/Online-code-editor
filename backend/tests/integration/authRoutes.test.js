const request = require('supertest');
const express = require('express');
const bodyParser = require('body-parser');
const authRoutes = require('../../api/routes/authRoutes'); // your auth router
const { User } = require('../../models');

// ✅ Mock User model
jest.mock('../../models', () => ({
  User: {
    findOne: jest.fn(),
    create: jest.fn(),
  },
}));

// ✅ Mock bcrypt & jwt
const bcrypt = require('bcrypt');
jest.mock('bcrypt');
const jwt = require('jsonwebtoken');
jest.mock('jsonwebtoken');

const app = express();
app.use(bodyParser.json());
app.use('/auth', authRoutes);

describe('Auth Routes Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // --------------------------
  // REGISTER ROUTE
  // --------------------------
  describe('POST /auth/register', () => {
    it('should return 400 if fields are missing', async () => {
      const res = await request(app).post('/auth/register').send({ email: 'test@example.com' });
      expect(res.status).toBe(400);
      expect(res.body.message).toBe('All fields are required');
    });

    it('should return 400 if email already exists', async () => {
      User.findOne.mockResolvedValue({ id: 1 });
      const res = await request(app)
        .post('/auth/register')
        .send({ username: 'john', email: 'john@example.com', password: 'Pass123!' });
      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Email already registered');
    });

    it('should register user and return token', async () => {
      User.findOne.mockResolvedValue(null);
      bcrypt.genSalt.mockResolvedValue('salt');
      bcrypt.hash.mockResolvedValue('hashedpass');
      User.create.mockResolvedValue({ id: 1, username: 'john', email: 'john@example.com', role: 'user' });
      jwt.sign.mockReturnValue('fake-jwt-token');

      const res = await request(app)
        .post('/auth/register')
        .send({ username: 'john', email: 'john@example.com', password: 'Pass123!' });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('token', 'fake-jwt-token');
      expect(res.body.user).toHaveProperty('email', 'john@example.com');
    });
  });

  // --------------------------
  // LOGIN ROUTE
  // --------------------------
  describe('POST /auth/login', () => {
    it('should return 404 if user not found', async () => {
      User.findOne.mockResolvedValue(null);
      const res = await request(app)
        .post('/auth/login')
        .send({ email: 'noone@example.com', password: 'Pass123!' });
      expect(res.status).toBe(404);
      expect(res.body.message).toBe('User not found');
    });

    it('should return 401 if password is wrong', async () => {
      const user = { password: 'hashedpass', id: 1, email: 'john@example.com', username: 'john', role: 'user' };
      User.findOne.mockResolvedValue(user);
      bcrypt.compare.mockResolvedValue(false);

      const res = await request(app)
        .post('/auth/login')
        .send({ email: 'john@example.com', password: 'wrongpass' });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Invalid password');
    });

    it('should login successfully and return token', async () => {
      const user = { password: 'hashedpass', id: 1, email: 'john@example.com', username: 'john', role: 'user' };
      User.findOne.mockResolvedValue(user);
      bcrypt.compare.mockResolvedValue(true);
      jwt.sign.mockReturnValue('fake-token');

      const res = await request(app)
        .post('/auth/login')
        .send({ email: 'john@example.com', password: 'Pass123!' });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('token', 'fake-token');
      expect(res.body.user.email).toBe('john@example.com');
    });
  });
});
