import type { ReasonCode } from '@capibr/core';

/**
 * Por que uma conta bancária não validou: um dos valores de {@link ReasonCode} que se aplicam a
 * agência ou conta (`invalid_format`, `wrong_length`, `bad_check_digit`), ou
 * `unsupported_bank` quando o código do banco não é um cuja regra de dígito verificador este
 * pacote implementa (e a conta então nunca é dada como válida).
 */
export type BankAccountReason =
    | typeof ReasonCode.InvalidFormat
    | typeof ReasonCode.WrongLength
    | typeof ReasonCode.BadCheckDigit
    | 'unsupported_bank';

/** A que entrada uma validação que falhou se refere. */
export type BankAccountField = 'bank' | 'branch' | 'account';

/** Resultado detalhado de {@link validate}. */
export interface BankAccountResult {
    readonly valid: boolean;
    /** `null` quando é válido. */
    readonly reason: BankAccountReason | null;
    /** A entrada a que o motivo se refere; `null` quando é válido. */
    readonly field: BankAccountField | null;
    /**
     * O código COMPE de três dígitos do banco (`'001'`), ou `null` quando o código não tem essa
     * forma.
     */
    readonly bank: string | null;
    /** A agência como {@link strip} a devolve. */
    readonly branch: string;
    /** A conta como {@link strip} a devolve. */
    readonly account: string;
}

/** Uma agência e uma conta, como {@link format} e {@link generate} as devolvem. */
export interface BranchAndAccount {
    readonly branch: string;
    readonly account: string;
}
