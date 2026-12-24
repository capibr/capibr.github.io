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

/** Tudo o que os 44 caracteres de uma chave de acesso válida dizem. */
export interface ChaveNfeInfo {
    /** O estado do emitente, como `SP` (do cUF, posições 1 e 2). */
    readonly uf: string;
    /** O código IBGE do estado, como `35` (cUF). */
    readonly ufCode: string;
    /** Ano de emissão, 2000 mais os dois dígitos do AAMM (posições 3 e 4). */
    readonly year: number;
    /** Mês de emissão, de 1 a 12 (posições 5 e 6). */
    readonly month: number;
    /** O emitente: um CNPJ de 14 caracteres ou um CPF de 11 dígitos (posições 7 a 20). */
    readonly issuer: string;
    /** `cnpj` ou `cpf`. */
    readonly issuerType: 'cnpj' | 'cpf';
    /** O código do modelo, como `55` (mod, posições 21 e 22). */
    readonly model: string;
    /** O nome do modelo, como `NF-e`. */
    readonly modelName: string;
    /** O modelo como identificador curto, como `nfe` (também em `meta.type`). */
    readonly modelType: string;
    /** A série, 3 dígitos (serie, posições 23 a 25). */
    readonly series: string;
    /** O número do documento, 9 dígitos (posições 26 a 34). */
    readonly number: string;
    /** A forma de emissão (tpEmis, posição 35). */
    readonly emissionType: string;
    /** O site autorizador (nSiteAutoriz) de NFCom, NF3e, NFAg, NFGas e DC-e; senão `null`. */
    readonly site: string | null;
    /** O tipo de emitente (tpEmit) da DC-e; senão `null`. */
    readonly issuerKind: string | null;
    /** O código numérico (cNF e seus equivalentes): 8 dígitos, ou 7 ou 6 em alguns modelos. */
    readonly numericCode: string;
    /** O dígito verificador (cDV, posição 44). */
    readonly checkDigit: string;
}

/** Códigos IBGE das 27 unidades federativas. */
const UFS: Readonly<Record<string, string>> = {
    '11': 'RO',
    '12': 'AC',
    '13': 'AM',
    '14': 'RR',
    '15': 'PA',
    '16': 'AP',
    '17': 'TO',
    '21': 'MA',
    '22': 'PI',
    '23': 'CE',
    '24': 'RN',
    '25': 'PB',
    '26': 'PE',
    '27': 'AL',
    '28': 'SE',
    '29': 'BA',
    '31': 'MG',
    '32': 'ES',
    '33': 'RJ',
    '35': 'SP',
    '41': 'PR',
    '42': 'SC',
    '43': 'RS',
    '50': 'MS',
    '51': 'MT',
    '52': 'GO',
    '53': 'DF',
};

/**
 * Os modelos de documento cuja chave de acesso tem este layout, com nome, identificador
 * curto e o tamanho do código numérico: 8 (cNF depois do tpEmis), 7 (nSiteAutoriz e depois
 * o código) ou 6 (DC-e: tpEmit, nSiteAutoriz e depois o código).
 */
const MODELS: Readonly<Record<string, readonly [string, string, number]>> = {
    '55': ['NF-e', 'nfe', 8],
    '57': ['CT-e', 'cte', 8],
    '58': ['MDF-e', 'mdfe', 8],
    '62': ['NFCom', 'nfcom', 7],
    '63': ['BP-e', 'bpe', 8],
    '64': ['GTV-e', 'gtve', 8],
    '65': ['NFC-e', 'nfce', 8],
    '66': ['NF3e', 'nf3e', 7],
    '67': ['CT-e OS', 'cteos', 8],
    '75': ['NFAg', 'nfag', 7],
    '76': ['NFGas', 'nfgas', 7],
    '99': ['DC-e', 'dce', 6],
};

/**
 * Tamanho de `value` em bytes UTF-8. O strlen() do PHP conta bytes; contar do mesmo
 * jeito aqui mantém o motivo igual nas linguagens quando a entrada tem caracteres fora
 * do ASCII (com entrada ASCII é o próprio tamanho da string).
 */
function byteLength(value: string): number {
    return new TextEncoder().encode(value).length;
}

/**
 * Dígito verificador de módulo 11 sobre os 43 primeiros caracteres, cada um valendo o seu
 * código ASCII menos 48 (dígitos valem 0 a 9, letras de A a Z valem 17 a 42): pesos de 2 a
 * 9 a partir do caractere mais à direita, recomeçando em 2; 0 quando o resto é 0 ou 1,
 * senão 11 menos o resto.
 */
function checkDigit(chars: string): number {
    let sum = 0;
    for (let i = chars.length - 1, w = 2; i >= 0; i--, w = w === 9 ? 2 : w + 1) {
        sum += (chars.charCodeAt(i) - 48) * w;
    }
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
}

/**
 * Valida, formata, decodifica e gera a chave de acesso de 44 caracteres de NF-e, NFC-e,
 * CT-e, CT-e OS, MDF-e, BP-e, GTV-e, NF3e, NFCom, NFAg, NFGas e DC-e.
 *
 * Confere o tamanho, os caracteres (letras só nas 12 primeiras posições do CNPJ do
 * emitente, como o CNPJ alfanumérico permite), o estado, o mês, o modelo, o dígito
 * verificador (módulo 11) e o CNPJ (por meio de `@capibr/cnpj`) ou o CPF (por meio de
 * `@capibr/cpf`) do emitente.
 */
export class ChaveNfe extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'chave-nfe';
    }

    /**
     * Gera uma chave de acesso válida.
     *
     * @param model O código do modelo (`55`, NF-e, por padrão).
     * @param formatted Quando `true`, devolve a chave em grupos de 4 caracteres.
     * @param alphanumeric Quando `true`, o emitente é um CNPJ alfanumérico.
     * @throws {RangeError} Quando `model` não é um dos modelos conhecidos.
     */
    static generate(model = '55', formatted = false, alphanumeric = false): string {
        if (!Object.hasOwn(MODELS, model)) {
            throw new RangeError(`Unknown model: ${model}`);
        }
        const ufs = Object.keys(UFS);
        const body =
            (ufs[randomInt(0, ufs.length - 1)] as string) +
            randomDigits(2) +
            String(randomInt(1, 12)).padStart(2, '0') +
            Cnpj.generate(false, alphanumeric) +
            model +
            randomDigits(21);
        const key = body + checkDigit(body);
        return formatted ? new ChaveNfe(key).format() : key;
    }

    /**
     * A chave mantém letras (CNPJ alfanumérico), então não dá para limpar deixando só dígitos:
     * remove os separadores (espaço em branco ASCII, '.', '/' e '-') e põe as letras ASCII em
     * maiúscula. Qualquer outro caractere fica, para que a validação o aponte como
     * invalid_format.
     */
    protected sanitize(value: string): string {
        return value.replace(/[\t\n\v\f\r ./-]/g, '').replace(/[a-z]/g, (c) => c.toUpperCase());
    }

    protected doValidate(): ReasonCode | null {
        const value = this.sanitize(this._raw);

        // 44 caracteres, contados em bytes UTF-8 como no PHP.
        if (byteLength(value) !== 44) {
            return ReasonCode.WrongLength;
        }
        // As posições 7 a 18 (o corpo do CNPJ) podem ter letras; todas as outras são dígitos.
        // O valor tem 44 bytes, então casar estes 44 caracteres ASCII cobre o valor todo.
        if (!/\d{6}[0-9A-Z]{12}\d{26}/.test(value)) {
            return ReasonCode.InvalidFormat;
        }
        if (!Object.hasOwn(UFS, value.slice(0, 2))) {
            return ReasonCode.UnknownUf;
        }
        const month = Number(value.slice(4, 6));
        if (month < 1 || month > 12 || !Object.hasOwn(MODELS, value.slice(20, 22))) {
            return ReasonCode.InvalidFormat;
        }
        if (String(checkDigit(value.slice(0, 43))) !== value[43]) {
            return ReasonCode.BadCheckDigit;
        }
        return ChaveNfe.issuerType(value) === null ? ReasonCode.BadCheckDigit : null;
    }

    /**
     * `cnpj` quando as posições 7 a 20 são um CNPJ válido, `cpf` quando são 000 seguido de um
     * CPF válido (o MOC completa o CPF com zeros à esquerda); senão `null`.
     */
    private static issuerType(value: string): 'cnpj' | 'cpf' | null {
        const issuer = value.slice(6, 20);
        if (new Cnpj(issuer).isValid()) {
            return 'cnpj';
        }
        return issuer.startsWith('000') && new Cpf(issuer.slice(3)).isValid() ? 'cpf' : null;
    }

    /**
     * Os campos decodificados de uma chave válida, ou `null`. As listas de permissão e de bloqueio
     * não são consultadas.
     */
    parse(): ChaveNfeInfo | null {
        if (this.doValidate() !== null) {
            return null;
        }
        const value = this.sanitize(this._raw);
        const issuerType = ChaveNfe.issuerType(value) as 'cnpj' | 'cpf';
        const model = value.slice(20, 22);
        const [modelName, modelType, codeSize] = MODELS[model] as readonly [string, string, number];

        return {
            uf: UFS[value.slice(0, 2)] as string,
            ufCode: value.slice(0, 2),
            year: 2000 + Number(value.slice(2, 4)),
            month: Number(value.slice(4, 6)),
            issuer: value.slice(issuerType === 'cnpj' ? 6 : 9, 20),
            issuerType,
            model,
            modelName,
            modelType,
            series: value.slice(22, 25),
            number: value.slice(25, 34),
            emissionType: value[34] as string,
            site: codeSize < 8 ? (value[codeSize === 7 ? 35 : 36] as string) : null,
            issuerKind: codeSize === 6 ? (value[35] as string) : null,
            numericCode: value.slice(43 - codeSize, 43),
            checkDigit: value[43] as string,
        };
    }

    /** O estado, o modelo (`nfe`, `cte` e assim por diante) e se o CNPJ do emitente tem letras. */
    protected extractMeta(normalized: string): DocumentMeta {
        return documentMeta({
            uf: UFS[normalized.slice(0, 2)] as string,
            type: (MODELS[normalized.slice(20, 22)] as readonly [string, string, number])[1],
            isAlphanumeric: /[A-Z]/.test(normalized),
        });
    }

    /** Grupos de 4 caracteres separados por espaço, como o DANFE imprime a chave. */
    protected mask(stripped: string): string {
        return /^[0-9A-Z]{44}$/.test(stripped)
            ? (stripped.match(/.{4}/g) as string[]).join(' ')
            : stripped;
    }
}
