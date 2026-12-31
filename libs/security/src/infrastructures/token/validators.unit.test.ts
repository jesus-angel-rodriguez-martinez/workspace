import { describe, expect, it } from '@jest/globals';
import { AggregateTokenConfigurationError, type ITokenServiceConfiguration } from '@domains/token';
import { TokenValidator } from '@infrastructures/token';

describe('TokenValidator', () => {
  const configuration = {
    algorithm: 'HS256',
    expiresIn: 3_600,
    secret: 'fake-secret-value-used-for-unit-testing',
    type: 'access'
  } satisfies ITokenServiceConfiguration;

  const tokenValidator = new TokenValidator();

  describe('validate', () => {
    it('accepts the minimum expiration and secret length', () => {
      const validConfiguration = { ...configuration, expiresIn: 60, secret: 'x'.repeat(32) };

      expect(() => tokenValidator.validate(validConfiguration)).not.toThrow();
    });

    it('throws an AggregateTokenConfigurationError when the expiration is below the minimum seconds', () => {
      const invalidConfiguration = { ...configuration, expiresIn: 59 };

      expect(() => tokenValidator.validate(invalidConfiguration)).toThrow(AggregateTokenConfigurationError);
      expect(() => tokenValidator.validate(invalidConfiguration)).toThrow('TOKEN.EXPIRES_IN_OUT_OF_RANGE');
    });

    it('accepts the maximum expiration', () => {
      const validConfiguration = { ...configuration, expiresIn: 2_592_000 };

      expect(() => tokenValidator.validate(validConfiguration)).not.toThrow();
    });

    it('throws an AggregateTokenConfigurationError when the expiration is above the maximum seconds', () => {
      const invalidConfiguration = { ...configuration, expiresIn: 2_592_001 };

      expect(() => tokenValidator.validate(invalidConfiguration)).toThrow(AggregateTokenConfigurationError);
      expect(() => tokenValidator.validate(invalidConfiguration)).toThrow('TOKEN.EXPIRES_IN_OUT_OF_RANGE');
    });

    it('throws an AggregateTokenConfigurationError when the expiration is not a number', () => {
      const invalidConfiguration = { ...configuration, expiresIn: NaN };

      expect(() => tokenValidator.validate(invalidConfiguration)).toThrow(AggregateTokenConfigurationError);
      expect(() => tokenValidator.validate(invalidConfiguration)).toThrow('TOKEN.EXPIRES_IN_INVALID_TYPE');
    });

    it('throws an AggregateTokenConfigurationError when the expiration is not an integer', () => {
      const invalidConfiguration = { ...configuration, expiresIn: 900.5 };

      expect(() => tokenValidator.validate(invalidConfiguration)).toThrow(AggregateTokenConfigurationError);
      expect(() => tokenValidator.validate(invalidConfiguration)).toThrow('TOKEN.EXPIRES_IN_INVALID_TYPE');
    });

    it('throws an AggregateTokenConfigurationError when the secret is shorter than the minimum length', () => {
      const invalidConfiguration = { ...configuration, secret: 'x'.repeat(31) };

      expect(() => tokenValidator.validate(invalidConfiguration)).toThrow(AggregateTokenConfigurationError);
      expect(() => tokenValidator.validate(invalidConfiguration)).toThrow('TOKEN.WEAK_SECRET');
    });

    it('throws an AggregateTokenConfigurationError when the secret is blank', () => {
      const invalidConfiguration = { ...configuration, secret: ' '.repeat(32) };

      expect(() => tokenValidator.validate(invalidConfiguration)).toThrow(AggregateTokenConfigurationError);
      expect(() => tokenValidator.validate(invalidConfiguration)).toThrow('TOKEN.WEAK_SECRET');
    });

    it('aggregates every configuration error when multiple values are invalid', () => {
      const invalidConfiguration = { ...configuration, expiresIn: 0, secret: '' };

      expect(() => tokenValidator.validate(invalidConfiguration)).toThrow(AggregateTokenConfigurationError);
      expect(() => tokenValidator.validate(invalidConfiguration)).toThrow('TOKEN.EXPIRES_IN_OUT_OF_RANGE');
      expect(() => tokenValidator.validate(invalidConfiguration)).toThrow('TOKEN.WEAK_SECRET');
    });
  });
});
