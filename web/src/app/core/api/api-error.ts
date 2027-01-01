import type { HttpErrorResponse } from '@angular/common/http';

export class ApiError extends Error {
  override readonly name = 'ApiError';

  constructor(
    readonly status: number,
    readonly code: string,
    readonly detail: string,
  ) {
    super(detail);
  }
}

export function toApiError(response: HttpErrorResponse): ApiError {
  const body: unknown = response.error;
  return new ApiError(
    response.status,
    textOf(body, 'code') ?? 'UNKNOWN',
    textOf(body, 'detail') ?? response.message,
  );
}

function textOf(body: unknown, key: string): string | null {
  if (typeof body !== 'object' || body === null) return null;
  const value = (body as Record<string, unknown>)[key];
  return typeof value === 'string' ? value : null;
}
