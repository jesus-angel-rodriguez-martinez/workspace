import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
  AggregateCryptographyConfigurationError,
  CryptographyHashingError,
  CryptographySaltGenerationError,
  type ICryptographyServiceConfiguration
} from '@domains/cryptography';

const generatedSalt = Buffer.alloc(16, 1);
const derivedHash = Buffer.alloc(32, 2);
const storedHash = Buffer.alloc(32, 3);

const pbkdf2Mock = jest.fn(
  (_password, _salt, _iterations, _keyLength, _digest, callback: (error: null, result: Buffer) => void) =>
    callback(null, derivedHash)
);
const randomBytesMock = jest.fn((_size, callback: (error: null, result: Buffer) => void) =>
  callback(null, generatedSalt)
);
const timingSafeEqualMock = jest.fn();

jest.unstable_mockModule('node:crypto', () => ({
  pbkdf2: pbkdf2Mock,
  randomBytes: randomBytesMock,
  timingSafeEqual: timingSafeEqualMock
}));

const { CryptographyService, CryptographyValidator } = await import('@infrastructures/cryptography');

describe('CryptographyService', () => {
  const configuration = {
    digest: 'sha256',
    iterations: 600_000,
    keyLength: 32,
    saltLength: 16
  } satisfies ICryptographyServiceConfiguration;

  const cryptographyValidator = new CryptographyValidator();

  const password = 'fake-password';

  let cryptographyService: InstanceType<typeof CryptographyService>;

  beforeEach(() => {
    cryptographyService = new CryptographyService({ configuration, cryptographyValidator });
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('constructor', () => {
    it('throws an AggregateCryptographyConfigurationError when the iterations are below the minimum', () => {
      const options = { configuration: { ...configuration, iterations: 599_999 }, cryptographyValidator };

      expect(() => new CryptographyService(options)).toThrow(AggregateCryptographyConfigurationError);
      expect(() => new CryptographyService(options)).toThrow('CRYPTOGRAPHY.ITERATIONS_OUT_OF_RANGE');
    });

    it('throws an AggregateCryptographyConfigurationError when the key length is shorter than required', () => {
      const options = { configuration: { ...configuration, keyLength: 0 }, cryptographyValidator };

      expect(() => new CryptographyService(options)).toThrow(AggregateCryptographyConfigurationError);
      expect(() => new CryptographyService(options)).toThrow('CRYPTOGRAPHY.INVALID_KEY_LENGTH');
    });

    it('throws an AggregateCryptographyConfigurationError when the key length is longer than required', () => {
      const options = { configuration: { ...configuration, keyLength: 64 }, cryptographyValidator };

      expect(() => new CryptographyService(options)).toThrow(AggregateCryptographyConfigurationError);
      expect(() => new CryptographyService(options)).toThrow('CRYPTOGRAPHY.INVALID_KEY_LENGTH');
    });

    it('throws an AggregateCryptographyConfigurationError when the salt length is below the minimum', () => {
      const options = { configuration: { ...configuration, saltLength: 15 }, cryptographyValidator };

      expect(() => new CryptographyService(options)).toThrow(AggregateCryptographyConfigurationError);
      expect(() => new CryptographyService(options)).toThrow('CRYPTOGRAPHY.SALT_LENGTH_OUT_OF_RANGE');
    });

    it('throws an AggregateCryptographyConfigurationError when the iterations are not a number', () => {
      const options = { configuration: { ...configuration, iterations: NaN }, cryptographyValidator };

      expect(() => new CryptographyService(options)).toThrow(AggregateCryptographyConfigurationError);
      expect(() => new CryptographyService(options)).toThrow('CRYPTOGRAPHY.ITERATIONS_INVALID_TYPE');
    });

    it('throws an AggregateCryptographyConfigurationError when the iterations are not an integer', () => {
      const options = { configuration: { ...configuration, iterations: 600_000.5 }, cryptographyValidator };

      expect(() => new CryptographyService(options)).toThrow(AggregateCryptographyConfigurationError);
      expect(() => new CryptographyService(options)).toThrow('CRYPTOGRAPHY.ITERATIONS_INVALID_TYPE');
    });

    it('throws an AggregateCryptographyConfigurationError when the salt length is not a number', () => {
      const options = { configuration: { ...configuration, saltLength: NaN }, cryptographyValidator };

      expect(() => new CryptographyService(options)).toThrow(AggregateCryptographyConfigurationError);
      expect(() => new CryptographyService(options)).toThrow('CRYPTOGRAPHY.SALT_LENGTH_INVALID_TYPE');
    });

    it('throws an AggregateCryptographyConfigurationError when the salt length is not an integer', () => {
      const options = { configuration: { ...configuration, saltLength: 16.5 }, cryptographyValidator };

      expect(() => new CryptographyService(options)).toThrow(AggregateCryptographyConfigurationError);
      expect(() => new CryptographyService(options)).toThrow('CRYPTOGRAPHY.SALT_LENGTH_INVALID_TYPE');
    });

    it('accepts the maximum iterations and salt length', () => {
      const options = {
        configuration: { ...configuration, iterations: 10_000_000, saltLength: 64 },
        cryptographyValidator
      };

      expect(() => new CryptographyService(options)).not.toThrow();
    });

    it('throws an AggregateCryptographyConfigurationError when the iterations are above the maximum', () => {
      const options = { configuration: { ...configuration, iterations: 10_000_001 }, cryptographyValidator };

      expect(() => new CryptographyService(options)).toThrow(AggregateCryptographyConfigurationError);
      expect(() => new CryptographyService(options)).toThrow('CRYPTOGRAPHY.ITERATIONS_OUT_OF_RANGE');
    });

    it('throws an AggregateCryptographyConfigurationError when the salt length is above the maximum', () => {
      const options = { configuration: { ...configuration, saltLength: 65 }, cryptographyValidator };

      expect(() => new CryptographyService(options)).toThrow(AggregateCryptographyConfigurationError);
      expect(() => new CryptographyService(options)).toThrow('CRYPTOGRAPHY.SALT_LENGTH_OUT_OF_RANGE');
    });

    it('reports a single error when a non-integer value is also below the minimum', () => {
      const options = { configuration: { ...configuration, iterations: 0.5 }, cryptographyValidator };

      expect(() => new CryptographyService(options)).toThrow('Found 1 error');
    });

    it('aggregates every configuration error when multiple values are invalid', () => {
      const options = {
        configuration: { ...configuration, iterations: 0, keyLength: 0, saltLength: 0 },
        cryptographyValidator
      };

      let caught: unknown;

      try {
        new CryptographyService(options);
      } catch (error) {
        caught = error;
      }

      expect(caught).toBeInstanceOf(AggregateCryptographyConfigurationError);
      expect((caught as AggregateCryptographyConfigurationError).message).toContain(
        'CRYPTOGRAPHY.ITERATIONS_OUT_OF_RANGE'
      );
      expect((caught as AggregateCryptographyConfigurationError).message).toContain(
        'CRYPTOGRAPHY.INVALID_KEY_LENGTH'
      );
      expect((caught as AggregateCryptographyConfigurationError).message).toContain(
        'CRYPTOGRAPHY.SALT_LENGTH_OUT_OF_RANGE'
      );
    });
  });

  describe('generateSalt', () => {
    it('requests random bytes of the configured salt length', async () => {
      const salt = await cryptographyService.generateSalt();

      expect(randomBytesMock).toHaveBeenCalledTimes(1);
      expect(randomBytesMock).toHaveBeenCalledWith(configuration.saltLength, expect.any(Function));
      expect(salt).toBe(generatedSalt);
    });

    it('throws a CryptographySaltGenerationError when the random bytes cannot be generated', async () => {
      randomBytesMock.mockImplementationOnce(() => {
        throw new Error();
      });

      await expect(cryptographyService.generateSalt()).rejects.toThrow(CryptographySaltGenerationError);
    });
  });

  describe('hashPassword', () => {
    it('derives a key using the configured digest, iterations and key length', async () => {
      const hash = await cryptographyService.hashPassword(password, generatedSalt);

      expect(pbkdf2Mock).toHaveBeenCalledTimes(1);
      expect(pbkdf2Mock).toHaveBeenCalledWith(
        password,
        generatedSalt,
        configuration.iterations,
        configuration.keyLength,
        configuration.digest,
        expect.any(Function)
      );
      expect(hash).toBe(derivedHash);
    });

    it('throws a CryptographyHashingError when the key cannot be derived', async () => {
      pbkdf2Mock.mockImplementationOnce(() => {
        throw new Error();
      });

      await expect(cryptographyService.hashPassword(password, generatedSalt)).rejects.toThrow(
        CryptographyHashingError
      );
    });
  });

  describe('verifyPassword', () => {
    it('derives the hash again and compares it against the stored hash in constant time', async () => {
      timingSafeEqualMock.mockReturnValueOnce(true);

      const isValid = await cryptographyService.verifyPassword(password, generatedSalt, storedHash);

      expect(pbkdf2Mock).toHaveBeenCalledTimes(1);
      expect(pbkdf2Mock).toHaveBeenCalledWith(
        password,
        generatedSalt,
        configuration.iterations,
        configuration.keyLength,
        configuration.digest,
        expect.any(Function)
      );
      expect(timingSafeEqualMock).toHaveBeenCalledTimes(1);
      expect(timingSafeEqualMock).toHaveBeenCalledWith(derivedHash, storedHash);
      expect(isValid).toBe(true);
    });

    it('returns false when the derived hash does not match the stored hash', async () => {
      const wrongPassword = 'fake-wrong-password';

      timingSafeEqualMock.mockReturnValueOnce(false);

      const isValid = await cryptographyService.verifyPassword(wrongPassword, generatedSalt, storedHash);

      expect(isValid).toBe(false);
    });

    it('returns false without comparing when the stored hash has an unexpected length', async () => {
      const truncatedHash = Buffer.alloc(31, 2);

      const isValid = await cryptographyService.verifyPassword(password, generatedSalt, truncatedHash);

      expect(timingSafeEqualMock).not.toHaveBeenCalled();
      expect(isValid).toBe(false);
    });
  });
});
