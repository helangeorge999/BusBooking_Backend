/**
 * Custom error class that carries an HTTP status code.
 * Throw this from route handlers to return a specific status and message.
 */
export class HttpError extends Error {
  /** HTTP status code to send in the response (e.g. 400, 404, 500). */
  statusCode: number;

  /**
   * Creates a new HttpError.
   * @param statusCode - HTTP status code.
   * @param message - Human-readable error message.
   */
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = "HttpError";
  }
}