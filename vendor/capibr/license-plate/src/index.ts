export { LicensePlate } from './license-plate.js';
export { format, generate, isValid, strip, validate } from './functions.js';

// Reexportados de @capibr/core para bastar um único import.
export { ReasonCode, ValidationException } from '@capibr/core';
export type { DocumentMeta, ValidationResult } from '@capibr/core';
