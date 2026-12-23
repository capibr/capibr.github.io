// Logic behind the bank account tool on /ferramentas. It runs
// @capibr/conta-bancaria from the vendored source, so the tool shows what the
// package returns: validate(), format() and generate() for the four banks whose
// check-digit rule the bank itself publishes.
import {
    format,
    generate,
    isSupported,
    isValid,
    strip,
    supportedBanks,
    validate,
    type AgenciaConta,
    type ContaBancariaResult,
} from '@capibr/conta-bancaria';
import { clampCount } from './shared';

export { format, generate, isSupported, isValid, strip, supportedBanks, validate };

export interface BankInfo {
    /** COMPE code, as supportedBanks() gives it. */
    code: string;
    name: string;
    /** How the bank lays out the agency, for the hint under the fields. */
    agencia: string;
    /** How the bank lays out the account. */
    conta: string;
    /** An agency and an account that pass, from spec/conta-bancaria.json. */
    example: AgenciaConta;
}

/** The supported banks, in the order of supportedBanks(), with their layouts. */
export const BANKS: readonly BankInfo[] = [
    {
        code: '001',
        name: 'Banco do Brasil',
        agencia: '4 dígitos e o dígito verificador (0 a 9 ou X)',
        conta: 'até 8 dígitos e o dígito verificador (0 a 9 ou X)',
        example: { agencia: '1234-3', conta: '12345678-9' },
    },
    {
        code: '033',
        name: 'Santander',
        agencia: '4 dígitos, sem dígito verificador',
        conta: 'até 8 dígitos e o dígito verificador, calculado com a agência',
        example: { agencia: '2001', conta: '01038237-7' },
    },
    {
        code: '237',
        name: 'Bradesco',
        agencia: '4 dígitos e o dígito verificador (0 a 9 ou P)',
        conta: 'até 7 dígitos e o dígito verificador (0 a 9 ou P)',
        example: { agencia: '9999-6', conta: '1234567-4' },
    },
    {
        code: '341',
        name: 'Itaú',
        agencia: '4 dígitos, sem dígito verificador',
        conta: 'até 5 dígitos e o DAC, calculado com a agência',
        example: { agencia: '0057', conta: '72192-0' },
    },
];

/** The bank of `code`, or undefined when the package does not support it. */
export function bankInfo(code: string): BankInfo | undefined {
    return BANKS.find((bank) => bank.code === code);
}

const FIELD_NAMES: Record<string, string> = {
    bank: 'banco',
    agencia: 'agência',
    conta: 'conta',
};

/** What each reason means, for the field it refers to. */
export function explainContaReason(reason: string | null, field: string | null): string | null {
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

export interface ContaOutcome {
    valid: boolean;
    /** What validate() returns. */
    result: ContaBancariaResult;
    /** What format() returns. */
    formatted: AgenciaConta;
    /** The reason in plain words, or null when valid. */
    reasonText: string | null;
}

/** What the package says about the agency and the account the visitor typed. */
export function inspectConta(bank: string, agencia: string, conta: string): ContaOutcome {
    const result = validate(bank, agencia, conta);
    return {
        valid: result.valid,
        result,
        formatted: format(bank, agencia, conta),
        reasonText: explainContaReason(result.reason, result.field),
    };
}

/** `count` agencies and accounts of `bank` (clamped to 1..100), as generate() gives them. */
export function generateContas(bank: string, count: number, formatted: boolean): AgenciaConta[] {
    return Array.from({ length: clampCount(count) }, () => generate(bank, formatted));
}

/** One line of the generated list: 'agência 1234-3, conta 00012345-5'. */
export function contaLine(item: AgenciaConta): string {
    return `agência ${item.agencia}, conta ${item.conta}`;
}
