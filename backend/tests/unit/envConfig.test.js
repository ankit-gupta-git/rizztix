const { assertSecureProductionConfig } = require('../../src/config/env');

describe('env configuration security unit tests', () => {
  it('throws in production when JWT_SECRET is missing or uses the dev default', () => {
    expect(() =>
      assertSecureProductionConfig({
        nodeEnv: 'production',
        jwtSecret: 'dev_super_secret_jwt_key_event_booking_2026',
      })
    ).toThrow(/JWT_SECRET/i);

    expect(() =>
      assertSecureProductionConfig({
        nodeEnv: 'production',
        jwtSecret: '',
      })
    ).toThrow(/JWT_SECRET/i);
  });

  it('passes in production when a strong custom JWT_SECRET is provided', () => {
    expect(() =>
      assertSecureProductionConfig({
        nodeEnv: 'production',
        jwtSecret: 'a_very_strong_random_production_secret_string',
      })
    ).not.toThrow();
  });
});
