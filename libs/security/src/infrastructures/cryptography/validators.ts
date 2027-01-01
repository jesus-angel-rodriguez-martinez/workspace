import {
  AbstractCryptographyValidator,
  AggregateCryptographyConfigurationError,
  CRYPTOGRAPHY_RULES,
  CryptographyIterationsInvalidTypeError,
  CryptographyIterationsOutOfRangeError,
  CryptographySaltLengthInvalidTypeError,
  CryptographySaltLengthOutOfRangeError,
  type ICryptographyServiceConfiguration,
  InvalidCryptographyKeyLengthError
} from '@domains/cryptography';
import { type IKernelError } from '@libs/kernel';

export class CryptographyValidator extends AbstractCryptographyValidator {
  public constructor() {
    super();
  }

  public validate(configuration: ICryptographyServiceConfiguration): void {
    const { iterations, keyLength, saltLength } = configuration;

    const errors: IKernelError[] = [];

    if (!Number.isInteger(iterations)) {
      errors.push(new CryptographyIterationsInvalidTypeError());
    } else if (
      iterations < CRYPTOGRAPHY_RULES.iterations.MIN_COUNT ||
      iterations > CRYPTOGRAPHY_RULES.iterations.MAX_COUNT
    ) {
      errors.push(new CryptographyIterationsOutOfRangeError(iterations));
    }

    if (keyLength !== CRYPTOGRAPHY_RULES.key.LENGTH) {
      errors.push(new InvalidCryptographyKeyLengthError());
    }

    if (!Number.isInteger(saltLength)) {
      errors.push(new CryptographySaltLengthInvalidTypeError());
    } else if (
      saltLength < CRYPTOGRAPHY_RULES.salt.MIN_LENGTH ||
      saltLength > CRYPTOGRAPHY_RULES.salt.MAX_LENGTH
    ) {
      errors.push(new CryptographySaltLengthOutOfRangeError(saltLength));
    }

    if (errors.length) {
      throw new AggregateCryptographyConfigurationError(errors);
    }
  }
}
