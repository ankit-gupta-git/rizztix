const Event = require('../models/Event');
const AppError = require('../utils/AppError');

/**
 * Escapes special RegExp characters to safely build case-insensitive partial filters.
 * @param {string} value
 * @returns {string}
 */
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Validates and normalizes numeric fields for event creation/update.
 */
function validateEventNumerics({ price, seatsAvailable }) {
  if (price !== undefined) {
    if (typeof price !== 'number' || Number.isNaN(price) || price < 0) {
      throw new AppError('Ticket price must be a non-negative number', 400);
    }
  }
  if (seatsAvailable !== undefined) {
    if (!Number.isInteger(seatsAvailable) || seatsAvailable < 0) {
      throw new AppError('Seats available must be a non-negative whole number', 400);
    }
  }
}

/**
 * Creates a new event while enforcing unique eventCode.
 */
async function createEvent(payload) {
  const { eventCode, name, venue, category, date, price, seatsAvailable, description } = payload;

  if (!eventCode || !name || !venue || !category || !date || price === undefined || seatsAvailable === undefined) {
    throw new AppError(
      'eventCode, name, venue, category, date, price, and seatsAvailable are required',
      400
    );
  }

  validateEventNumerics({ price: Number(price), seatsAvailable: Number(seatsAvailable) });

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new AppError('Invalid event date format', 400);
  }

  const normalizedCode = String(eventCode).trim().toUpperCase();
  const existing = await Event.findOne({ eventCode: normalizedCode });
  if (existing) {
    throw new AppError(`An event with event code "${normalizedCode}" already exists`, 409);
  }

  const event = await Event.create({
    eventCode: normalizedCode,
    name: String(name).trim(),
    venue: String(venue).trim(),
    category: String(category).trim().toLowerCase(),
    date: parsedDate,
    price: Number(price),
    seatsAvailable: Number(seatsAvailable),
    description: description ? String(description).trim() : '',
  });

  return event;
}

/**
 * Lists all upcoming events sorted chronologically, or all events if includePast=true.
 */
async function listEvents({ includePast = false } = {}) {
  const filter = includePast ? {} : { date: { $gt: new Date() } };
  return Event.find(filter).sort({ date: 1 });
}

/**
 * Searches events by name, venue, category, general keyword, date range, and price range.
 */
async function searchEvents(query = {}) {
  const {
    name,
    venue,
    category,
    q,
    startDate,
    endDate,
    minPrice,
    maxPrice,
    includePast,
  } = query;

  const filter = {};

  if (includePast !== 'true') {
    filter.date = { $gt: new Date() };
  }

  if (name && String(name).trim()) {
    filter.name = { $regex: escapeRegex(String(name).trim()), $options: 'i' };
  }

  if (venue && String(venue).trim()) {
    filter.venue = { $regex: escapeRegex(String(venue).trim()), $options: 'i' };
  }

  if (category && String(category).trim()) {
    filter.category = String(category).trim().toLowerCase();
  }

  if (q && String(q).trim()) {
    const regex = { $regex: escapeRegex(String(q).trim()), $options: 'i' };
    filter.$or = [{ name: regex }, { venue: regex }, { eventCode: regex }, { category: regex }];
  }

  if (startDate || endDate) {
    filter.date = filter.date || {};
    if (startDate) {
      const start = new Date(startDate);
      if (Number.isNaN(start.getTime())) {
        throw new AppError('Invalid startDate parameter', 400);
      }
      // Keep upcoming constraint if applicable
      filter.date.$gte = filter.date.$gt && start < filter.date.$gt ? filter.date.$gt : start;
      delete filter.date.$gt;
    }
    if (endDate) {
      const end = new Date(endDate);
      if (Number.isNaN(end.getTime())) {
        throw new AppError('Invalid endDate parameter', 400);
      }
      filter.date.$lte = end;
    }
  }

  if (minPrice !== undefined && minPrice !== '') {
    const min = Number(minPrice);
    if (Number.isNaN(min) || min < 0) {
      throw new AppError('Invalid minPrice parameter', 400);
    }
    filter.price = { ...filter.price, $gte: min };
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    const max = Number(maxPrice);
    if (Number.isNaN(max) || max < 0) {
      throw new AppError('Invalid maxPrice parameter', 400);
    }
    filter.price = { ...filter.price, $lte: max };
  }

  return Event.find(filter).sort({ date: 1 });
}

/**
 * Updates an event by ID while ensuring eventCode remains unique across other events.
 */
async function updateEvent(eventId, updates) {
  const event = await Event.findById(eventId);
  if (!event) {
    throw new AppError('Event not found', 404);
  }

  if (updates.price !== undefined || updates.seatsAvailable !== undefined) {
    validateEventNumerics({
      price: updates.price !== undefined ? Number(updates.price) : undefined,
      seatsAvailable:
        updates.seatsAvailable !== undefined ? Number(updates.seatsAvailable) : undefined,
    });
  }

  if (updates.eventCode !== undefined) {
    const normalizedCode = String(updates.eventCode).trim().toUpperCase();
    if (!normalizedCode) {
      throw new AppError('Event code cannot be empty', 400);
    }
    const conflict = await Event.findOne({
      eventCode: normalizedCode,
      _id: { $ne: eventId },
    });
    if (conflict) {
      throw new AppError(`An event with event code "${normalizedCode}" already exists`, 409);
    }
    event.eventCode = normalizedCode;
  }

  if (updates.name !== undefined) event.name = String(updates.name).trim();
  if (updates.venue !== undefined) event.venue = String(updates.venue).trim();
  if (updates.category !== undefined) event.category = String(updates.category).trim().toLowerCase();
  if (updates.description !== undefined) event.description = String(updates.description).trim();
  if (updates.price !== undefined) event.price = Number(updates.price);
  if (updates.seatsAvailable !== undefined) event.seatsAvailable = Number(updates.seatsAvailable);
  if (updates.date !== undefined) {
    const parsedDate = new Date(updates.date);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new AppError('Invalid event date format', 400);
    }
    event.date = parsedDate;
  }

  await event.save();
  return event;
}

/**
 * Deletes an event by ID.
 */
async function deleteEvent(eventId) {
  const deleted = await Event.findByIdAndDelete(eventId);
  if (!deleted) {
    throw new AppError('Event not found', 404);
  }
  return deleted;
}

module.exports = {
  createEvent,
  listEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
};
