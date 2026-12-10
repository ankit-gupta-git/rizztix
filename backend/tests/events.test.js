const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');

async function createAuthUsers() {
  const adminRes = await request(app).post('/api/auth/register').send({
    name: 'Event Admin',
    email: 'admin@events.com',
    password: 'Password123!',
    role: 'admin',
    adminSecret: process.env.ADMIN_REGISTRATION_SECRET,
  });

  const userRes = await request(app).post('/api/auth/register').send({
    name: 'Regular User',
    email: 'user@events.com',
    password: 'Password123!',
  });

  return {
    adminToken: adminRes.body.token,
    userToken: userRes.body.token,
  };
}

function futureDate(daysFromNow = 10) {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
}

function pastDate(daysAgo = 5) {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}

describe('Events API (/api/events)', () => {
  let adminToken;
  let userToken;

  beforeEach(async () => {
    const tokens = await createAuthUsers();
    adminToken = tokens.adminToken;
    userToken = tokens.userToken;
  });

  describe('Authentication & Authorization', () => {
    it('should reject unauthenticated access to GET /api/events', async () => {
      const res = await request(app).get('/api/events');
      expect(res.statusCode).toBe(401);
    });

    it('should reject unauthenticated access to GET /api/events/search', async () => {
      const res = await request(app).get('/api/events/search?name=rock');
      expect(res.statusCode).toBe(401);
    });

    it('should forbid non-admin users from creating an event', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          eventCode: 'EVT-100',
          name: 'Rock Night',
          venue: 'Main Arena',
          category: 'concert',
          date: futureDate(5),
          price: 50,
          seatsAvailable: 100,
        });

      expect(res.statusCode).toBe(403);
    });
  });

  describe('POST /api/events', () => {
    it('should allow admin to create a new event', async () => {
      const eventPayload = {
        eventCode: 'EVT-101',
        name: 'Summer Jazz Festival',
        venue: 'Blue Note Hall',
        category: 'concert',
        date: futureDate(15),
        price: 75,
        seatsAvailable: 200,
      };

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(eventPayload);

      expect(res.statusCode).toBe(201);
      expect(res.body.event).toMatchObject({
        eventCode: 'EVT-101',
        name: 'Summer Jazz Festival',
        venue: 'Blue Note Hall',
        category: 'concert',
        price: 75,
        seatsAvailable: 200,
      });
      expect(res.body.event.id || res.body.event._id).toBeDefined();
    });

    it('should reject duplicate eventCode (case-insensitive) with 409', async () => {
      const payload = {
        eventCode: 'CONF-2026',
        name: 'Tech Summit',
        venue: 'Convention Center',
        category: 'conference',
        date: futureDate(20),
        price: 150,
        seatsAvailable: 300,
      };

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      const dupRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          ...payload,
          eventCode: 'conf-2026',
          name: 'Another Summit',
        });

      expect(dupRes.statusCode).toBe(409);
      expect(dupRes.body.message).toMatch(/event code/i);
    });

    it('should reject negative price or non-integer seatsAvailable', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'BAD-01',
          name: 'Invalid Event',
          venue: 'Nowhere',
          category: 'sports',
          date: futureDate(5),
          price: -10,
          seatsAvailable: 12.5,
        });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('GET /api/events', () => {
    it('should return only upcoming events sorted by date ascending', async () => {
      // Create a past event and two upcoming events
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'PAST-01',
          name: 'Past Gala',
          venue: 'Old Hall',
          category: 'theatre',
          date: pastDate(3),
          price: 40,
          seatsAvailable: 50,
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'UP-LATER',
          name: 'Later Show',
          venue: 'Grand Theatre',
          category: 'theatre',
          date: futureDate(20),
          price: 80,
          seatsAvailable: 120,
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'UP-SOON',
          name: 'Soon Concert',
          venue: 'City Arena',
          category: 'concert',
          date: futureDate(5),
          price: 60,
          seatsAvailable: 90,
        });

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.events).toHaveLength(2);
      expect(res.body.events[0].eventCode).toBe('UP-SOON');
      expect(res.body.events[1].eventCode).toBe('UP-LATER');
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      const events = [
        {
          eventCode: 'SRCH-01',
          name: 'Indie Rock Live',
          venue: 'Madison Square',
          category: 'concert',
          date: futureDate(5),
          price: 50,
          seatsAvailable: 100,
        },
        {
          eventCode: 'SRCH-02',
          name: 'AI & Cloud Conference',
          venue: 'Tech Hub',
          category: 'conference',
          date: futureDate(15),
          price: 200,
          seatsAvailable: 250,
        },
        {
          eventCode: 'SRCH-03',
          name: 'Championship Finals',
          venue: 'National Stadium',
          category: 'sports',
          date: futureDate(30),
          price: 120,
          seatsAvailable: 500,
        },
      ];

      for (const ev of events) {
        await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(ev);
      }
    });

    it('should filter events by name and venue (case-insensitive)', async () => {
      const byName = await request(app)
        .get('/api/events/search?name=indie')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byName.statusCode).toBe(200);
      expect(byName.body.events).toHaveLength(1);
      expect(byName.body.events[0].eventCode).toBe('SRCH-01');

      const byVenue = await request(app)
        .get('/api/events/search?venue=stadium')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byVenue.statusCode).toBe(200);
      expect(byVenue.body.events).toHaveLength(1);
      expect(byVenue.body.events[0].eventCode).toBe('SRCH-03');
    });

    it('should filter events by category and price range', async () => {
      const res = await request(app)
        .get('/api/events/search?category=conference&minPrice=100&maxPrice=250')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].eventCode).toBe('SRCH-02');
    });

    it('should filter events by date range', async () => {
      const startDate = futureDate(10);
      const endDate = futureDate(20);

      const res = await request(app)
        .get(`/api/events/search?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].eventCode).toBe('SRCH-02');
    });
  });

  describe('PUT /api/events/:id & DELETE /api/events/:id', () => {
    let event1Id;
    let event2Id;

    beforeEach(async () => {
      const res1 = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'UPD-01',
          name: 'Original Name',
          venue: 'Hall A',
          category: 'theatre',
          date: futureDate(10),
          price: 45,
          seatsAvailable: 80,
        });
      event1Id = res1.body.event.id || res1.body.event._id;

      const res2 = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'UPD-02',
          name: 'Second Event',
          venue: 'Hall B',
          category: 'concert',
          date: futureDate(12),
          price: 55,
          seatsAvailable: 90,
        });
      event2Id = res2.body.event.id || res2.body.event._id;
    });

    it('should forbid non-admin from updating or deleting an event', async () => {
      const putRes = await request(app)
        .put(`/api/events/${event1Id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Hacked Name' });
      expect(putRes.statusCode).toBe(403);

      const delRes = await request(app)
        .delete(`/api/events/${event1Id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(delRes.statusCode).toBe(403);
    });

    it('should allow admin to update event details while keeping its own eventCode', async () => {
      const res = await request(app)
        .put(`/api/events/${event1Id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'UPD-01',
          name: 'Updated Theatre Show',
          price: 65,
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.event.name).toBe('Updated Theatre Show');
      expect(res.body.event.price).toBe(65);
    });

    it('should reject updating eventCode to another existing event code', async () => {
      const res = await request(app)
        .put(`/api/events/${event1Id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'UPD-02',
        });

      expect(res.statusCode).toBe(409);
      expect(res.body.message).toMatch(/event code/i);
    });

    it('should allow admin to delete an event and return 404 for unknown ID', async () => {
      const delRes = await request(app)
        .delete(`/api/events/${event1Id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(delRes.statusCode).toBe(200);

      const fakeId = new mongoose.Types.ObjectId().toString();
      const notFoundRes = await request(app)
        .delete(`/api/events/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(notFoundRes.statusCode).toBe(404);
    });
  });
});
