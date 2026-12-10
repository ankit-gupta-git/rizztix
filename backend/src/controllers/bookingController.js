const bookingService = require('../services/bookingService');

/**
 * POST /api/events/:id/book
 */
async function bookEvent(req, res, next) {
  try {
    const result = await bookingService.bookTickets(req.user._id, req.params.id, req.body.tickets);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/events/:id/add-seats (Admin only)
 */
async function addSeats(req, res, next) {
  try {
    const event = await bookingService.addSeatsToEvent(req.params.id, req.body.seats);
    res.status(200).json({ event });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/bookings/me
 */
async function getMyBookings(req, res, next) {
  try {
    const bookings = await bookingService.getUserBookings(req.user._id);
    res.status(200).json({ bookings });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/bookings/:id/cancel
 */
async function cancelBooking(req, res, next) {
  try {
    const result = await bookingService.cancelBooking(req.user._id, req.params.id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  bookEvent,
  addSeats,
  getMyBookings,
  cancelBooking,
};
