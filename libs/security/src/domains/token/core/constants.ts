/**
 * Security rules for the token configuration.
 */
export const TOKEN_RULES = {
  expiresIn: {
    /**
     * Maximum lifetime in seconds of an issued token.
     */
    MAX_SECONDS: 30 * 24 * 60 * 60,
    /**
     * Minimum lifetime in seconds of an issued token.
     */
    MIN_SECONDS: 60
  },
  secret: {
    /**
     * Minimum length in characters of a signing secret.
     */
    MIN_LENGTH: 32
  }
} as const;
