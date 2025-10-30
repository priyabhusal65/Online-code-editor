const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { registerUser, loginUser } = require('../../api/controllers/authController');
const { User } = require('../../models');

// ✅ Mock User model methods
jest.mock('../../models', () => ({
  User: {
    findOne: jest.fn(),
    create: jest.fn(),
  },
}));

// ✅ Mock bcrypt & jwt
jest.mock('bcrypt');
jest.mock('jsonwebtoken');

describe('Auth Controller', () => {
  let res;

  beforeEach(() => {
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  // --------------------------
  // REGISTER USER TESTS
  // --------------------------
  describe('registerUser', () => {
    it('should return 400 if fields are missing', async () => {
      const req = { body: { email: 'test@example.com' } }; // missing username, password
      await registerUser(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'All fields are required' });
    });

    it('should return 400 if email already exists', async () => {
      User.findOne.mockResolvedValue({ id: 1 });
      const req = {
        body: { username: 'john', email: 'john@example.com', password: 'Pass123!' },
      };
      await registerUser(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Email already registered' });
    });

    it('should create user and return token', async () => {
      User.findOne.mockResolvedValue(null);
      bcrypt.genSalt.mockResolvedValue('salt');
      bcrypt.hash.mockResolvedValue('hashed123');
      User.create.mockResolvedValue({
        id: 1,
        username: 'john',
        email: 'john@example.com',
        role: 'user',
      });
      jwt.sign.mockReturnValue('fake-jwt-token');

      const req = {
        body: { username: 'john', email: 'john@example.com', password: 'Pass123!' },
      };

      await registerUser(req, res);

      expect(User.create).toHaveBeenCalledWith(
        expect.objectContaining({ username: 'john', email: 'john@example.com' })
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'User registered successfully',
          token: 'fake-jwt-token',
        })
      );
    });
  });

  // --------------------------
  // LOGIN USER TESTS
  // --------------------------
  describe('loginUser', () => {
    it('should return 404 if user not found', async () => {
      User.findOne.mockResolvedValue(null);
      const req = { body: { email: 'noone@example.com', password: 'Pass123!' } };

      await loginUser(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'User not found' });
    });

    it('should return 401 if password invalid', async () => {
      const user = { password: 'hashedpass' };
      User.findOne.mockResolvedValue(user);
      bcrypt.compare.mockResolvedValue(false);

      const req = { body: { email: 'john@example.com', password: 'wrongpass' } };
      await loginUser(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: 'Invalid password' });
    });

    it('should login and return token', async () => {
      const user = { id: 1, username: 'john', email: 'john@example.com', role: 'user', password: 'hashed' };
      User.findOne.mockResolvedValue(user);
      bcrypt.compare.mockResolvedValue(true);
      jwt.sign.mockReturnValue('fake-token');

      const req = { body: { email: 'john@example.com', password: 'Pass123!' } };
      await loginUser(req, res);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Login successful',
          token: 'fake-token',
          user: expect.objectContaining({
            email: 'john@example.com',
          }),
        })
      );
    });
  });
});
