/**
 * Security rules for the cryptography configuration.
 */
export const CRYPTOGRAPHY_RULES = {
  iterations: {
    /**
     * Maximum number of iterations, to keep the hashing time bounded.
     */
    MAX_COUNT: 10_000_000,
    /**
     * Minimum number of iterations considered secure.
     */
    MIN_COUNT: 600_000
  },
  key: {
    /**
     * Length in bytes of a derived key.
     */
    LENGTH: 32
  },
  password: {
    /**
     * Unicode normalization form applied to a password before hashing it.
     */
    NORMALIZATION_FORM: 'NFC'
  },
  salt: {
    /**
     * Maximum length in bytes of a cryptographic salt.
     */
    MAX_LENGTH: 64,
    /**
     * Minimum length in bytes of a cryptographic salt.
     */
    MIN_LENGTH: 16
  }
} as const;
