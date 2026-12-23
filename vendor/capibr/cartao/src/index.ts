export { Cartao } from './cartao.js';
export type { CardBrand } from './cartao.js';
export { format, generate, isValid, strip, validate } from './functions.js';

// Re-exported from @capibr/core so callers need a single import.
export { ReasonCode, ValidationException } from '@capibr/core';
export type { DocumentMeta, ValidationResult } from '@capibr/core';
