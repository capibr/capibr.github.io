export {
    format,
    generate,
    isSupported,
    isValid,
    strip,
    supportedBanks,
    validate,
} from './conta-bancaria.js';
export type {
    AgenciaConta,
    ContaBancariaField,
    ContaBancariaReason,
    ContaBancariaResult,
} from './types.js';

// Re-exported from @capibr/core so callers need a single import.
export { ReasonCode } from '@capibr/core';
