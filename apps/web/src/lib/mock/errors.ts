/**
 * An HTTP error from the demo API, shaped like the backend's RFC 9457 problem+json:
 * `status`, `detail` (the message), an optional machine-readable `code`, and `retryAfter` (seconds) on 429.
 */
export class MockHttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
    public retryAfter?: number,
    public extra?: Record<string, unknown>,
  ) {
    super(message);
  }
}
