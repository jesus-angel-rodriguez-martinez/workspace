import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
  AggregateTokenConfigurationError,
  InvalidTokenTypeError,
  type ITokenServiceConfiguration,
  MissingTokenExpirationError,
  MissingTokenSubjectError,
  TokenExpiryError,
  TokenIssuanceError,
  TokenValidationError
} from '@domains/token';

class MockTokenExpiredError extends Error {}

const signMock = jest.fn();
const verifyMock = jest.fn();

jest.unstable_mockModule('jsonwebtoken', () => ({
  default: {
    sign: signMock,
    TokenExpiredError: MockTokenExpiredError,
    verify: verifyMock
  }
}));

const { TokenService, TokenValidator } = await import('@infrastructures/token');

describe('TokenService', () => {
  const configuration = {
    algorithm: 'HS256',
    expiresIn: 3_600,
    secret: 'fake-secret-value-used-for-unit-testing',
    type: 'access'
  } satisfies ITokenServiceConfiguration;

  const tokenValidator = new TokenValidator();

  const token = 'fake.signed.token';
  const userId = 'fake-user-id';

  let tokenService: InstanceType<typeof TokenService>;

  beforeEach(() => {
    tokenService = new TokenService({ configuration, tokenValidator });
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('constructor', () => {
    it('accepts the minimum expiration and secret length', () => {
      const options = {
        configuration: { ...configuration, expiresIn: 60, secret: 'x'.repeat(32) },
        tokenValidator
      };

      expect(() => new TokenService(options)).not.toThrow();
    });

    it('throws an AggregateTokenConfigurationError when the expiration is below the minimum seconds', () => {
      const options = { configuration: { ...configuration, expiresIn: 59 }, tokenValidator };

      expect(() => new TokenService(options)).toThrow(AggregateTokenConfigurationError);
      expect(() => new TokenService(options)).toThrow('TOKEN.EXPIRES_IN_OUT_OF_RANGE');
    });

    it('accepts the maximum expiration', () => {
      const options = { configuration: { ...configuration, expiresIn: 2_592_000 }, tokenValidator };

      expect(() => new TokenService(options)).not.toThrow();
    });

    it('throws an AggregateTokenConfigurationError when the expiration is above the maximum seconds', () => {
      const options = { configuration: { ...configuration, expiresIn: 2_592_001 }, tokenValidator };

      expect(() => new TokenService(options)).toThrow(AggregateTokenConfigurationError);
      expect(() => new TokenService(options)).toThrow('TOKEN.EXPIRES_IN_OUT_OF_RANGE');
    });

    it('throws an AggregateTokenConfigurationError when the expiration is not a number', () => {
      const options = { configuration: { ...configuration, expiresIn: NaN }, tokenValidator };

      expect(() => new TokenService(options)).toThrow(AggregateTokenConfigurationError);
      expect(() => new TokenService(options)).toThrow('TOKEN.EXPIRES_IN_INVALID_TYPE');
    });

    it('throws an AggregateTokenConfigurationError when the expiration is not an integer', () => {
      const options = { configuration: { ...configuration, expiresIn: 900.5 }, tokenValidator };

      expect(() => new TokenService(options)).toThrow(AggregateTokenConfigurationError);
      expect(() => new TokenService(options)).toThrow('TOKEN.EXPIRES_IN_INVALID_TYPE');
    });

    it('throws an AggregateTokenConfigurationError when the secret is shorter than the minimum length', () => {
      const options = { configuration: { ...configuration, secret: 'x'.repeat(31) }, tokenValidator };

      expect(() => new TokenService(options)).toThrow(AggregateTokenConfigurationError);
      expect(() => new TokenService(options)).toThrow('TOKEN.WEAK_SECRET');
    });

    it('throws an AggregateTokenConfigurationError when the secret is blank', () => {
      const options = { configuration: { ...configuration, secret: ' '.repeat(32) }, tokenValidator };

      expect(() => new TokenService(options)).toThrow(AggregateTokenConfigurationError);
      expect(() => new TokenService(options)).toThrow('TOKEN.WEAK_SECRET');
    });

    it('aggregates every configuration error when multiple values are invalid', () => {
      const options = { configuration: { ...configuration, expiresIn: 0, secret: '' }, tokenValidator };

      expect(() => new TokenService(options)).toThrow('TOKEN.EXPIRES_IN_OUT_OF_RANGE');
      expect(() => new TokenService(options)).toThrow('TOKEN.WEAK_SECRET');
    });
  });

  describe('issueToken', () => {
    it('signs a token derived from the user id and type with the configured secret and algorithm', () => {
      const milliseconds = 1_000;
      const nowInSeconds = 1_700_000_000;

      jest.spyOn(Date, 'now').mockReturnValueOnce(milliseconds * nowInSeconds);

      signMock.mockImplementationOnce(() => token);

      const issuedToken = tokenService.issueToken(userId);

      expect(signMock).toHaveBeenCalledWith(
        {
          exp: nowInSeconds + configuration.expiresIn,
          iat: nowInSeconds,
          sub: userId,
          type: configuration.type
        },
        configuration.secret,
        { algorithm: configuration.algorithm }
      );
      expect(issuedToken).toBe(token);
    });

    it('throws a TokenIssuanceError when signing fails', () => {
      signMock.mockImplementationOnce(() => {
        throw new Error();
      });

      expect(() => tokenService.issueToken(userId)).toThrow(TokenIssuanceError);
    });
  });

  describe('verifyToken', () => {
    it('returns the decoded token when the token is valid', () => {
      const expectedDecodedToken = {
        exp: 1_700_003_600,
        iat: 1_700_000_000,
        sub: userId,
        type: configuration.type
      };
      verifyMock.mockImplementationOnce(() => expectedDecodedToken);

      const verifiedToken = tokenService.verifyToken(token);

      expect(verifyMock).toHaveBeenCalledWith(token, configuration.secret, {
        algorithms: [configuration.algorithm]
      });
      expect(verifiedToken).toBe(expectedDecodedToken);
    });

    it('throws a TokenExpiryError when the token has expired', () => {
      verifyMock.mockImplementationOnce(() => {
        throw new MockTokenExpiredError();
      });

      expect(() => tokenService.verifyToken(token)).toThrow(TokenExpiryError);
    });

    it('names the configured token type in the TokenExpiryError detail', () => {
      verifyMock.mockImplementationOnce(() => {
        throw new MockTokenExpiredError();
      });

      expect(() => tokenService.verifyToken(token)).toThrow(`The '${configuration.type}' token has expired.`);
    });

    it('throws a TokenValidationError when the token is invalid', () => {
      verifyMock.mockImplementationOnce(() => {
        throw new Error();
      });

      expect(() => tokenService.verifyToken(token)).toThrow(TokenValidationError);
    });

    it('names the configured token type in the TokenValidationError detail', () => {
      verifyMock.mockImplementationOnce(() => {
        throw new Error();
      });

      expect(() => tokenService.verifyToken(token)).toThrow(`The '${configuration.type}' token is invalid.`);
    });

    it('throws an InvalidTokenTypeError when the token type differs from the configured type', () => {
      verifyMock.mockImplementationOnce(() => ({
        exp: 1_700_003_600,
        iat: 1_700_000_000,
        sub: userId,
        type: 'refresh'
      }));

      expect(() => tokenService.verifyToken(token)).toThrow(InvalidTokenTypeError);
    });

    it('throws an InvalidTokenTypeError when the token has no type', () => {
      verifyMock.mockImplementationOnce(() => ({
        exp: 1_700_003_600,
        iat: 1_700_000_000,
        sub: userId
      }));

      expect(() => tokenService.verifyToken(token)).toThrow(InvalidTokenTypeError);
    });

    it('throws a MissingTokenExpirationError when the token has no expiration', () => {
      verifyMock.mockImplementationOnce(() => ({
        iat: 1_700_000_000,
        sub: userId,
        type: configuration.type
      }));

      expect(() => tokenService.verifyToken(token)).toThrow(MissingTokenExpirationError);
    });

    it('throws a MissingTokenSubjectError when the token has no subject', () => {
      verifyMock.mockImplementationOnce(() => ({
        exp: 1_700_003_600,
        iat: 1_700_000_000,
        type: configuration.type
      }));

      expect(() => tokenService.verifyToken(token)).toThrow(MissingTokenSubjectError);
    });

    it('throws a MissingTokenSubjectError when the token has an empty subject', () => {
      verifyMock.mockImplementationOnce(() => ({
        exp: 1_700_003_600,
        iat: 1_700_000_000,
        sub: '',
        type: configuration.type
      }));

      expect(() => tokenService.verifyToken(token)).toThrow(MissingTokenSubjectError);
    });
  });
});
