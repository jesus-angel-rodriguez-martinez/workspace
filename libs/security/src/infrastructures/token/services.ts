import jsonwebtoken from 'jsonwebtoken';
import {
  AbstractTokenService,
  type DecodedToken,
  type EncodedToken,
  InvalidTokenTypeError,
  type ITokenServiceOptions,
  MissingTokenExpirationError,
  MissingTokenSubjectError,
  TokenExpiryError,
  TokenIssuanceError,
  TokenValidationError
} from '@domains/token';
import { KernelError } from '@libs/kernel';

const { sign, TokenExpiredError, verify } = jsonwebtoken;

export class TokenService extends AbstractTokenService {
  public constructor(options: ITokenServiceOptions) {
    super(options);
  }

  public issueToken(userId: string): EncodedToken {
    try {
      const { algorithm, expiresIn, secret, type } = this.configuration;

      const milliseconds = 1_000;
      const nowInSeconds = Math.floor(Date.now() / milliseconds);

      const decodedToken: DecodedToken = {
        exp: nowInSeconds + expiresIn,
        iat: nowInSeconds,
        sub: userId,
        type
      };

      const encodedToken = sign(decodedToken, secret, {
        algorithm
      });
      return encodedToken;
    } catch (error) {
      throw new TokenIssuanceError({ cause: error });
    }
  }

  public verifyToken(token: EncodedToken): DecodedToken {
    const { algorithm, secret, type } = this.configuration;

    try {
      const decodedToken = verify(token, secret, {
        algorithms: [algorithm]
      }) as DecodedToken;

      this.validateClaims(decodedToken);

      return decodedToken;
    } catch (error) {
      if (error instanceof KernelError) {
        throw error;
      }
      if (error instanceof TokenExpiredError) {
        throw new TokenExpiryError(type, { cause: error });
      }
      throw new TokenValidationError(type, { cause: error });
    }
  }

  protected validateClaims(decodedToken: DecodedToken): void {
    const { exp, sub, type } = decodedToken;

    if (!exp) {
      throw new MissingTokenExpirationError();
    }
    if (!sub) {
      throw new MissingTokenSubjectError();
    }

    const expectedType = this.configuration.type;
    if (type !== expectedType) {
      throw new InvalidTokenTypeError(expectedType);
    }
  }
}
