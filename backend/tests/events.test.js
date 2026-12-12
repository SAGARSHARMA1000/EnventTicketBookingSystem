import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import jwt from 'jsonwebtoken';
import User from '../src/models/User.js';
import Event from '../src/models/Event.js';
import { connectTestDB, clearTestDB, closeTestDB } from './testSetup.js';

const futureDate = (daysAhead = 5) =>
  new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

const pastDate = (daysAgo = 2) =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

describe('Events API (/api/events)', () => {
  let adminToken;
  let userToken;

  beforeAll(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();

    await User.create({
      name: 'Admin User',
      email: 'admin1@example.com',
      password: 'AdminPassword123!',
      role: 'admin',
    });

    const adminRes = await request(app).post('/api/auth/login').send({
      email: 'admin1@example.com',
      password: 'AdminPassword123!',
    });
    adminToken = adminRes.body.token;

    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Regular User',
      email: 'user@example.com',
      password: 'UserPassword123!',
    });
    userToken = userRes.body.token;
  });

  afterAll(async () => {
    await closeTestDB();
  });

  describe('Authentication & Authorization', () => {
    it('allows public access to GET /api/events and rejects unauthenticated POST /api/events with 401', async () => {
      const getRes = await request(app).get('/api/events');
      expect(getRes.status).toBe(200);

      const postRes = await request(app).post('/api/events').send({
        eventCode: 'EVT-001',
        name: 'Rock Concert',
      });
      expect(postRes.status).toBe(401);
    });

    it('forbids regular users from creating events (403)', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          eventCode: 'EVT-001',
          name: 'Rock Concert',
          venue: 'Main Arena',
          category: 'concert',
          dateTime: futureDate(5),
          ticketPrice: 50,
          seatsAvailable: 100,
        });

      expect(res.status).toBe(403);
    });
  });

  describe('POST /api/events (Admin)', () => {
    it('allows admin to create an event', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-100',
          name: 'Tech Summit 2027',
          venue: 'Convention Center',
          category: 'conference',
          dateTime: futureDate(10),
          ticketPrice: 120,
          seatsAvailable: 250,
        });

      expect(res.status).toBe(201);
      expect(res.body.event).toMatchObject({
        eventCode: 'EVT-100',
        name: 'Tech Summit 2027',
        venue: 'Convention Center',
        category: 'conference',
        ticketPrice: 120,
        seatsAvailable: 250,
      });
    });

    it('rejects duplicate eventCode with clear 409 error', async () => {
      const payload = {
        eventCode: 'EVT-DUP',
        name: 'Event One',
        venue: 'Hall A',
        category: 'concert',
        dateTime: futureDate(5),
        ticketPrice: 40,
        seatsAvailable: 50,
      };

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...payload, name: 'Event Two' });

      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(/event code/i);
    });

  });

  describe('GET /api/events', () => {
    it('returns only upcoming events sorted by dateTime ascending', async () => {
      await Event.create([
        {
          eventCode: 'PAST-1',
          name: 'Past Show',
          venue: 'Old Hall',
          category: 'theatre',
          dateTime: pastDate(3),
          ticketPrice: 30,
          seatsAvailable: 20,
        },
        {
          eventCode: 'UP-2',
          name: 'Later Show',
          venue: 'Arena',
          category: 'concert',
          dateTime: futureDate(10),
          ticketPrice: 80,
          seatsAvailable: 100,
        },
        {
          eventCode: 'UP-1',
          name: 'Sooner Show',
          venue: 'Stadium',
          category: 'sports',
          dateTime: futureDate(2),
          ticketPrice: 60,
          seatsAvailable: 50,
        },
      ]);

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(2);
      expect(res.body.events.map((e) => e.eventCode)).toEqual(['UP-1', 'UP-2']);
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      await Event.create([
        {
          eventCode: 'SRCH-1',
          name: 'Jazz Night Live',
          venue: 'Blue Note Club',
          category: 'concert',
          dateTime: futureDate(3),
          ticketPrice: 45,
          seatsAvailable: 80,
        },
        {
          eventCode: 'SRCH-2',
          name: 'AI Developers Conf',
          venue: 'Tech Park Hall',
          category: 'conference',
          dateTime: futureDate(15),
          ticketPrice: 199,
          seatsAvailable: 300,
        },
        {
          eventCode: 'SRCH-3',
          name: 'Championship Finals',
          venue: 'National Stadium',
          category: 'sports',
          dateTime: futureDate(7),
          ticketPrice: 95,
          seatsAvailable: 500,
        },
      ]);
    });

    it('filters by name, venue, category, date range, and price range', async () => {
      const byName = await request(app)
        .get('/api/events/search?name=jazz')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byName.status).toBe(200);
      expect(byName.body.events).toHaveLength(1);
      expect(byName.body.events[0].eventCode).toBe('SRCH-1');

      const byVenue = await request(app)
        .get('/api/events/search?venue=stadium')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byVenue.body.events).toHaveLength(1);
      expect(byVenue.body.events[0].eventCode).toBe('SRCH-3');

      const byCategory = await request(app)
        .get('/api/events/search?category=conference')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byCategory.body.events).toHaveLength(1);
      expect(byCategory.body.events[0].eventCode).toBe('SRCH-2');

      const byPrice = await request(app)
        .get('/api/events/search?minPrice=50&maxPrice=150')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byPrice.body.events).toHaveLength(1);
      expect(byPrice.body.events[0].eventCode).toBe('SRCH-3');

      const byDate = await request(app)
        .get(`/api/events/search?startDate=${futureDate(5)}&endDate=${futureDate(10)}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(byDate.body.events).toHaveLength(1);
      expect(byDate.body.events[0].eventCode).toBe('SRCH-3');
    });
  });

  describe('PUT /api/events/:id & DELETE /api/events/:id (Admin)', () => {
    it('updates an event and rejects duplicate eventCode on update', async () => {
      const ev1 = await Event.create({
        eventCode: 'UPD-1',
        name: 'First',
        venue: 'V1',
        category: 'concert',
        dateTime: futureDate(4),
        ticketPrice: 25,
        seatsAvailable: 40,
      });
      await Event.create({
        eventCode: 'UPD-2',
        name: 'Second',
        venue: 'V2',
        category: 'theatre',
        dateTime: futureDate(6),
        ticketPrice: 35,
        seatsAvailable: 40,
      });

      const dupRes = await request(app)
        .put(`/api/events/${ev1._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'UPD-2' });
      expect(dupRes.status).toBe(409);

      const okRes = await request(app)
        .put(`/api/events/${ev1._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'First Updated', ticketPrice: 30 });
      expect(okRes.status).toBe(200);
      expect(okRes.body.event.name).toBe('First Updated');
      expect(okRes.body.event.ticketPrice).toBe(30);
    });

    it('allows admin to delete an event and blocks regular user', async () => {
      const ev = await Event.create({
        eventCode: 'DEL-1',
        name: 'To Delete',
        venue: 'Hall',
        category: 'sports',
        dateTime: futureDate(5),
        ticketPrice: 20,
        seatsAvailable: 10,
      });

      const forbidden = await request(app)
        .delete(`/api/events/${ev._id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(forbidden.status).toBe(403);

      const res = await request(app)
        .delete(`/api/events/${ev._id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);

      const found = await Event.findById(ev._id);
      expect(found).toBeNull();
    });
  });
});
