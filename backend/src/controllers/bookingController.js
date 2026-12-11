const bookingService = require('../services/bookingService');
const asyncHandler = require('../utils/asyncHandler');

/**
 * POST /api/events/:id/book
 */
const bookEvent = asyncHandler(async (req, res) => {
  const result = await bookingService.bookTickets(req.user._id, req.params.id, req.body.tickets);
  res.status(201).json(result);
});

/**
 * POST /api/events/:id/add-seats (Admin only)
 */
const addSeats = asyncHandler(async (req, res) => {
  const event = await bookingService.addSeatsToEvent(req.params.id, req.body.seats);
  res.status(200).json({ event });
});

/**
 * GET /api/bookings/me
 */
const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingService.getUserBookings(req.user._id);
  res.status(200).json({ bookings });
});

/**
 * POST /api/bookings/:id/cancel
 */
const cancelBooking = asyncHandler(async (req, res) => {
  const result = await bookingService.cancelBooking(req.user._id, req.params.id);
  res.status(200).json(result);
});

module.exports = {
  bookEvent,
  addSeats,
  getMyBookings,
  cancelBooking,
};
