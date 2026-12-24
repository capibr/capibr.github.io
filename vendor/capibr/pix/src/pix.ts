import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';
import { Cnpj } from '@capibr/cnpj';
import { Cpf } from '@capibr/cpf';

/** Os cinco tipos de chave PIX (DICT do Banco Central). */
export type PixKeyType = 'cpf' | 'cnpj' | 'email' | 'phone' | 'evp';

/**
 * Chave aleatória (EVP): um UUID em grupos hexadecimais 8-4-4-4-12, de qualquer versão e em
 * qualquer caixa.
 */
const EVP = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/**
 * Chave telefone em E.164: '+', um primeiro dígito diferente de zero, de 3 a 15 dígitos ao todo.
 */
const PHONE = /^\+[1-9][0-9]\d{1,13}$/;
/**
 * Formato pragmático de e-mail: algo, '@', algo, '.', algo, sem '@' nem espaço em branco
 * ASCII nas partes. A classe é escrita por extenso (e não `\s`) porque em JavaScript `\s`
 * também casa espaços Unicode, e no PHP só os ASCII.
 */
const EMAIL = /^[^@\t\n\v\f\r ]+@[^@\t\n\v\f\r ]+\.[^@\t\n\v\f\r ]+$/;
/** O DICT limita a chave e-mail a 77 caracteres. */
const EMAIL_MAX_LENGTH = 77;
/**
 * O que o trim() do PHP remove: espaço, tabulação, quebra de linha, retorno de carro, NUL e
 * tabulação vertical.
 */
const TRIMMED = new Set([' ', '\t', '\n', '\r', '\0', '\v']);
/** Os 67 códigos de área (DDD) que a Anatel atribui no Brasil, usados pelo gerador de telefone. */
const DDDS: readonly string[] = [
    '11',
    '12',
    '13',
    '14',
    '15',
    '16',
    '17',
    '18',
    '19',
    '21',
    '22',
    '24',
    '27',
    '28',
    '31',
    '32',
    '33',
    '34',
    '35',
    '37',
    '38',
    '41',
    '42',
    '43',
    '44',
    '45',
    '46',
    '47',
    '48',
    '49',
    '51',
    '53',
    '54',
    '55',
    '61',
    '62',
    '63',
    '64',
    '65',
    '66',
    '67',
    '68',
    '69',
    '71',
    '73',
    '74',
    '75',
    '77',
    '79',
    '81',
    '82',
    '83',
    '84',
    '85',
    '86',
    '87',
    '88',
    '89',
    '91',
    '92',
    '93',
    '94',
    '95',
    '96',
    '97',
    '98',
    '99',
];

/**
 * Tamanho de `value` em bytes UTF-8. O strlen() do PHP conta bytes; contar do mesmo
 * jeito aqui mantém o limite do e-mail igual nas linguagens (com entrada ASCII é o
 * próprio tamanho da string).
 */
function byteLength(value: string): number {
    return new TextEncoder().encode(value).length;
}

/**
 * Valida chaves PIX (DICT do Banco Central), uma composição dos cinco tipos de chave:
 * CPF, CNPJ, e-mail, telefone (E.164) e a chave aleatória (EVP, um UUID).
 *
 * A validação confere só formato e dígito verificador (as chaves CPF e CNPJ passam pelos
 * próprios validadores); não verifica se a chave está registrada no DICT, o que exige
 * consulta online. O tipo detectado fica em `meta.keyType`.
 */
export class Pix extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'pix';
    }

    /**
     * Gera uma chave PIX válida do tipo dado (uma chave aleatória por padrão).
     *
     * As chaves CPF e CNPJ vêm sem máscara; o e-mail usa o domínio reservado `example.com`;
     * o telefone é um celular brasileiro em E.164 (`+55`, um DDD real e 9 dígitos começando
     * por 9). Só para dados de teste: nenhuma delas está registrada no DICT.
     *
     * @throws {RangeError} Quando `type` não é um dos valores de {@link PixKeyType}.
     */
    static generate(type: PixKeyType = 'evp'): string {
        switch (type) {
            case 'cpf':
                return Cpf.generate();
            case 'cnpj':
                return Cnpj.generate();
            case 'email':
                return `pix${randomDigits(8)}@example.com`;
            case 'phone':
                return `+55${DDDS[randomInt(0, DDDS.length - 1)]}9${randomDigits(8)}`;
            case 'evp':
                return Pix.randomUuid();
            default:
                throw new RangeError(`Unknown PIX key type: ${String(type)}`);
        }
    }

    /** Um UUID versão 4 aleatório, em minúsculas. */
    private static randomUuid(): string {
        const hex = (count: number): string => {
            let out = '';
            for (let i = 0; i < count; i++) {
                out += randomInt(0, 15).toString(16);
            }
            return out;
        };
        const variant = '89ab'[randomInt(0, 3)];

        return `${hex(8)}-${hex(4)}-4${hex(3)}-${variant}${hex(3)}-${hex(12)}`;
    }

    /**
     * Chaves PIX não são só dígitos: o valor fica como foi digitado, sem os caracteres das
     * pontas que o trim() do PHP remove (espaço, tabulação, quebra de linha, retorno de
     * carro, NUL e tabulação vertical), para que todas as linguagens aparem do mesmo jeito.
     */
    protected sanitize(value: string): string {
        let start = 0;
        while (TRIMMED.has(value.charAt(start))) {
            start++;
        }
        let end = value.length;
        while (TRIMMED.has(value.charAt(end - 1))) {
            end--;
        }
        return value.slice(start, end);
    }

    protected doValidate(): ReasonCode | null {
        const value = this.sanitize(this._raw);

        switch (Pix.detectType(value)) {
            case 'cpf':
                return new Cpf(value).isValid() ? null : ReasonCode.BadCheckDigit;
            case 'cnpj':
                return new Cnpj(value).isValid() ? null : ReasonCode.BadCheckDigit;
            case null:
                return ReasonCode.InvalidFormat;
            default:
                return null;
        }
    }

    /**
     * Classifica a chave pelo formato. A ordem importa: '+' e '@' não deixam dúvida; o UUID
     * é verificado antes dos tamanhos só de dígitos do CPF (11) e do CNPJ (14).
     */
    private static detectType(value: string): PixKeyType | null {
        if (value.startsWith('+')) {
            return PHONE.test(value) ? 'phone' : null;
        }
        if (value.includes('@')) {
            return byteLength(value) <= EMAIL_MAX_LENGTH && EMAIL.test(value) ? 'email' : null;
        }
        if (EVP.test(value)) {
            return 'evp';
        }
        if (/^\d{11}$/.test(value)) {
            return 'cpf';
        }
        if (/^\d{14}$/.test(value)) {
            return 'cnpj';
        }
        return null;
    }

    /** O tipo de chave detectado. */
    protected extractMeta(normalized: string): DocumentMeta {
        return documentMeta({ keyType: Pix.detectType(normalized) });
    }
}
