/**
 * Rules for the requests accepted by the API.
 */
export const API_RULES = {
  body: {
    /**
     * Maximum size of a request body.
     */
    MAX_SIZE: '10kb'
  }
} as const;
