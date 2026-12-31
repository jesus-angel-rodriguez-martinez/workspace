import { describe, expect, it } from '@jest/globals';
import {
  AggregateCryptographyConfigurationError,
  type ICryptographyServiceConfiguration
} from '@domains/cryptography';
import { CryptographyValidator } from '@infrastructures/cryptography';

describe('CryptographyValidator', () => {
  const configuration = {
    digest: 'sha256',
    iterations: 600_000,
    keyLength: 32,
    saltLength: 16
  } satisfies ICryptographyServiceConfiguration;

  const cryptographyValidator = new CryptographyValidator();

  describe('validate', () => {
    it('throws an AggregateCryptographyConfigurationError when the iterations are below the minimum', () => {
      const invalidConfiguration = { ...configuration, iterations: 599_999 };

      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        AggregateCryptographyConfigurationError
      );
      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        'CRYPTOGRAPHY.ITERATIONS_OUT_OF_RANGE'
      );
    });

    it('throws an AggregateCryptographyConfigurationError when the key length is shorter than required', () => {
      const invalidConfiguration = { ...configuration, keyLength: 0 };

      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        AggregateCryptographyConfigurationError
      );
      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        'CRYPTOGRAPHY.INVALID_KEY_LENGTH'
      );
    });

    it('throws an AggregateCryptographyConfigurationError when the key length is longer than required', () => {
      const invalidConfiguration = { ...configuration, keyLength: 64 };

      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        AggregateCryptographyConfigurationError
      );
      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        'CRYPTOGRAPHY.INVALID_KEY_LENGTH'
      );
    });

    it('throws an AggregateCryptographyConfigurationError when the salt length is below the minimum', () => {
      const invalidConfiguration = { ...configuration, saltLength: 15 };

      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        AggregateCryptographyConfigurationError
      );
      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        'CRYPTOGRAPHY.SALT_LENGTH_OUT_OF_RANGE'
      );
    });

    it('throws an AggregateCryptographyConfigurationError when the iterations are not a number', () => {
      const invalidConfiguration = { ...configuration, iterations: NaN };

      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        AggregateCryptographyConfigurationError
      );
      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        'CRYPTOGRAPHY.ITERATIONS_INVALID_TYPE'
      );
    });

    it('throws an AggregateCryptographyConfigurationError when the iterations are not an integer', () => {
      const invalidConfiguration = { ...configuration, iterations: 600_000.5 };

      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        AggregateCryptographyConfigurationError
      );
      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        'CRYPTOGRAPHY.ITERATIONS_INVALID_TYPE'
      );
    });

    it('throws an AggregateCryptographyConfigurationError when the salt length is not a number', () => {
      const invalidConfiguration = { ...configuration, saltLength: NaN };

      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        AggregateCryptographyConfigurationError
      );
      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        'CRYPTOGRAPHY.SALT_LENGTH_INVALID_TYPE'
      );
    });

    it('throws an AggregateCryptographyConfigurationError when the salt length is not an integer', () => {
      const invalidConfiguration = { ...configuration, saltLength: 16.5 };

      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        AggregateCryptographyConfigurationError
      );
      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        'CRYPTOGRAPHY.SALT_LENGTH_INVALID_TYPE'
      );
    });

    it('accepts the maximum iterations and salt length', () => {
      const validConfiguration = { ...configuration, iterations: 10_000_000, saltLength: 64 };

      expect(() => cryptographyValidator.validate(validConfiguration)).not.toThrow();
    });

    it('throws an AggregateCryptographyConfigurationError when the iterations are above the maximum', () => {
      const invalidConfiguration = { ...configuration, iterations: 10_000_001 };

      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        AggregateCryptographyConfigurationError
      );
      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        'CRYPTOGRAPHY.ITERATIONS_OUT_OF_RANGE'
      );
    });

    it('throws an AggregateCryptographyConfigurationError when the salt length is above the maximum', () => {
      const invalidConfiguration = { ...configuration, saltLength: 65 };

      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        AggregateCryptographyConfigurationError
      );
      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        'CRYPTOGRAPHY.SALT_LENGTH_OUT_OF_RANGE'
      );
    });

    it('reports a single error when a non-integer value is also below the minimum', () => {
      const invalidConfiguration = { ...configuration, iterations: 0.5 };

      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow('Found 1 error');
    });

    it('aggregates every configuration error when multiple values are invalid', () => {
      const invalidConfiguration = { ...configuration, iterations: 0, keyLength: 0, saltLength: 0 };

      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        AggregateCryptographyConfigurationError
      );
      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        'CRYPTOGRAPHY.ITERATIONS_OUT_OF_RANGE'
      );
      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        'CRYPTOGRAPHY.INVALID_KEY_LENGTH'
      );
      expect(() => cryptographyValidator.validate(invalidConfiguration)).toThrow(
        'CRYPTOGRAPHY.SALT_LENGTH_OUT_OF_RANGE'
      );
    });
  });
});
