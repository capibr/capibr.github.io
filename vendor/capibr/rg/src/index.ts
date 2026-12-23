export { Rg } from './rg.js';
export { format, generate, info, isValid, strip, validate } from './functions.js';
export type { RgInfo, RgOptions } from './types.js';

// Re-exported from @capibr/core so callers need a single import.
export { ReasonCode, ValidationException } from '@capibr/core';
export type { DocumentMeta, ValidationResult } from '@capibr/core';
