export { PixCopiaECola } from './pix-copia-e-cola.js';
export type { BrCodeType, PixCopiaEColaInfo, PixCopiaEColaOptions } from './pix-copia-e-cola.js';
export { build, format, generate, isValid, parse, strip, validate } from './functions.js';

// Re-exported from @capibr/core so callers need a single import.
export { ReasonCode, ValidationException } from '@capibr/core';
export type { DocumentMeta, ValidationResult } from '@capibr/core';
