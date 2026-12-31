import { pbkdf2, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import {
  AbstractCryptographyService,
  CRYPTOGRAPHY_RULES,
  CryptographyHashingError,
  CryptographySaltGenerationError,
  type ICryptographyServiceOptions
} from '@domains/cryptography';

const pbkdf2Async = promisify(pbkdf2);
const randomBytesAsync = promisify(randomBytes);

export class CryptographyService extends AbstractCryptographyService {
  public constructor(options: ICryptographyServiceOptions) {
    super(options);
  }

  public async generateSalt(): Promise<Buffer> {
    try {
      const { saltLength } = this.configuration;

      const salt = await randomBytesAsync(saltLength);
      return salt;
    } catch (error) {
      throw new CryptographySaltGenerationError({ cause: error });
    }
  }

  public async hashPassword(password: string, salt: Buffer): Promise<Buffer> {
    try {
      const { digest, iterations, keyLength } = this.configuration;

      const { NORMALIZATION_FORM } = CRYPTOGRAPHY_RULES.password;
      const normalizedPassword = password.normalize(NORMALIZATION_FORM);

      const hash = await pbkdf2Async(normalizedPassword, salt, iterations, keyLength, digest);
      return hash;
    } catch (error) {
      throw new CryptographyHashingError({ cause: error });
    }
  }

  public async verifyPassword(password: string, salt: Buffer, hashedPassword: Buffer): Promise<boolean> {
    const derivedPassword = await this.hashPassword(password, salt);

    if (derivedPassword.length !== hashedPassword.length) {
      return false;
    }

    const areCredentialsValid = timingSafeEqual(derivedPassword, hashedPassword);
    return areCredentialsValid;
  }
}
