const Booking = require('../../src/models/Booking');
const Event = require('../../src/models/Event');
const User = require('../../src/models/User');
const bookingService = require('../../src/services/bookingService');

describe('bookingService compensating rollback & deleted event edge cases', () => {
  it('rolls back decremented seats if Booking.create throws an unexpected error', async () => {
    const user = await User.create({
      name: 'Rollback Tester',
      email: 'rollback@rizztix.com',
      password: 'Password123!',
    });
    const event = await Event.create({
      eventCode: 'RB-01',
      name: 'Rollback Concert',
      venue: 'Test Arena',
      category: 'concert',
      date: new Date(Date.now() + 5 * 86400000),
      price: 50,
      seatsAvailable: 10,
    });

    const spy = jest.spyOn(Booking, 'create').mockRejectedValueOnce(new Error('DB write failure'));

    await expect(bookingService.bookTickets(user._id, event._id.toString(), 4)).rejects.toThrow(
      'DB write failure'
    );

    spy.mockRestore();

    const refreshed = await Event.findById(event._id);
    expect(refreshed.seatsAvailable).toBe(10);
  });

  it('throws 404 when cancelling a booking whose event was deleted', async () => {
    const user = await User.create({
      name: 'Orphan Tester',
      email: 'orphan@rizztix.com',
      password: 'Password123!',
    });
    const event = await Event.create({
      eventCode: 'ORPH-01',
      name: 'Soon Deleted Event',
      venue: 'Test Hall',
      category: 'theatre',
      date: new Date(Date.now() + 5 * 86400000),
      price: 40,
      seatsAvailable: 20,
    });

    const { booking } = await bookingService.bookTickets(user._id, event._id.toString(), 2);
    await Event.findByIdAndDelete(event._id);

    await expect(
      bookingService.cancelBooking(user._id, booking._id.toString())
    ).rejects.toMatchObject({
      statusCode: 404,
      message: expect.stringMatching(/associated event not found/i),
    });
  });
});
