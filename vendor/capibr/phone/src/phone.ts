import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    ValidationException,
    type DocumentMeta,
} from '@capibr/core';
import { all as allDdds, info as dddInfo, type DddInfo } from '@capibr/ddd';
import { SHORT_CODES } from './short-codes.js';
import type { PhoneInfo, PhoneType } from './types.js';

/**
 * Séries dos códigos não geográficos (Código Não Geográfico, 10 dígitos discados depois do
 * prefixo nacional 0), Resolução Anatel 749/2022, art. 18.
 */
const NON_GEOGRAPHIC: ReadonlyMap<string, PhoneType> = new Map<string, PhoneType>([
    ['300', 'shared_cost'],
    ['303', 'shared_cost'],
    ['500', 'donation'],
    ['800', 'toll_free'],
    ['900', 'premium_rate'],
]);

/**
 * Valida números de telefone brasileiros pelo plano de numeração da Anatel (Resolução Anatel
 * 749/2022): números com código de área (fixo, celular, satélite), números não geográficos
 * (0300, 0303, 0500, 0800, 0900) e códigos curtos designados (190, 192 e outros).
 *
 * A entrada pode trazer o código do país (`+55`), o prefixo nacional `0`, um código de
 * seleção de prestadora (`0 21 11 ...`), espaços em branco ASCII, pontos, hífens e parênteses.
 */
export class Phone extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'phone';
    }

    /**
     * Gera um número válido do tipo dado, para dados de teste.
     *
     * Os celulares começam com 9 e os fixos com 2 a 5, as faixas em uso; o plano também reserva
     * 7 e 8 (celular) e 6 (fixo) para uso futuro.
     *
     * @param type O tipo de número (padrão `'mobile'`).
     * @param ddd O código de área dos números fixo, celular e satélite; um aleatório quando
     *   omitido. Os outros tipos o ignoram.
     * @param formatted Quando `true`, devolve a forma nacional ({@link format}).
     * @throws {@link ValidationException} (motivo `unknown_uf`) Quando `ddd` não é um Código
     *   Nacional em vigor.
     * @throws RangeError Quando `type` não é um {@link PhoneType}.
     */
    static generate(
        type: PhoneType = 'mobile',
        ddd: string | number | null = null,
        formatted = false,
    ): string {
        const value = Phone.draw(type, ddd);
        return formatted ? new Phone(value).format() : value;
    }

    private static draw(type: PhoneType, ddd: string | number | null): string {
        const shortCodes = [...SHORT_CODES].filter(([, t]) => t === type).map(([code]) => code);
        if (shortCodes.length > 0) {
            return shortCodes[randomInt(0, shortCodes.length - 1)] as string;
        }

        const series = [...NON_GEOGRAPHIC].filter(([, t]) => t === type).map(([s]) => s);
        if (series.length > 0) {
            return `0${series[randomInt(0, series.length - 1)] as string}${randomDigits(7)}`;
        }

        if (type !== 'mobile' && type !== 'landline' && type !== 'satellite') {
            throw new RangeError(`telefone: unknown type ${JSON.stringify(type)}`);
        }

        const area = Phone.areaCode(ddd);
        if (type === 'mobile') {
            return `${area}9${randomDigits(8)}`;
        }
        return type === 'landline'
            ? `${area}${randomInt(2, 5)}${randomDigits(7)}`
            : `${area}700${randomDigits(6)}`;
    }

    /** O código de área dado, conferido, ou um aleatório em vigor. */
    private static areaCode(ddd: string | number | null): string {
        if (ddd === null) {
            const codes = allDdds();
            return (codes[randomInt(0, codes.length - 1)] as { ddd: string }).ddd;
        }
        const entry = dddInfo(ddd);
        if (entry === null) {
            throw new ValidationException('phone', ReasonCode.UnknownUf, String(ddd));
        }
        return entry.ddd;
    }

    /**
     * Leva o número à forma nacional: tira espaços em branco ASCII, pontos, hífens e parênteses e
     * depois o código do país (`+55`, ou `55` antes de 10 ou 11 dígitos) e o prefixo nacional `0`
     * com um código de seleção de prestadora (`0` + 2 dígitos antes de 10 ou 11 dígitos) ou
     * sozinho (antes de 10 ou 11 dígitos). Um número não geográfico mantém o `0`. Qualquer outro
     * caractere fica, para que a validação o aponte como invalid_format.
     */
    protected sanitize(value: string): string {
        const s = value.replace(/[\t\n\v\f\r ().-]/g, '');
        if (s.startsWith('+55')) {
            return s.slice(3);
        }
        if (/^55\d{10,11}$/.test(s)) {
            return s.slice(2);
        }
        if (/^0[1-9]{2}\d{10,11}$/.test(s)) {
            return s.slice(3);
        }
        if (/^0\d{10,11}$/.test(s) && !Phone.isNonGeographic(s)) {
            return s.slice(1);
        }
        return s;
    }

    /** `true` para 0 + uma das séries não geográficas + 7 dígitos. */
    private static isNonGeographic(value: string): boolean {
        return /^0\d{10}$/.test(value) && NON_GEOGRAPHIC.has(value.slice(1, 4));
    }

    protected doValidate(): ReasonCode | null {
        const n = this.sanitize(this._raw);

        if (/\D/.test(n)) {
            return ReasonCode.InvalidFormat;
        }

        // Códigos curtos: 3 dígitos (art. 13), alguns com dígitos de extensão (art. 14, § 3º).
        if (n.length >= 3 && n.length <= 5) {
            return SHORT_CODES.has(n) ? null : ReasonCode.InvalidFormat;
        }

        // Um número que ainda começa com 0 só pode ser não geográfico (art. 18).
        if (n.startsWith('0')) {
            return Phone.isNonGeographic(n) ? null : ReasonCode.WrongLength;
        }

        // Código de área + código de usuário de 8 dígitos começando com 2 a 6 (art. 11), ou +
        // código de usuário de 9 dígitos começando com 7, 8 ou 9 (art. 12).
        const pattern = n.length === 10 ? /^[2-6]/ : n.length === 11 ? /^[7-9]/ : null;
        if (pattern === null) {
            return ReasonCode.WrongLength;
        }
        if (!pattern.test(n.slice(2))) {
            return ReasonCode.InvalidFormat;
        }

        return dddInfo(n.slice(0, 2)) === null ? ReasonCode.UnknownUf : null;
    }

    /** Tipo de um número válido e o estado do código de área, quando ele tem um. */
    protected extractMeta(normalized: string): DocumentMeta {
        const type = Phone.typeOf(normalized);
        // Um número válido com código de área tem um em vigor, então info() não é null aqui.
        const uf = Phone.hasAreaCode(type) ? (dddInfo(normalized.slice(0, 2)) as DddInfo).uf : null;
        return documentMeta({ type, uf });
    }

    private static hasAreaCode(type: PhoneType): boolean {
        return type === 'landline' || type === 'mobile' || type === 'satellite';
    }

    /**
     * Tipo de um número válido. Um número com código de área nunca casa com uma série não
     * geográfica nas posições 2 a 4: o código de usuário começa com 2 a 9, e toda série tem um 0
     * no meio.
     */
    private static typeOf(n: string): PhoneType {
        return (
            SHORT_CODES.get(n) ??
            NON_GEOGRAPHIC.get(n.slice(1, 4)) ??
            (n.length === 10 ? 'landline' : n.startsWith('700', 2) ? 'satellite' : 'mobile')
        );
    }

    /**
     * Tipo, código de área e estado de um número válido; `null` quando o número não é válido ou
     * foi aceito só pela lista de permissão (que não prova nada sobre o formato).
     */
    info(): PhoneInfo | null {
        const { meta, normalized } = this.validate();
        if (meta === null) {
            return null;
        }
        const type = meta.type as PhoneType;
        return {
            type,
            ddd: Phone.hasAreaCode(type) ? normalized.slice(0, 2) : null,
            uf: meta.uf,
        };
    }

    /**
     * O número na forma E.164 (`+5511987654321`) quando tem código de área; qualquer outro valor
     * volta como {@link strip} o devolve (melhor esforço, não valida).
     */
    formatE164(): string {
        const n = this.strip();
        return /^[1-9]\d{9,10}$/.test(n) ? `+55${n}` : n;
    }

    /**
     * Forma nacional: `(11) 2345-6789`, `(11) 98765-4321`, `0800 123 4567`; um código curto ou um
     * valor que não cabe em nenhuma máscara volta como {@link strip} o devolve.
     */
    protected mask(stripped: string): string {
        return stripped
            .replace(/^([1-9]\d)(\d{4})(\d{4})$/, '($1) $2-$3')
            .replace(/^([1-9]\d)(\d{5})(\d{4})$/, '($1) $2-$3')
            .replace(/^(0\d{3})(\d{3})(\d{4})$/, '$1 $2 $3');
    }
}
