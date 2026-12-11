const request = require('supertest');
const app = require('../src/app');
const Event = require('../src/models/Event');

function futureDate(daysFromNow = 10) {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
}

describe('Edge Cases, Concurrency & Health Checks', () => {
  it('GET /api/health should return 200 ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('should return 404 for unknown API routes', async () => {
    const res = await request(app).get('/api/unknown-endpoint');
    expect(res.statusCode).toBe(404);
    expect(res.body.message).toMatch(/route not found/i);
  });

  it('should handle invalid ObjectId gracefully with 400', async () => {
    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Tester',
      email: 'tester@edge.com',
      password: 'Password123!',
    });

    const res = await request(app)
      .post('/api/events/not-a-valid-object-id/book')
      .set('Authorization', `Bearer ${userRes.body.token}`)
      .send({ tickets: 1 });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/invalid/i);
  });

  it('should reject invalid search query parameters with 400', async () => {
    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Search Tester',
      email: 'search@edge.com',
      password: 'Password123!',
    });

    const badPrice = await request(app)
      .get('/api/events/search?minPrice=-10')
      .set('Authorization', `Bearer ${userRes.body.token}`);
    expect(badPrice.statusCode).toBe(400);

    const badDate = await request(app)
      .get('/api/events/search?startDate=not-a-date')
      .set('Authorization', `Bearer ${userRes.body.token}`);
    expect(badDate.statusCode).toBe(400);
  });

  it('should prevent overbooking under concurrent booking requests', async () => {
    const adminRes = await request(app).post('/api/auth/register').send({
      name: 'Admin',
      email: 'admin@concurrent.com',
      password: 'Password123!',
      role: 'admin',
      adminSecret: process.env.ADMIN_REGISTRATION_SECRET,
    });
    const user1Res = await request(app).post('/api/auth/register').send({
      name: 'User 1',
      email: 'u1@concurrent.com',
      password: 'Password123!',
    });
    const user2Res = await request(app).post('/api/auth/register').send({
      name: 'User 2',
      email: 'u2@concurrent.com',
      password: 'Password123!',
    });

    const eventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminRes.body.token}`)
      .send({
        eventCode: 'CONC-01',
        name: 'Limited VIP Gala',
        venue: 'Skyline Lounge',
        category: 'concert',
        date: futureDate(5),
        price: 100,
        seatsAvailable: 10,
      });

    const eventId = eventRes.body.event.id;

    // Two concurrent requests for 6 seats each on a 10-seat event
    const [res1, res2] = await Promise.all([
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${user1Res.body.token}`)
        .send({ tickets: 6 }),
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${user2Res.body.token}`)
        .send({ tickets: 6 }),
    ]);

    const statuses = [res1.statusCode, res2.statusCode].sort();
    expect(statuses).toEqual([201, 400]);

    const dbEvent = await Event.findById(eventId);
    expect(dbEvent.seatsAvailable).toBe(4);
  });

  it('should support general keyword q search and reject inverted price/date ranges with 400', async () => {
    const adminRes = await request(app).post('/api/auth/register').send({
      name: 'Range Admin',
      email: 'rangeadmin@edge.com',
      password: 'Password123!',
      role: 'admin',
      adminSecret: process.env.ADMIN_REGISTRATION_SECRET,
    });

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminRes.body.token}`)
      .send({
        eventCode: 'KW-2027',
        name: 'Quantum Systems Summit',
        venue: 'Hyderabad Convention Center',
        category: 'conference',
        date: futureDate(10),
        price: 100,
        seatsAvailable: 50,
      });

    const keywordRes = await request(app)
      .get('/api/events/search?q=Quantum')
      .set('Authorization', `Bearer ${adminRes.body.token}`);
    expect(keywordRes.statusCode).toBe(200);
    expect(keywordRes.body.events).toHaveLength(1);

    const invertedPrice = await request(app)
      .get('/api/events/search?minPrice=200&maxPrice=50')
      .set('Authorization', `Bearer ${adminRes.body.token}`);
    expect(invertedPrice.statusCode).toBe(400);
    expect(invertedPrice.body.message).toMatch(/minPrice/i);

    const invertedDates = await request(app)
      .get(
        `/api/events/search?startDate=${encodeURIComponent(futureDate(20))}&endDate=${encodeURIComponent(futureDate(5))}`
      )
      .set('Authorization', `Bearer ${adminRes.body.token}`);
    expect(invertedDates.statusCode).toBe(400);
    expect(invertedDates.body.message).toMatch(/startDate/i);
  });

  it('should allow admin to list past events via includePast=true while hiding past events from regular users', async () => {
    const adminRes = await request(app).post('/api/auth/register').send({
      name: 'Past Admin',
      email: 'pastadmin@edge.com',
      password: 'Password123!',
      role: 'admin',
      adminSecret: process.env.ADMIN_REGISTRATION_SECRET,
    });
    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Regular Viewer',
      email: 'viewer@edge.com',
      password: 'Password123!',
    });

    await Event.create({
      eventCode: 'OLD-01',
      name: 'Past Gala',
      venue: 'Old Hall',
      category: 'theatre',
      date: new Date(Date.now() - 86400000),
      price: 25,
      seatsAvailable: 10,
    });

    const adminView = await request(app)
      .get('/api/events?includePast=true')
      .set('Authorization', `Bearer ${adminRes.body.token}`);
    expect(adminView.statusCode).toBe(200);
    expect(adminView.body.events).toHaveLength(1);

    const userView = await request(app)
      .get('/api/events?includePast=true')
      .set('Authorization', `Bearer ${userRes.body.token}`);
    expect(userView.statusCode).toBe(200);
    expect(userView.body.events).toHaveLength(0);
  });

  it('should reject empty eventCode on PUT /api/events/:id with 400', async () => {
    const adminRes = await request(app).post('/api/auth/register').send({
      name: 'Update Admin',
      email: 'updadmin@edge.com',
      password: 'Password123!',
      role: 'admin',
      adminSecret: process.env.ADMIN_REGISTRATION_SECRET,
    });

    const evRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminRes.body.token}`)
      .send({
        eventCode: 'EMPTY-01',
        name: 'Update Test',
        venue: 'Hall',
        category: 'concert',
        date: futureDate(5),
        price: 30,
        seatsAvailable: 10,
      });

    const badPut = await request(app)
      .put(`/api/events/${evRes.body.event.id}`)
      .set('Authorization', `Bearer ${adminRes.body.token}`)
      .send({ eventCode: '   ' });

    expect(badPut.statusCode).toBe(400);
  });
});
