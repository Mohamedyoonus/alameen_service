/**
 * Shared helpers for the mock service layer.
 *
 * Every service function is async and resolves after a short simulated
 * network delay, so the UI already handles pending and error states. To
 * connect the NestJS backend, replace each function body with an HTTP call
 * (for example `fetch('/api/customers', …)`) that returns the same types.
 */

export class ApiError extends Error {
  /** Optional form field the error relates to, e.g. `mobile`. */
  readonly field?: string;

  constructor(message: string, field?: string) {
    super(message);
    this.name = "ApiError";
    this.field = field;
  }
}

const MIN_LATENCY = 250;
const MAX_LATENCY = 550;

export function simulateLatency(): Promise<void> {
  const delay = MIN_LATENCY + Math.random() * (MAX_LATENCY - MIN_LATENCY);
  return new Promise((resolve) => setTimeout(resolve, delay));
}

/** Run a mock "request" after a simulated delay, normalising errors. */
export async function mockRequest<T>(handler: () => T): Promise<T> {
  await simulateLatency();
  try {
    return handler();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
