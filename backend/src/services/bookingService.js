const Booking = require('../models/Booking');
const Event = require('../models/Event');
const AppError = require('../utils/AppError');

/**
 * Validates that a count (tickets or seats) is a positive whole number.
 * @param {unknown} value
 * @param {string} fieldName
 */
function assertPositiveWholeNumber(value, fieldName) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    throw new AppError(`${fieldName} must be a whole number of at least 1`, 400);
  }
}

/**
 * Books tickets for an upcoming event atomically so seatsAvailable never goes negative.
 */
async function bookTickets(userId, eventId, tickets) {
  assertPositiveWholeNumber(tickets, 'tickets');

  const existingEvent = await Event.findById(eventId);
  if (!existingEvent) {
    throw new AppError('Event not found', 404);
  }

  const now = new Date();
  if (new Date(existingEvent.date) <= now) {
    throw new AppError('Cannot book tickets for an event that has already passed or started', 400);
  }

  // Atomic conditional decrement guarantees no overbooking under concurrency
  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      date: { $gt: now },
      seatsAvailable: { $gte: tickets },
    },
    { $inc: { seatsAvailable: -tickets } },
    { new: true }
  );

  if (!updatedEvent) {
    throw new AppError(
      `Insufficient seats available. Requested ${tickets}, available: ${existingEvent.seatsAvailable}`,
      400
    );
  }

  try {
    const totalPrice = Number((updatedEvent.price * tickets).toFixed(2));
    const booking = await Booking.create({
      user: userId,
      event: updatedEvent._id,
      tickets,
      totalPrice,
      bookedAt: new Date(),
      status: 'confirmed',
    });

    await booking.populate('event');
    return { booking, event: updatedEvent };
  } catch (error) {
    // Roll back seat decrement if booking creation fails
    await Event.findByIdAndUpdate(eventId, { $inc: { seatsAvailable: tickets } });
    throw error;
  }
}

/**
 * Adds seats to an existing event (Admin only).
 */
async function addSeatsToEvent(eventId, seats) {
  assertPositiveWholeNumber(seats, 'seats');

  const updatedEvent = await Event.findByIdAndUpdate(
    eventId,
    { $inc: { seatsAvailable: seats } },
    { new: true }
  );

  if (!updatedEvent) {
    throw new AppError('Event not found', 404);
  }

  return updatedEvent;
}

/**
 * Returns all bookings belonging to the specified user, newest first.
 */
async function getUserBookings(userId) {
  return Booking.find({ user: userId }).populate('event').sort({ bookedAt: -1 });
}

/**
 * Cancels a booking owned by userId before the event starts and refunds seats.
 */
async function cancelBooking(userId, bookingId) {
  const existingBooking = await Booking.findById(bookingId);
  if (!existingBooking) {
    throw new AppError('Booking not found', 404);
  }

  if (existingBooking.user.toString() !== userId.toString()) {
    throw new AppError('Forbidden: only the user who made this booking can cancel it', 403);
  }

  if (existingBooking.status === 'cancelled') {
    throw new AppError('Booking is already cancelled', 400);
  }

  const event = await Event.findById(existingBooking.event);
  if (!event) {
    throw new AppError('Associated event not found', 404);
  }

  if (new Date(event.date) <= new Date()) {
    throw new AppError('Cannot cancel a booking after the event has started', 400);
  }

  // Atomic status transition prevents double-cancellation race conditions
  const cancelledBooking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      user: userId,
      status: 'confirmed',
    },
    { status: 'cancelled' },
    { new: true }
  );

  if (!cancelledBooking) {
    throw new AppError('Booking is already cancelled', 400);
  }

  const updatedEvent = await Event.findByIdAndUpdate(
    event._id,
    { $inc: { seatsAvailable: existingBooking.tickets } },
    { new: true }
  );

  await cancelledBooking.populate('event');
  return { booking: cancelledBooking, event: updatedEvent };
}

module.exports = {
  bookTickets,
  addSeatsToEvent,
  getUserBookings,
  cancelBooking,
};
