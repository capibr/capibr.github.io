import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';
import { InvalidStateRuleException } from './invalid-state-rule-exception.js';
import { RULES } from './rules.js';
import { resolveUf, type StateInput, type StateUf } from './state.js';

/**
 * Valida números de IE (Inscrição Estadual), com a regra de cada um dos 27 estados.
 *
 * O estado escolhe a regra: a quantidade de dígitos, os dígitos iniciais fixos que
 * alguns estados exigem e os dígitos verificadores. Um número que falha em qualquer
 * deles é `bad_check_digit`; um estado que não é UF brasileira lança
 * {@link InvalidStateRuleException} (motivo `unknown_uf`).
 */
export class Ie extends AbstractValidatableDocument {
    private readonly uf: StateUf;

    /**
     * @param value A IE como foi digitada, com ou sem máscara (a IE de produtor rural de
     *   São Paulo mantém o `P` na frente).
     * @param state O código IBGE (`35`, `StateEnum.SP`, `'35'`) ou a sigla da UF em
     *   qualquer caixa (`'SP'`, `'sp'`).
     * @throws {@link InvalidStateRuleException} Quando o estado não é uma UF brasileira.
     */
    constructor(value: string, state: StateInput) {
        super(value);
        const uf = resolveUf(state);
        if (uf === null) {
            throw new InvalidStateRuleException('ie', this.sanitize(this._raw));
        }
        this.uf = uf;
    }

    /**
     * Gera uma IE válida do estado dado, sem máscara.
     *
     * Sorteia números com um dos tamanhos do estado e os dígitos iniciais fixos dele até
     * um passar em {@link validate}. Feito para dados de teste, não para caminho crítico.
     *
     * @throws {@link InvalidStateRuleException} Quando o estado não é uma UF brasileira.
     */
    static generate(state: StateInput): string {
        const uf = resolveUf(state);
        if (uf === null) {
            throw new InvalidStateRuleException('ie', '');
        }

        const { lengths, prefix } = RULES[uf];
        let candidate: string;
        do {
            candidate = randomDigits(lengths[randomInt(0, lengths.length - 1)], prefix);
        } while (!new Ie(candidate, uf).isValid());

        return candidate;
    }

    protected documentName(): string {
        return 'ie';
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);
        const rule = RULES[this.uf];
        const valid =
            rule.lengths.includes(digits.length) &&
            digits.startsWith(rule.prefix) &&
            new Set(digits).size > 1 &&
            rule.check(digits, this._raw);

        return valid ? null : ReasonCode.BadCheckDigit;
    }

    /** A UF é conhecida de antemão (ela escolhe a regra), então volta como metadado. */
    protected extractMeta(): DocumentMeta {
        return documentMeta({ uf: this.uf });
    }
}
