import { CRYPTOGRAPHY_RULES } from '@domains/cryptography';
import { AggregateKernelError, type IKernelError, type IKernelErrorOptions, KernelError } from '@libs/kernel';

/**
 * Error thrown when one or more cryptography configuration validation errors are found.
 */
export class AggregateCryptographyConfigurationError extends AggregateKernelError {
  public readonly code = 'CRYPTOGRAPHY.INVALID_CONFIGURATION';
  public readonly title = 'Invalid cryptography configuration';

  /**
   * @param errors - The collection of configuration errors.
   * @param options - Optional error configuration options.
   */
  public constructor(errors: IKernelError[], options: IKernelErrorOptions = {}) {
    super(errors, options);
  }
}

/**
 * Error thrown when a password cannot be hashed.
 */
export class CryptographyHashingError extends KernelError {
  public readonly code = 'CRYPTOGRAPHY.HASHING';
  public readonly title = 'Cryptography hashing failed';

  /**
   * @param options - Optional error configuration options.
   */
  public constructor(options: IKernelErrorOptions = {}) {
    super('The password could not be hashed.', options);
  }
}

/**
 * Error thrown when the configured number of iterations is not an integer.
 */
export class CryptographyIterationsInvalidTypeError extends KernelError {
  public readonly code = 'CRYPTOGRAPHY.ITERATIONS_INVALID_TYPE';
  public readonly title = 'Invalid cryptography iterations type';

  /**
   * @param options - Optional error configuration options.
   */
  public constructor(options: IKernelErrorOptions = {}) {
    super('The cryptography iterations must be an integer.', options);
  }
}

/**
 * Error thrown when the configured number of iterations is outside its allowed range.
 */
export class CryptographyIterationsOutOfRangeError extends KernelError {
  public readonly code = 'CRYPTOGRAPHY.ITERATIONS_OUT_OF_RANGE';
  public readonly title = 'Invalid cryptography iterations';

  /**
   * @param iterations - The configured number of iterations.
   * @param options - Optional error configuration options.
   */
  public constructor(iterations: number, options: IKernelErrorOptions = {}) {
    super(
      `The configured number of iterations is '${iterations}', but it must be between '${CRYPTOGRAPHY_RULES.iterations.MIN_COUNT}' and '${CRYPTOGRAPHY_RULES.iterations.MAX_COUNT}'.`,
      options
    );
  }
}

/**
 * Error thrown when a salt cannot be generated.
 */
export class CryptographySaltGenerationError extends KernelError {
  public readonly code = 'CRYPTOGRAPHY.SALT_GENERATION';
  public readonly title = 'Cryptography salt generation failed';

  /**
   * @param options - Optional error configuration options.
   */
  public constructor(options: IKernelErrorOptions = {}) {
    super('The salt could not be generated.', options);
  }
}

/**
 * Error thrown when the configured salt length is not an integer.
 */
export class CryptographySaltLengthInvalidTypeError extends KernelError {
  public readonly code = 'CRYPTOGRAPHY.SALT_LENGTH_INVALID_TYPE';
  public readonly title = 'Invalid cryptography salt length type';

  /**
   * @param options - Optional error configuration options.
   */
  public constructor(options: IKernelErrorOptions = {}) {
    super('The cryptography salt length must be an integer.', options);
  }
}

/**
 * Error thrown when the configured salt length is outside its allowed range.
 */
export class CryptographySaltLengthOutOfRangeError extends KernelError {
  public readonly code = 'CRYPTOGRAPHY.SALT_LENGTH_OUT_OF_RANGE';
  public readonly title = 'Invalid cryptography salt length';

  /**
   * @param saltLength - The configured salt length in bytes.
   * @param options - Optional error configuration options.
   */
  public constructor(saltLength: number, options: IKernelErrorOptions = {}) {
    super(
      `The configured salt length in bytes is '${saltLength}', but it must be between '${CRYPTOGRAPHY_RULES.salt.MIN_LENGTH}' and '${CRYPTOGRAPHY_RULES.salt.MAX_LENGTH}'.`,
      options
    );
  }
}

/**
 * Error thrown when the configured key length differs from the output length of the digest.
 */
export class InvalidCryptographyKeyLengthError extends KernelError {
  public readonly code = 'CRYPTOGRAPHY.INVALID_KEY_LENGTH';
  public readonly title = 'Invalid cryptography key length';

  /**
   * @param options - Optional error configuration options.
   */
  public constructor(options: IKernelErrorOptions = {}) {
    super(`The cryptography key length must be '${CRYPTOGRAPHY_RULES.key.LENGTH}' bytes.`, options);
  }
}
