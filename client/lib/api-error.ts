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