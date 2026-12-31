import {
  type ICryptographyServiceConfiguration,
  type ICryptographyServiceOptions
} from '@domains/cryptography';

/**
 * Abstract base class for hashing and verifying passwords.
 */
export abstract class AbstractCryptographyService {
  /**
   * Cryptography configuration options.
   */
  protected readonly configuration: ICryptographyServiceConfiguration;

  /**
   * Restricts instantiation to subclasses.
   *
   * @param options - Cryptography service options.
   */
  protected constructor({ configuration, cryptographyValidator }: ICryptographyServiceOptions) {
    cryptographyValidator.validate(configuration);

    this.configuration = Object.freeze({ ...configuration });
  }

  /**
   * Generates a cryptographically secure random salt using the configured salt length.
   *
   * @returns A promise that resolves to a securely generated salt value.
   *
   * @throws {CryptographySaltGenerationError} When the salt cannot be generated.
   */
  public abstract generateSalt(): Promise<Buffer>;
  /**
   * Derives a cryptographic hash from the normalized password and the salt.
   *
   * @param password - The plain-text password to hash.
   * @param salt - The cryptographic salt used in the hashing process.
   *
   * @returns A promise that resolves to the derived password hash.
   *
   * @throws {CryptographyHashingError} When the password cannot be hashed.
   */
  public abstract hashPassword(password: string, salt: Buffer): Promise<Buffer>;
  /**
   * Validates whether a plain-text password corresponds to a stored password hash.
   * Implementations must perform a constant-time comparison to prevent timing attacks.
   *
   * @param password - The plain-text password to validate.
   * @param salt - The salt originally used to derive the stored hash.
   * @param hashedPassword - The stored hashed password to verify against.
   *
   * @returns A promise that resolves to true if the password is valid; otherwise, false.
   */
  public abstract verifyPassword(password: string, salt: Buffer, hashedPassword: Buffer): Promise<boolean>;
}

/**
 * Abstract base class for validating the cryptography configuration.
 */
export abstract class AbstractCryptographyValidator {
  /**
   * Restricts instantiation to subclasses.
   */
  protected constructor() {}

  /**
   * Validates that the configuration meets all requirements.
   *
   * @param configuration - Cryptography configuration options to validate.
   *
   * @throws {AggregateCryptographyConfigurationError} When one or more configuration values fail validation.
   */
  public abstract validate(configuration: ICryptographyServiceConfiguration): void;
}
