import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Event from '../src/models/Event.js';
import Booking from '../src/models/Booking.js';
import { connectTestDB, clearTestDB, closeTestDB } from './testSetup.js';

const futureDate = (daysAhead = 5) =>
  new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

const pastDate = (daysAgo = 2) =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

describe('Bookings API (/api/events/:id/book, /api/bookings)', () => {
  let adminToken;
  let user1Token;
  let user2Token;
  let upcomingEvent;
  let pastEvent;

  beforeAll(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();

    await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'AdminPassword123!',
      role: 'admin',
    });

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'AdminPassword123!',
    });
    adminToken = adminLogin.body.token;

    const u1 = await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'user1@example.com',
      password: 'UserPassword123!',
    });
    user1Token = u1.body.token;

    const u2 = await request(app).post('/api/auth/register').send({
      name: 'User Two',
      email: 'user2@example.com',
      password: 'UserPassword123!',
    });
    user2Token = u2.body.token;

    upcomingEvent = await Event.create({
      eventCode: 'BK-101',
      name: 'Symphony Orchestra',
      venue: 'Grand Theatre',
      category: 'theatre',
      dateTime: futureDate(7),
      ticketPrice: 75,
      seatsAvailable: 10,
    });

    pastEvent = await Event.create({
      eventCode: 'BK-PAST',
      name: 'Yesterday Concert',
      venue: 'Old Club',
      category: 'concert',
      dateTime: pastDate(1),
      ticketPrice: 50,
      seatsAvailable: 20,
    });
  });

  afterAll(async () => {
    await closeTestDB();
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets, decreases seatsAvailable, and records totalPrice at booking time', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.booking).toMatchObject({
        tickets: 3,
        totalPrice: 225,
        status: 'confirmed',
      });
      expect(res.body.booking.bookedAt).toBeDefined();

      const updatedEvent = await Event.findById(upcomingEvent._id);
      expect(updatedEvent.seatsAvailable).toBe(7);
    });

    it('rejects non-integer, zero, or negative ticket counts without changing seatsAvailable', async () => {
      for (const invalid of [0, -2, 1.5, 'two', null]) {
        const res = await request(app)
          .post(`/api/events/${upcomingEvent._id}/book`)
          .set('Authorization', `Bearer ${user1Token}`)
          .send({ tickets: invalid });

        expect(res.status).toBe(400);
      }

      const eventAfter = await Event.findById(upcomingEvent._id);
      expect(eventAfter.seatsAvailable).toBe(10);
    });

    it('rejects booking more tickets than seats available without changing seatsAvailable', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 15 });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/seats/i);

      const eventAfter = await Event.findById(upcomingEvent._id);
      expect(eventAfter.seatsAvailable).toBe(10);
    });

    it('rejects booking a past event', async () => {
      const res = await request(app)
        .post(`/api/events/${pastEvent._id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/past|started/i);
    });

    it('forbids admin from booking tickets (403)', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/admin/i);
    });
  });

  describe('POST /api/events/:id/add-seats (Admin)', () => {
    it('allows admin to add seats and blocks regular user', async () => {
      const forbidden = await request(app)
        .post(`/api/events/${upcomingEvent._id}/add-seats`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ seats: 25 });
      expect(forbidden.status).toBe(403);

      const res = await request(app)
        .post(`/api/events/${upcomingEvent._id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(res.status).toBe(200);
      expect(res.body.event.seatsAvailable).toBe(60);
    });
  });

  describe('GET /api/bookings/me & POST /api/bookings/:id/cancel', () => {
    it('lists only the logged-in user bookings', async () => {
      await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ tickets: 1 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.bookings).toHaveLength(1);
      expect(res.body.bookings[0].tickets).toBe(2);
    });

    it('cancels a booking, returns seats, and prevents double cancellation', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 4 });

      const bookingId = bookRes.body.booking._id;

      // Another user cannot cancel it
      const wrongUser = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user2Token}`);
      expect(wrongUser.status).toBe(403);

      // Owner cancels it
      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`);
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.booking.status).toBe('cancelled');

      const eventAfter = await Event.findById(upcomingEvent._id);
      expect(eventAfter.seatsAvailable).toBe(10);

      // Cannot cancel twice
      const secondCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`);
      expect(secondCancel.status).toBe(400);
      expect(secondCancel.body.message).toMatch(/already cancelled/i);
    });

    it('rejects cancelling a booking after the event has started', async () => {
      const user1 = await User.findOne({ email: 'user1@example.com' });
      const pastBooking = await Booking.create({
        user: user1._id,
        event: pastEvent._id,
        tickets: 2,
        totalPrice: 100,
        status: 'confirmed',
      });

      const res = await request(app)
        .post(`/api/bookings/${pastBooking._id}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/started|past/i);
    });
  });

  describe('GET /api/events/:id/bookings (Admin)', () => {
    it('returns all booking records for a particular event with user, event, tickets, totalPrice, bookedAt, and status', async () => {
      await request(app)
        .post(`/api/events/${upcomingEvent._id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 2 });

      const forbidden = await request(app)
        .get(`/api/events/${upcomingEvent._id}/bookings`)
        .set('Authorization', `Bearer ${user1Token}`);
      expect(forbidden.status).toBe(403);

      const res = await request(app)
        .get(`/api/events/${upcomingEvent._id}/bookings`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.bookings).toHaveLength(1);
      expect(res.body.bookings[0]).toMatchObject({
        tickets: 2,
        totalPrice: 150,
        status: 'confirmed',
      });
      expect(res.body.bookings[0].user.email).toBe('user1@example.com');
      expect(res.body.bookings[0].event.eventCode).toBe('BK-101');
      expect(res.body.bookings[0].bookedAt).toBeDefined();
    });
  });
});
