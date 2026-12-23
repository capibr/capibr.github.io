// Lógica da ferramenta de agência e conta de /ferramentas. Roda o @capibr/conta-bancaria a partir
// do código copiado em vendor, para a ferramenta mostrar o que o pacote devolve: validate(),
// format() e generate() para os quatro bancos que publicam a própria regra de dígito verificador.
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
    /** Código COMPE, como o supportedBanks() devolve. */
    code: string;
    name: string;
    /** Como o banco escreve a agência, para a dica abaixo dos campos. */
    agencia: string;
    /** Como o banco escreve a conta. */
    conta: string;
    /** Uma agência e uma conta que passam, do spec/conta-bancaria.json. */
    example: AgenciaConta;
}

/** Os bancos conferidos, na ordem do supportedBanks(), com os seus leiautes. */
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

/** O banco de `code`, ou undefined quando o pacote não o confere. */
export function bankInfo(code: string): BankInfo | undefined {
    return BANKS.find((bank) => bank.code === code);
}

const FIELD_NAMES: Record<string, string> = {
    bank: 'banco',
    agencia: 'agência',
    conta: 'conta',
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
    result: ContaBancariaResult;
    /** O que o format() devolve. */
    formatted: AgenciaConta;
    /** O motivo em palavras simples, ou null quando é válido. */
    reasonText: string | null;
}

/** O que o pacote diz sobre a agência e a conta que a pessoa digitou. */
export function inspectAccount(bank: string, agencia: string, conta: string): AccountOutcome {
    const result = validate(bank, agencia, conta);
    return {
        valid: result.valid,
        result,
        formatted: format(bank, agencia, conta),
        reasonText: explainAccountReason(result.reason, result.field),
    };
}

/** `count` agências e contas de `bank` (entre 1 e 100), como o generate() as devolve. */
export function generateAccounts(bank: string, count: number, formatted: boolean): AgenciaConta[] {
    return Array.from({ length: clampCount(count) }, () => generate(bank, formatted));
}

/** Uma linha da lista gerada: 'agência 1234-3, conta 00012345-5'. */
export function accountLine(item: AgenciaConta): string {
    return `agência ${item.agencia}, conta ${item.conta}`;
}
