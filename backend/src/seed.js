const { connectDB, disconnectDB } = require('./config/db');
const env = require('./config/env');
const User = require('./models/User');
const Event = require('./models/Event');

function daysFromNow(days, hour = 19) {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  date.setHours(hour, 0, 0, 0);
  return date;
}

async function seedDatabase() {
  await connectDB(env.mongoUri);

  console.log('Seeding EventPulse database...');

  const adminEmail = 'admin@eventpulse.com';
  const userEmail = 'user@eventpulse.com';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'EventPulse Admin',
      email: adminEmail,
      password: 'AdminPassword123!',
      role: 'admin',
    });
    console.log('Created admin user:', adminEmail);
  }

  let demoUser = await User.findOne({ email: userEmail });
  if (!demoUser) {
    demoUser = await User.create({
      name: 'Ankit Demo User',
      email: userEmail,
      password: 'UserPassword123!',
      role: 'user',
    });
    console.log('Created demo user:', userEmail);
  }

  const sampleEvents = [
    {
      eventCode: 'CON-2026-01',
      name: 'Midnight Synthwave Live',
      venue: 'Neon Skyline Arena, Bengaluru',
      category: 'concert',
      date: daysFromNow(5, 20),
      price: 49,
      seatsAvailable: 120,
      description: 'An electrifying evening of live synthwave, laser visuals, and guest DJs.',
    },
    {
      eventCode: 'TECH-2026-02',
      name: 'Cloud & AI Engineering Summit',
      venue: 'Grand Convention Hall, Hyderabad',
      category: 'conference',
      date: daysFromNow(12, 9),
      price: 149,
      seatsAvailable: 250,
      description: 'Full-day engineering summit covering distributed systems, TDD, and generative AI.',
    },
    {
      eventCode: 'SPT-2026-03',
      name: 'Premier League Championship Finals',
      venue: 'National Sports Stadium, Mumbai',
      category: 'sports',
      date: daysFromNow(18, 18),
      price: 85,
      seatsAvailable: 40,
      description: 'High-stakes championship finale under the floodlights.',
    },
    {
      eventCode: 'THT-2026-04',
      name: 'The Glass Orchestra',
      venue: 'Royal Opera Theatre, Delhi',
      category: 'theatre',
      date: daysFromNow(24, 19),
      price: 65,
      seatsAvailable: 0,
      description: 'Award-winning theatrical drama with live acoustic ensemble.',
    },
    {
      eventCode: 'WRK-2026-05',
      name: 'Full-Stack TDD Craftsmanship Workshop',
      venue: 'Incubyte Innovation Hub, Pune',
      category: 'conference',
      date: daysFromNow(30, 10),
      price: 25,
      seatsAvailable: 35,
      description: 'Hands-on workshop practicing Red-Green-Refactor in modern web stacks.',
    },
  ];

  for (const eventData of sampleEvents) {
    await Event.findOneAndUpdate(
      { eventCode: eventData.eventCode },
      { $setOnInsert: eventData },
      { upsert: true, new: true }
    );
  }

  console.log('Seeded sample events successfully.');
  await disconnectDB();
}

seedDatabase().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
