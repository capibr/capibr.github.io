export { PaymentCard } from './payment-card.js';
export type { CardBrand } from './payment-card.js';
export { format, generate, isValid, strip, validate } from './functions.js';

// Reexportados de @capibr/core para bastar um único import.
export { ReasonCode, ValidationException } from '@capibr/core';
export type { DocumentMeta, ValidationResult } from '@capibr/core';
