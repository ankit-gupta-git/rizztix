const mongoose = require('mongoose');
const AppError = require('./AppError');

/**
 * Ensures a string is a valid MongoDB ObjectId.
 * @param {string} id
 * @param {string} label
 */
function assertValidObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}: ${id}`, 400);
  }
}

/**
 * Ensures a value is a whole number >= 1.
 * @param {unknown} value
 * @param {string} fieldName
 */
function assertPositiveWholeNumber(value, fieldName) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    throw new AppError(`${fieldName} must be a whole number of at least 1`, 400);
  }
}

/**
 * Ensures a numeric value is >= 0.
 * @param {unknown} value
 * @param {string} label
 */
function assertNonNegativeNumber(value, label) {
  if (typeof value !== 'number' || Number.isNaN(value) || value < 0) {
    throw new AppError(`${label} must be a non-negative number`, 400);
  }
}

/**
 * Ensures a value is a whole number >= 0.
 * @param {unknown} value
 * @param {string} label
 */
function assertNonNegativeWholeNumber(value, label) {
  if (!Number.isInteger(value) || value < 0) {
    throw new AppError(`${label} must be a non-negative whole number`, 400);
  }
}

/**
 * Escapes special RegExp characters for safe case-insensitive regex queries.
 * @param {string} value
 * @returns {string}
 */
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Parses an optional non-negative number query parameter.
 * @param {unknown} raw
 * @param {string} paramName
 * @returns {number | undefined}
 */
function parseOptionalNonNegativeNumber(raw, paramName) {
  if (raw === undefined || raw === '') return undefined;
  const parsed = Number(raw);
  if (Number.isNaN(parsed) || parsed < 0) {
    throw new AppError(`Invalid ${paramName} parameter`, 400);
  }
  return parsed;
}

/**
 * Parses an optional date query parameter.
 * @param {unknown} raw
 * @param {string} paramName
 * @returns {Date | undefined}
 */
function parseOptionalDate(raw, paramName) {
  if (raw === undefined || raw === '') return undefined;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError(`Invalid ${paramName} parameter`, 400);
  }
  return parsed;
}

module.exports = {
  assertValidObjectId,
  assertPositiveWholeNumber,
  assertNonNegativeNumber,
  assertNonNegativeWholeNumber,
  escapeRegex,
  parseOptionalNonNegativeNumber,
  parseOptionalDate,
};
