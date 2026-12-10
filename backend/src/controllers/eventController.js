const eventService = require('../services/eventService');

/**
 * POST /api/events (Admin only)
 */
async function createEvent(req, res, next) {
  try {
    const event = await eventService.createEvent(req.body);
    res.status(201).json({ event });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/events
 */
async function listEvents(req, res, next) {
  try {
    const includePast = req.user.role === 'admin' && req.query.includePast === 'true';
    const events = await eventService.listEvents({ includePast });
    res.status(200).json({ events });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/events/search
 */
async function searchEvents(req, res, next) {
  try {
    const events = await eventService.searchEvents(req.query);
    res.status(200).json({ events });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/events/:id (Admin only)
 */
async function updateEvent(req, res, next) {
  try {
    const event = await eventService.updateEvent(req.params.id, req.body);
    res.status(200).json({ event });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/events/:id (Admin only)
 */
async function deleteEvent(req, res, next) {
  try {
    await eventService.deleteEvent(req.params.id);
    res.status(200).json({ message: 'Event deleted successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createEvent,
  listEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
};
