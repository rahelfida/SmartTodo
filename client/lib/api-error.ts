export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code: string = "ERROR",
    public details?: Record<string, string[]>
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// One place that turns any error into a message fit for the screen
export function getErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (err instanceof ApiError) {
    const firstDetail = err.details ? Object.values(err.details)[0]?.[0] : undefined;
    return firstDetail ?? err.message;
  }
  return fallback;
}