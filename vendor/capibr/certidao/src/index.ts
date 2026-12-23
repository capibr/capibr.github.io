export { Certidao } from './certidao.js';
export { format, generate, isValid, strip, validate } from './functions.js';

// Re-exported from @capibr/core so callers need a single import.
export { ReasonCode, ValidationException } from '@capibr/core';
export type { DocumentMeta, ValidationResult } from '@capibr/core';
