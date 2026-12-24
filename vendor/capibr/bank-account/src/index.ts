export {
    format,
    generate,
    isSupported,
    isValid,
    strip,
    supportedBanks,
    validate,
} from './bank-account.js';
export type {
    BranchAndAccount,
    BankAccountField,
    BankAccountReason,
    BankAccountResult,
} from './types.js';

// Reexportados de @capibr/core para bastar um único import.
export { ReasonCode } from '@capibr/core';
