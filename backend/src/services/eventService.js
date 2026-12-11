const Event = require('../models/Event');
const AppError = require('../utils/AppError');
const {
  assertValidObjectId,
  assertNonNegativeNumber,
  assertNonNegativeWholeNumber,
  escapeRegex,
  parseOptionalNonNegativeNumber,
  parseOptionalDate,
} = require('../utils/validators');

/**
 * Validates numeric event attributes (price and seatsAvailable).
 */
function validateEventNumerics({ price, seatsAvailable }) {
  if (price !== undefined) {
    assertNonNegativeNumber(price, 'Ticket price');
  }
  if (seatsAvailable !== undefined) {
    assertNonNegativeWholeNumber(seatsAvailable, 'Seats available');
  }
}

/**
 * Ensures no other event uses the same eventCode.
 */
async function ensureUniqueEventCode(normalizedCode, excludeEventId = null) {
  const query = { eventCode: normalizedCode };
  if (excludeEventId) {
    query._id = { $ne: excludeEventId };
  }
  const existing = await Event.findOne(query);
  if (existing) {
    throw new AppError(`An event with event code "${normalizedCode}" already exists`, 409);
  }
}

/**
 * Builds a validated MongoDB filter object from search query parameters.
 * @param {object} query
 * @returns {object}
 */
function buildEventSearchFilter(query = {}) {
  const { name, venue, category, q, startDate, endDate, minPrice, maxPrice, includePast } = query;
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

  const parsedStart = parseOptionalDate(startDate, 'startDate');
  const parsedEnd = parseOptionalDate(endDate, 'endDate');
  if (parsedStart && parsedEnd && parsedStart > parsedEnd) {
    throw new AppError('startDate cannot be after endDate', 400);
  }
  if (parsedStart || parsedEnd) {
    filter.date = filter.date || {};
    if (parsedStart) {
      filter.date.$gte = filter.date.$gt && parsedStart < filter.date.$gt ? filter.date.$gt : parsedStart;
      delete filter.date.$gt;
    }
    if (parsedEnd) {
      filter.date.$lte = parsedEnd;
    }
  }

  const parsedMin = parseOptionalNonNegativeNumber(minPrice, 'minPrice');
  const parsedMax = parseOptionalNonNegativeNumber(maxPrice, 'maxPrice');
  if (parsedMin !== undefined && parsedMax !== undefined && parsedMin > parsedMax) {
    throw new AppError('minPrice cannot exceed maxPrice', 400);
  }
  if (parsedMin !== undefined) {
    filter.price = { ...filter.price, $gte: parsedMin };
  }
  if (parsedMax !== undefined) {
    filter.price = { ...filter.price, $lte: parsedMax };
  }

  return filter;
}

/**
 * Creates a new event while enforcing unique eventCode.
 */
async function createEvent(payload) {
  const { eventCode, name, venue, category, date, price, seatsAvailable, description } = payload;

  if (
    !eventCode ||
    !name ||
    !venue ||
    !category ||
    !date ||
    price === undefined ||
    seatsAvailable === undefined
  ) {
    throw new AppError(
      'eventCode, name, venue, category, date, price, and seatsAvailable are required',
      400
    );
  }

  validateEventNumerics({ price: Number(price), seatsAvailable: Number(seatsAvailable) });

  const parsedDate = parseOptionalDate(date, 'event date');
  const normalizedCode = String(eventCode).trim().toUpperCase();
  await ensureUniqueEventCode(normalizedCode);

  return Event.create({
    eventCode: normalizedCode,
    name: String(name).trim(),
    venue: String(venue).trim(),
    category: String(category).trim().toLowerCase(),
    date: parsedDate,
    price: Number(price),
    seatsAvailable: Number(seatsAvailable),
    description: description ? String(description).trim() : '',
  });
}

/**
 * Lists all upcoming events sorted chronologically, or all events if includePast=true.
 */
async function listEvents({ includePast = false } = {}) {
  const filter = includePast ? {} : { date: { $gt: new Date() } };
  return Event.find(filter).sort({ date: 1 });
}

/**
 * Searches events by name, venue, category, keyword, date range, and price range.
 */
async function searchEvents(query = {}) {
  const filter = buildEventSearchFilter(query);
  return Event.find(filter).sort({ date: 1 });
}

/**
 * Updates an event by ID while ensuring eventCode remains unique across other events.
 */
async function updateEvent(eventId, updates) {
  assertValidObjectId(eventId, 'event ID');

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
    await ensureUniqueEventCode(normalizedCode, eventId);
    event.eventCode = normalizedCode;
  }

  if (updates.name !== undefined) event.name = String(updates.name).trim();
  if (updates.venue !== undefined) event.venue = String(updates.venue).trim();
  if (updates.category !== undefined) event.category = String(updates.category).trim().toLowerCase();
  if (updates.description !== undefined) event.description = String(updates.description).trim();
  if (updates.price !== undefined) event.price = Number(updates.price);
  if (updates.seatsAvailable !== undefined) event.seatsAvailable = Number(updates.seatsAvailable);
  if (updates.date !== undefined) {
    event.date = parseOptionalDate(updates.date, 'event date');
  }

  await event.save();
  return event;
}

/**
 * Deletes an event by ID.
 */
async function deleteEvent(eventId) {
  assertValidObjectId(eventId, 'event ID');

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
  buildEventSearchFilter,
  updateEvent,
  deleteEvent,
};
