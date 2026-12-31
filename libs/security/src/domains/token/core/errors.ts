import { TOKEN_RULES, type TokenType } from '@domains/token';
import { AggregateKernelError, type IKernelError, type IKernelErrorOptions, KernelError } from '@libs/kernel';

/**
 * Error thrown when one or more token configuration validation errors are found.
 */
export class AggregateTokenConfigurationError extends AggregateKernelError {
  public readonly code = 'TOKEN.INVALID_CONFIGURATION';
  public readonly title = 'Invalid token configuration';

  /**
   * @param errors - The collection of configuration errors.
   * @param options - Optional error configuration options.
   */
  public constructor(errors: IKernelError[], options: IKernelErrorOptions = {}) {
    super(errors, options);
  }
}

/**
 * Error thrown when the type of an authentication token differs from the configured one.
 */
export class InvalidTokenTypeError extends KernelError {
  public readonly code = 'TOKEN.INVALID_TYPE';
  public readonly title = 'Invalid token type';

  /**
   * @param type - The expected purpose of the token.
   * @param options - Optional error configuration options.
   */
  public constructor(type: TokenType, options: IKernelErrorOptions = {}) {
    super(`The token type must be '${type}'.`, options);
  }
}

/**
 * Error thrown when an authentication token has no expiration.
 */
export class MissingTokenExpirationError extends KernelError {
  public readonly code = 'TOKEN.MISSING_EXPIRATION';
  public readonly title = 'Missing token expiration';

  /**
   * @param options - Optional error configuration options.
   */
  public constructor(options: IKernelErrorOptions = {}) {
    super('The token expiration is missing.', options);
  }
}

/**
 * Error thrown when an authentication token has no subject.
 */
export class MissingTokenSubjectError extends KernelError {
  public readonly code = 'TOKEN.MISSING_SUBJECT';
  public readonly title = 'Missing token subject';

  /**
   * @param options - Optional error configuration options.
   */
  public constructor(options: IKernelErrorOptions = {}) {
    super('The token subject is missing.', options);
  }
}

/**
 * Error thrown when the configured token lifetime is not an integer.
 */
export class TokenExpiresInInvalidTypeError extends KernelError {
  public readonly code = 'TOKEN.EXPIRES_IN_INVALID_TYPE';
  public readonly title = 'Invalid token expiration type';

  /**
   * @param options - Optional error configuration options.
   */
  public constructor(options: IKernelErrorOptions = {}) {
    super('The token expiration must be an integer.', options);
  }
}

/**
 * Error thrown when the configured token lifetime is outside its allowed range.
 */
export class TokenExpiresInOutOfRangeError extends KernelError {
  public readonly code = 'TOKEN.EXPIRES_IN_OUT_OF_RANGE';
  public readonly title = 'Invalid token expiration';

  /**
   * @param expiresIn - The configured token lifetime in seconds.
   * @param options - Optional error configuration options.
   */
  public constructor(expiresIn: number, options: IKernelErrorOptions = {}) {
    super(
      `The configured token expiration in seconds is '${expiresIn}', but it must be between '${TOKEN_RULES.expiresIn.MIN_SECONDS}' and '${TOKEN_RULES.expiresIn.MAX_SECONDS}'.`,
      options
    );
  }
}

/**
 * Error thrown when an authentication token has expired.
 */
export class TokenExpiryError extends KernelError {
  public readonly code = 'TOKEN.EXPIRY';
  public readonly title = 'Token expiry';

  /**
   * @param type - The purpose of the token.
   * @param options - Optional error configuration options.
   */
  public constructor(type: TokenType, options: IKernelErrorOptions = {}) {
    super(`The '${type}' token has expired.`, options);
  }
}

/**
 * Error thrown when an authentication token cannot be issued.
 */
export class TokenIssuanceError extends KernelError {
  public readonly code = 'TOKEN.ISSUANCE';
  public readonly title = 'Token issuance failed';

  /**
   * @param options - Optional error configuration options.
   */
  public constructor(options: IKernelErrorOptions = {}) {
    super('The authentication token could not be issued.', options);
  }
}

/**
 * Error thrown when an authentication token is invalid.
 */
export class TokenValidationError extends KernelError {
  public readonly code = 'TOKEN.VALIDATION';
  public readonly title = 'Token validation failed';

  /**
   * @param type - The purpose of the token.
   * @param options - Optional error configuration options.
   */
  public constructor(type: TokenType, options: IKernelErrorOptions = {}) {
    super(`The '${type}' token is invalid.`, options);
  }
}

/**
 * Error thrown when the configured secret is below its minimum security requirement.
 */
export class WeakTokenSecretError extends KernelError {
  public readonly code = 'TOKEN.WEAK_SECRET';
  public readonly title = 'Weak token secret';

  /**
   * @param options - Optional error configuration options.
   */
  public constructor(options: IKernelErrorOptions = {}) {
    super(`The token secret must be at least '${TOKEN_RULES.secret.MIN_LENGTH}' characters.`, options);
  }
}
