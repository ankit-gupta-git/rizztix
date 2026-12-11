const eventService = require('../services/eventService');
const asyncHandler = require('../utils/asyncHandler');

/**
 * POST /api/events (Admin only)
 */
const createEvent = asyncHandler(async (req, res) => {
  const event = await eventService.createEvent(req.body);
  res.status(201).json({ event });
});

/**
 * GET /api/events
 */
const listEvents = asyncHandler(async (req, res) => {
  const includePast = req.user.role === 'admin' && req.query.includePast === 'true';
  const events = await eventService.listEvents({ includePast });
  res.status(200).json({ events });
});

/**
 * GET /api/events/search
 */
const searchEvents = asyncHandler(async (req, res) => {
  const events = await eventService.searchEvents(req.query);
  res.status(200).json({ events });
});

/**
 * PUT /api/events/:id (Admin only)
 */
const updateEvent = asyncHandler(async (req, res) => {
  const event = await eventService.updateEvent(req.params.id, req.body);
  res.status(200).json({ event });
});

/**
 * DELETE /api/events/:id (Admin only)
 */
const deleteEvent = asyncHandler(async (req, res) => {
  await eventService.deleteEvent(req.params.id);
  res.status(200).json({ message: 'Event deleted successfully' });
});

module.exports = {
  createEvent,
  listEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
};
