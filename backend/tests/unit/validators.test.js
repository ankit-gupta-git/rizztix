const mongoose = require('mongoose');
const AppError = require('../../src/utils/AppError');
const {
  assertValidObjectId,
  assertPositiveWholeNumber,
  escapeRegex,
  parseOptionalNonNegativeNumber,
  parseOptionalDate,
} = require('../../src/utils/validators');

describe('validators utility unit tests', () => {
  describe('assertValidObjectId', () => {
    it('passes for a valid MongoDB ObjectId', () => {
      const id = new mongoose.Types.ObjectId().toString();
      expect(() => assertValidObjectId(id, 'event ID')).not.toThrow();
    });

    it('throws 400 AppError for invalid ObjectId values', () => {
      expect(() => assertValidObjectId('not-an-id', 'event ID')).toThrow(AppError);
      try {
        assertValidObjectId('123', 'booking ID');
      } catch (err) {
        expect(err.statusCode).toBe(400);
        expect(err.message).toMatch(/Invalid booking ID/);
      }
    });
  });

  describe('assertPositiveWholeNumber', () => {
    it('passes for positive integers', () => {
      expect(() => assertPositiveWholeNumber(1, 'tickets')).not.toThrow();
      expect(() => assertPositiveWholeNumber(50, 'seats')).not.toThrow();
    });

    it('rejects zero, negative, decimal, and non-numeric values', () => {
      for (const bad of [0, -1, 1.5, '2', null, undefined, NaN]) {
        expect(() => assertPositiveWholeNumber(bad, 'tickets')).toThrow(AppError);
      }
    });
  });

  describe('escapeRegex', () => {
    it('escapes regex metacharacters safely', () => {
      expect(escapeRegex('rock+roll (live)? [2026].*$')).toBe(
        'rock\\+roll \\(live\\)\\? \\[2026\\]\\.\\*\\$'
      );
    });
  });

  describe('parseOptionalNonNegativeNumber', () => {
    it('returns undefined when raw value is undefined or empty string', () => {
      expect(parseOptionalNonNegativeNumber(undefined, 'minPrice')).toBeUndefined();
      expect(parseOptionalNonNegativeNumber('', 'minPrice')).toBeUndefined();
    });

    it('parses valid non-negative numbers including zero', () => {
      expect(parseOptionalNonNegativeNumber('0', 'minPrice')).toBe(0);
      expect(parseOptionalNonNegativeNumber('49.99', 'maxPrice')).toBe(49.99);
    });

    it('throws 400 AppError for negative or NaN values', () => {
      expect(() => parseOptionalNonNegativeNumber('-5', 'minPrice')).toThrow(AppError);
      expect(() => parseOptionalNonNegativeNumber('abc', 'maxPrice')).toThrow(AppError);
    });
  });

  describe('parseOptionalDate', () => {
    it('returns undefined when raw value is undefined or empty string', () => {
      expect(parseOptionalDate(undefined, 'startDate')).toBeUndefined();
      expect(parseOptionalDate('', 'endDate')).toBeUndefined();
    });

    it('parses valid ISO date strings into Date instances', () => {
      const parsed = parseOptionalDate('2027-01-15T10:00:00.000Z', 'startDate');
      expect(parsed).toBeInstanceOf(Date);
      expect(parsed.toISOString()).toBe('2027-01-15T10:00:00.000Z');
    });

    it('throws 400 AppError for invalid date strings', () => {
      expect(() => parseOptionalDate('not-a-date', 'endDate')).toThrow(AppError);
    });
  });
});
