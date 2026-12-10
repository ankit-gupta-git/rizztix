const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const Event = require('../src/models/Event');

function futureDate(daysFromNow = 10) {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
}

function pastDate(daysAgo = 2) {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}

describe('Bookings API (/api/events/:id/book, /add-seats, /api/bookings)', () => {
  let adminToken;
  let userToken;
  let otherUserToken;
  let upcomingEvent;
  let pastEvent;

  beforeEach(async () => {
    const adminRes = await request(app).post('/api/auth/register').send({
      name: 'Booking Admin',
      email: 'admin@bookings.com',
      password: 'Password123!',
      role: 'admin',
      adminSecret: process.env.ADMIN_REGISTRATION_SECRET,
    });
    adminToken = adminRes.body.token;

    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Customer One',
      email: 'user1@bookings.com',
      password: 'Password123!',
    });
    userToken = userRes.body.token;

    const otherRes = await request(app).post('/api/auth/register').send({
      name: 'Customer Two',
      email: 'user2@bookings.com',
      password: 'Password123!',
    });
    otherUserToken = otherRes.body.token;

    const evRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'BOOK-101',
        name: 'Symphony Night',
        venue: 'Royal Concert Hall',
        category: 'concert',
        date: futureDate(7),
        price: 50,
        seatsAvailable: 10,
      });
    upcomingEvent = evRes.body.event;

    const pastRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'PAST-101',
        name: 'Yesterday Show',
        venue: 'Old Hall',
        category: 'theatre',
        date: pastDate(1),
        price: 30,
        seatsAvailable: 20,
      });
    pastEvent = pastRes.body.event;
  });

  describe('POST /api/events/:id/book', () => {
    it('should reject unauthenticated booking requests with 401', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent.id}/book`)
        .send({ tickets: 2 });
      expect(res.statusCode).toBe(401);
    });

    it('should book tickets, decrease seatsAvailable, and record totalPrice and status', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(res.statusCode).toBe(201);
      expect(res.body.booking).toMatchObject({
        tickets: 3,
        totalPrice: 150,
        status: 'confirmed',
      });
      expect(res.body.booking.bookedAt).toBeDefined();
      expect(res.body.event.seatsAvailable).toBe(7);

      // Verify persisted in DB
      const dbEvent = await Event.findById(upcomingEvent.id);
      expect(dbEvent.seatsAvailable).toBe(7);
    });

    it('should preserve totalPrice at time of booking even if event price later changes', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEvent.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(bookRes.statusCode).toBe(201);
      expect(bookRes.body.booking.totalPrice).toBe(100);

      // Admin raises price to 100
      await request(app)
        .put(`/api/events/${upcomingEvent.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ price: 100 });

      const myBookingsRes = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(myBookingsRes.statusCode).toBe(200);
      expect(myBookingsRes.body.bookings[0].totalPrice).toBe(100);
    });

    it('should reject invalid ticket counts (0, negative, decimal, non-number) without altering seats', async () => {
      const invalidPayloads = [{ tickets: 0 }, { tickets: -2 }, { tickets: 1.5 }, { tickets: '2' }, {}];

      for (const payload of invalidPayloads) {
        const res = await request(app)
          .post(`/api/events/${upcomingEvent.id}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send(payload);
        expect(res.statusCode).toBe(400);
      }

      const dbEvent = await Event.findById(upcomingEvent.id);
      expect(dbEvent.seatsAvailable).toBe(10);
    });

    it('should reject booking when requested tickets exceed seatsAvailable without altering seats', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 11 });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toMatch(/seat|available/i);

      const dbEvent = await Event.findById(upcomingEvent.id);
      expect(dbEvent.seatsAvailable).toBe(10);
    });

    it('should reject booking for a past event without altering seats', async () => {
      const res = await request(app)
        .post(`/api/events/${pastEvent.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toMatch(/past|started/i);

      const dbEvent = await Event.findById(pastEvent.id);
      expect(dbEvent.seatsAvailable).toBe(20);
    });

    it('should return 404 when booking a non-existent event', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .post(`/api/events/${fakeId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(res.statusCode).toBe(404);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('should forbid non-admin users from adding seats', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent.id}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 50 });

      expect(res.statusCode).toBe(403);
    });

    it('should allow admin to add seats and increase seatsAvailable', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent.id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(res.statusCode).toBe(200);
      expect(res.body.event.seatsAvailable).toBe(60);
    });

    it('should reject invalid seat count when adding seats', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEvent.id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: -5 });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('GET /api/bookings/me & POST /api/bookings/:id/cancel', () => {
    let bookingId;

    beforeEach(async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEvent.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 4 });
      bookingId = bookRes.body.booking.id || bookRes.body.booking._id;
    });

    it('should return only the logged-in user bookings with populated event info', async () => {
      await request(app)
        .post(`/api/events/${upcomingEvent.id}/book`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({ tickets: 1 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.bookings).toHaveLength(1);
      expect(res.body.bookings[0].tickets).toBe(4);
      expect(res.body.bookings[0].event.eventCode).toBe('BOOK-101');
    });

    it('should forbid another user (even admin) from cancelling someone else booking', async () => {
      const resOther = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${otherUserToken}`);
      expect(resOther.statusCode).toBe(403);

      const resAdmin = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(resAdmin.statusCode).toBe(403);
    });

    it('should allow owner to cancel booking before event starts and return seats', async () => {
      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(cancelRes.statusCode).toBe(200);
      expect(cancelRes.body.booking.status).toBe('cancelled');

      const dbEvent = await Event.findById(upcomingEvent.id);
      expect(dbEvent.seatsAvailable).toBe(10);
    });

    it('should prevent cancelling the same booking twice and not double-refund seats', async () => {
      await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      const secondCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(secondCancel.statusCode).toBe(400);
      expect(secondCancel.body.message).toMatch(/already cancelled/i);

      const dbEvent = await Event.findById(upcomingEvent.id);
      expect(dbEvent.seatsAvailable).toBe(10);
    });

    it('should prevent cancelling a booking after the event has already started', async () => {
      // Simulate time passing so the event is now in the past
      await Event.findByIdAndUpdate(upcomingEvent.id, { date: pastDate(1) });

      const res = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toMatch(/started|past/i);
    });
  });
});
