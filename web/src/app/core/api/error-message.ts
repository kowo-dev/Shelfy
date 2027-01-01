import type { TranslationKey } from '@i18n';
import { ApiError } from './api-error';

const BY_CODE: Record<string, TranslationKey> = {
  INVALID_CREDENTIALS: 'common.errors.invalidCredentials',
  EMAIL_NOT_VERIFIED: 'common.errors.emailNotVerified',
};

export function errorMessage(error: unknown): TranslationKey {
  if (!(error instanceof ApiError)) return 'common.errors.unexpected';
  if (error.status === 0) return 'common.errors.unreachable';
  if (error.status === 429) return 'common.errors.tooManyRequests';
  return BY_CODE[error.code] ?? 'common.errors.unexpected';
}
