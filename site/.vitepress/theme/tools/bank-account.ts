// Lógica da ferramenta de agência e conta de /ferramentas. Roda o @capibr/bank-account a partir do
// código copiado em vendor, para a ferramenta mostrar o que o pacote devolve: validate(),
// format() e generate() para os quatro bancos que publicam a própria regra de dígito verificador.
import {
    format,
    generate,
    isSupported,
    isValid,
    strip,
    supportedBanks,
    validate,
    type BankAccountResult,
    type BranchAndAccount,
} from '@capibr/bank-account';
import { clampCount } from './shared';

export { format, generate, isSupported, isValid, strip, supportedBanks, validate };

export interface BankInfo {
    /** Código COMPE, como o supportedBanks() devolve. */
    code: string;
    name: string;
    /** Como o banco escreve a agência, para a dica abaixo dos campos. */
    branch: string;
    /** Como o banco escreve a conta. */
    account: string;
    /** Uma agência e uma conta que passam, do spec/bank-account.json. */
    example: BranchAndAccount;
}

/** Os bancos conferidos, na ordem do supportedBanks(), com os seus leiautes. */
export const BANKS: readonly BankInfo[] = [
    {
        code: '001',
        name: 'Banco do Brasil',
        branch: '4 dígitos e o dígito verificador (0 a 9 ou X)',
        account: 'até 8 dígitos e o dígito verificador (0 a 9 ou X)',
        example: { branch: '1234-3', account: '12345678-9' },
    },
    {
        code: '033',
        name: 'Santander',
        branch: '4 dígitos, sem dígito verificador',
        account: 'até 8 dígitos e o dígito verificador, calculado com a agência',
        example: { branch: '2001', account: '01038237-7' },
    },
    {
        code: '237',
        name: 'Bradesco',
        branch: '4 dígitos e o dígito verificador (0 a 9 ou P)',
        account: 'até 7 dígitos e o dígito verificador (0 a 9 ou P)',
        example: { branch: '9999-6', account: '1234567-4' },
    },
    {
        code: '341',
        name: 'Itaú',
        branch: '4 dígitos, sem dígito verificador',
        account: 'até 5 dígitos e o DAC, calculado com a agência',
        example: { branch: '0057', account: '72192-0' },
    },
];

/** O banco de `code`, ou undefined quando o pacote não o confere. */
export function bankInfo(code: string): BankInfo | undefined {
    return BANKS.find((bank) => bank.code === code);
}

const FIELD_NAMES: Record<string, string> = {
    bank: 'banco',
    branch: 'agência',
    account: 'conta',
};

/** O que cada motivo quer dizer, para o campo a que ele se refere. */
export function explainAccountReason(reason: string | null, field: string | null): string | null {
    if (!reason) return null;
    const where = FIELD_NAMES[field ?? ''] ?? '';
    switch (reason) {
        case 'unsupported_bank':
            return 'Banco fora da lista: o pacote confere só o Banco do Brasil (001), o Santander (033), o Bradesco (237) e o Itaú (341), e nunca dá outro banco como válido.';
        case 'invalid_format':
            return `Caractere que não cabe na ${where}: só dígitos, e no dígito verificador também a letra do banco (X no Banco do Brasil, P no Bradesco).`;
        case 'wrong_length':
            return `Quantidade errada de dígitos na ${where} para este banco.`;
        case 'bad_check_digit':
            return `O dígito verificador da ${where} não confere.`;
        default:
            return null;
    }
}

export interface AccountOutcome {
    valid: boolean;
    /** O que o validate() devolve. */
    result: BankAccountResult;
    /** O que o format() devolve. */
    formatted: BranchAndAccount;
    /** O motivo em palavras simples, ou null quando é válido. */
    reasonText: string | null;
}

/** O que o pacote diz sobre a agência e a conta que a pessoa digitou. */
export function inspectAccount(bank: string, branch: string, account: string): AccountOutcome {
    const result = validate(bank, branch, account);
    return {
        valid: result.valid,
        result,
        formatted: format(bank, branch, account),
        reasonText: explainAccountReason(result.reason, result.field),
    };
}

/** `count` agências e contas de `bank` (entre 1 e 100), como o generate() as devolve. */
export function generateAccounts(
    bank: string,
    count: number,
    formatted: boolean,
): BranchAndAccount[] {
    return Array.from({ length: clampCount(count) }, () => generate(bank, formatted));
}

/** Uma linha da lista gerada: 'agência 1234-3, conta 00012345-5'. */
export function accountLine(item: BranchAndAccount): string {
    return `agência ${item.branch}, conta ${item.account}`;
}
