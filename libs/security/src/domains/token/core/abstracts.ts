import {
  type DecodedToken,
  type EncodedToken,
  type ITokenServiceConfiguration,
  type ITokenServiceOptions
} from '@domains/token';

/**
 * Abstract base class for issuing and verifying authentication tokens.
 */
export abstract class AbstractTokenService {
  /**
   * Token configuration options.
   */
  protected readonly configuration: ITokenServiceConfiguration;

  /**
   * Restricts instantiation to subclasses.
   *
   * @param options - Token service options.
   */
  protected constructor({ configuration, tokenValidator }: ITokenServiceOptions) {
    tokenValidator.validate(configuration);

    this.configuration = Object.freeze({ ...configuration });
  }

  /**
   * Issues and signs a new token of the configured type for the specified user.
   *
   * @param userId - The unique identifier of the authenticated user for whom the token will be issued.
   *
   * @returns The signed encoded token.
   *
   * @throws {TokenIssuanceError} When the token cannot be issued.
   */
  public abstract issueToken(userId: string): EncodedToken;
  /**
   * Verifies and decodes an encoded token.
   *
   * @param token - The encoded token to verify.
   *
   * @returns The decoded token when the encoded token is valid.
   *
   * @throws {TokenExpiryError} When the token has expired.
   * @throws {TokenValidationError} When the token is invalid.
   */
  public abstract verifyToken(token: EncodedToken): DecodedToken;
  /**
   * Validates that the claims of a decoded token meet all requirements.
   *
   * @param decodedToken - The decoded token whose claims will be validated.
   *
   * @throws {InvalidTokenTypeError} When the token type differs from the configured type.
   * @throws {MissingTokenExpirationError} When the token has no expiration.
   * @throws {MissingTokenSubjectError} When the token has no subject.
   */
  protected abstract validateClaims(decodedToken: DecodedToken): void;
}

/**
 * Abstract base class for validating the token configuration.
 */
export abstract class AbstractTokenValidator {
  /**
   * Restricts instantiation to subclasses.
   */
  protected constructor() {}

  /**
   * Validates that the configuration meets all requirements.
   *
   * @param configuration - Token configuration options to validate.
   *
   * @throws {AggregateTokenConfigurationError} When one or more configuration values fail validation.
   */
  public abstract validate(configuration: ITokenServiceConfiguration): void;
}
