# Security

`@libs/security` provides lightweight and reusable security utilities for handling credential processing, identity validation, and authentication token management.

## 📦 Installation

This package is part of a monorepo managed with Rush. To add it to your project within the monorepo, run:

```bash
rush add -p @libs/security
```

## 🚀 Usage

### Cryptography

`CryptographyService` handles salt generation, password hashing via PBKDF2, and constant-time password verification. Passwords are normalized to Unicode NFC before hashing, so equivalent inputs from different devices match. Its configuration is validated on construction by the injected `CryptographyValidator`:

```ts
import { CryptographyService, CryptographyValidator } from '@libs/security';

const cryptographyValidator = new CryptographyValidator();

const cryptographyService = new CryptographyService({
  configuration: {
    digest: 'sha256',
    iterations: 600_000,
    keyLength: 32,
    saltLength: 16
  },
  cryptographyValidator
});

const password = 'plain-text-password';
const salt = await cryptographyService.generateSalt();
const hashedPassword = await cryptographyService.hashPassword(password, salt);
const areCredentialsValid = await cryptographyService.verifyPassword(password, salt, hashedPassword);
```

### Token

`TokenService` issues and verifies signed JWT tokens for a user id.
Each instance issues and accepts a single token `type` (`access` or `refresh`).
Its configuration is validated on construction by the injected `TokenValidator`.

Use a different random `secret` for each token type. To generate one, run:

```bash
openssl rand -base64 48
```

#### Access token

```ts
import { TokenService, TokenValidator } from '@libs/security';

const tokenValidator = new TokenValidator();

const accessTokenService = new TokenService({
  configuration: {
    algorithm: 'HS256',
    expiresIn: 15 * 60,
    secret: 'fake-access-secret-replace-with-a-random-value',
    type: 'access'
  },
  tokenValidator
});

const userId = '550e8400-e29b-41d4-a716-446655440000';
const accessToken = accessTokenService.issueToken(userId);
const { exp, iat, sub, type } = accessTokenService.verifyToken(accessToken);
```

#### Refresh token

```ts
import { TokenService, TokenValidator } from '@libs/security';

const tokenValidator = new TokenValidator();

const refreshTokenService = new TokenService({
  configuration: {
    algorithm: 'HS256',
    expiresIn: 7 * 24 * 60 * 60,
    secret: 'fake-refresh-secret-replace-with-a-random-value',
    type: 'refresh'
  },
  tokenValidator
});

const userId = '550e8400-e29b-41d4-a716-446655440000';
const refreshToken = refreshTokenService.issueToken(userId);
const { exp, iat, sub, type } = refreshTokenService.verifyToken(refreshToken);
```

### Refresh flow

#### How it works

1. The client logs in and receives a short-lived **access token** (minutes) and a long-lived **refresh token** (days).
2. The client sends the access token on every request. If it leaks, the damage window is its short lifetime.
3. When the access token expires, the client sends the refresh token — and only the refresh token — to the refresh endpoint, which verifies it and issues a new access token.
4. When the refresh token expires, the client must log in again.

Tokens are stateless and remain valid until they expire, so choose the `expiresIn` of the refresh token based on how long a session should last without logging in again.

### Errors

- `AggregateCryptographyConfigurationError`: Thrown when constructing a `CryptographyService` with one or more configuration values that do not meet their security requirement. Its message lists each underlying error (`code` and `detail`).
- `AggregateTokenConfigurationError`: Thrown when constructing a `TokenService` with one or more configuration values that do not meet their security requirement. Its message lists each underlying error (`code` and `detail`).
- `CryptographyHashingError`: Thrown when a password cannot be hashed.
- `CryptographyIterationsInvalidTypeError`: Reported inside `AggregateCryptographyConfigurationError` when the configured number of iterations is not an integer.
- `CryptographyIterationsOutOfRangeError`: Reported inside `AggregateCryptographyConfigurationError` when the configured number of iterations is outside its allowed range.
- `CryptographySaltGenerationError`: Thrown when a salt cannot be generated.
- `CryptographySaltLengthInvalidTypeError`: Reported inside `AggregateCryptographyConfigurationError` when the configured salt length is not an integer.
- `CryptographySaltLengthOutOfRangeError`: Reported inside `AggregateCryptographyConfigurationError` when the configured salt length is outside its allowed range.
- `InvalidCryptographyKeyLengthError`: Reported inside `AggregateCryptographyConfigurationError` when the configured key length differs from the output length of the digest.
- `InvalidTokenTypeError`: Thrown when verifying a token whose `type` differs from the configured one. Its detail names the configured token `type`.
- `MissingTokenExpirationError`: Thrown when verifying a token that has no expiration.
- `MissingTokenSubjectError`: Thrown when verifying a token that has no subject.
- `TokenExpiresInInvalidTypeError`: Reported inside `AggregateTokenConfigurationError` when the configured token `expiresIn` is not an integer.
- `TokenExpiresInOutOfRangeError`: Reported inside `AggregateTokenConfigurationError` when the configured token `expiresIn` is outside its allowed range.
- `TokenExpiryError`: Thrown when verifying a token that has expired. Its detail names the token `type`.
- `TokenIssuanceError`: Thrown when a token cannot be issued.
- `TokenValidationError`: Thrown when verifying a token whose signature or format is invalid. Its detail names the configured token `type`.
- `WeakTokenSecretError`: Reported inside `AggregateTokenConfigurationError` when the configured token secret, ignoring surrounding whitespace, is below its minimum security requirement.

Use the `TokenError` union to type an `ApiErrorMappings` table for the token errors.

## 🧪 Testing

Uses Jest with ESM support.

Run all tests:

```bash
rushx start:test
rushx start:test:coverage
rushx test
```

Run only unit tests:

```bash
rushx start:unit-test
rushx start:unit-test:coverage
```

Run only integration tests:

```bash
rushx start:integration-test
rushx start:integration-test:coverage
```
