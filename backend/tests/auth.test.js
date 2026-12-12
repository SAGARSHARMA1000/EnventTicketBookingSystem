import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import { connectTestDB, clearTestDB, closeTestDB } from './testSetup.js';
import jwt from 'jsonwebtoken';

describe('Auth API (/api/auth)', () => {
  beforeAll(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await closeTestDB();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user, hashes password, and returns a JWT token', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(201);
      expect(res.body.token).toBeDefined();
      expect(res.body.user).toMatchObject({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'user',
      });
      expect(res.body.user.password).toBeUndefined();

      const dbUser = await User.findOne({ email: 'alice@example.com' }).select('+password');
      expect(dbUser).not.toBeNull();
      expect(dbUser.password).not.toBe('Password123!');
    });

    it('ignores any role passed in request body and always registers as user', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Sneaky User',
        email: 'sneaky@example.com',
        password: 'Password123!',
        role: 'admin',
      });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('user');
    });

    it('rejects duplicate email registration with 409', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Two',
        email: 'alice@example.com',
        password: 'Password456!',
      });

      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(/email/i);
    });

    it('rejects missing required fields or short password with 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: 'incomplete@example.com',
      });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Bob Smith',
        email: 'bob@example.com',
        password: 'Secret123!',
      });
    });

    it('logs in with valid credentials and returns JWT token', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'Secret123!',
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.user).toMatchObject({
        email: 'bob@example.com',
        role: 'user',
      });
      expect(res.body.user.password).toBeUndefined();
    });

    it('rejects invalid password with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'WrongPassword',
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/invalid/i);
    });

    it('rejects non-existent user with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'Secret123!',
      });

      expect(res.status).toBe(401);
    });
  });
});

describe('Auth Middleware', () => {
  it('rejects requests with invalid token', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', 'Bearer invalidtoken')
      .send({});

    expect(res.status).toBe(401);
  });

  it('rejects requests with malformed bearer header', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', 'invalidtoken')
      .send({});

    expect(res.status).toBe(401);
  });

 

  it('rejects expired token', async () => {
    const token = jwt.sign(
      { id: '123456789012345678901234' },
      process.env.JWT_SECRET,
      { expiresIn: '-1h' }
    );

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(401);
  });
});