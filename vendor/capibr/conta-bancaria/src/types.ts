import type { ReasonCode } from '@capibr/core';

/**
 * Why a bank account did not validate: one of the {@link ReasonCode} values that apply to an
 * agency or an account (`invalid_format`, `wrong_length`, `bad_check_digit`), or
 * `unsupported_bank` when the bank code is not one whose check-digit rule this package
 * implements (the account is then never reported as valid).
 */
export type ContaBancariaReason =
    | typeof ReasonCode.InvalidFormat
    | typeof ReasonCode.WrongLength
    | typeof ReasonCode.BadCheckDigit
    | 'unsupported_bank';

/** Which input a failed validation refers to. */
export type ContaBancariaField = 'bank' | 'agencia' | 'conta';

/** Rich outcome of {@link validate}. */
export interface ContaBancariaResult {
    readonly valid: boolean;
    /** `null` when valid. */
    readonly reason: ContaBancariaReason | null;
    /** The input the reason refers to; `null` when valid. */
    readonly field: ContaBancariaField | null;
    /** The bank's three-digit COMPE code (`'001'`), or `null` when the code is not shaped like one. */
    readonly bank: string | null;
    /** The agency as {@link strip} gives it. */
    readonly agencia: string;
    /** The account as {@link strip} gives it. */
    readonly conta: string;
}

/** An agency and an account, as {@link format} and {@link generate} give them. */
export interface AgenciaConta {
    readonly agencia: string;
    readonly conta: string;
}
