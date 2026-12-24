// Contratos
export { AbstractValidatableDocument } from './contracts/abstract-validatable-document.js';
export type { ValidatableDocument } from './contracts/abstract-validatable-document.js';
export { ReasonCode } from './contracts/reason-code.js';
export { documentMeta } from './contracts/validation-result.js';
export type { ValidationResult, DocumentMeta } from './contracts/validation-result.js';

// Exceções
export { ValidationException } from './exceptions/validation-exception.js';

// Apoio
export { randomInt, randomDigits } from './support/random.js';
export { normalizeUf, UFS } from './support/uf.js';
