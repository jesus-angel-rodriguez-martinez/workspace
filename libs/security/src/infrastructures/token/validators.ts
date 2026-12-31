import {
  AbstractTokenValidator,
  AggregateTokenConfigurationError,
  type ITokenServiceConfiguration,
  TOKEN_RULES,
  TokenExpiresInInvalidTypeError,
  TokenExpiresInOutOfRangeError,
  WeakTokenSecretError
} from '@domains/token';
import { type IKernelError } from '@libs/kernel';

export class TokenValidator extends AbstractTokenValidator {
  public constructor() {
    super();
  }

  public validate(configuration: ITokenServiceConfiguration): void {
    const { expiresIn, secret } = configuration;

    const errors: IKernelError[] = [];

    if (!Number.isInteger(expiresIn)) {
      errors.push(new TokenExpiresInInvalidTypeError());
    } else if (
      expiresIn < TOKEN_RULES.expiresIn.MIN_SECONDS ||
      expiresIn > TOKEN_RULES.expiresIn.MAX_SECONDS
    ) {
      errors.push(new TokenExpiresInOutOfRangeError(expiresIn));
    }
    if (secret.trim().length < TOKEN_RULES.secret.MIN_LENGTH) {
      errors.push(new WeakTokenSecretError());
    }

    if (errors.length) {
      throw new AggregateTokenConfigurationError(errors);
    }
  }
}
