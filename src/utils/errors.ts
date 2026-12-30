/** A rule was broken in a way the user can understand and fix. Safe to show as is. */
export class DomainError extends Error {
  override name = 'DomainError';
}

export function errorMessage(error: unknown): string {
  if (error instanceof DomainError) return error.message;
  console.error(error);
  return 'Something went wrong. Please try again.';
}
