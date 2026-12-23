// Plain-language explanation (pt-BR) of each reason code. The codes themselves
// are stable and never translated: they come from spec/schema/reasons.json.

/** The documents that have a tool on /ferramentas. */
export type ToolDocument =
    | 'cpf'
    | 'cnpj'
    | 'pix'
    | 'ie'
    | 'cnh'
    | 'renavam'
    | 'placa'
    | 'titulo-eleitor'
    | 'certidao'
    | 'pis'
    | 'cns'
    | 'cartao'
    | 'cep';

/** What each code means, for any document. */
export const reasonText: Record<string, string> = {
    invalid_format: 'Caracteres ou formato errados.',
    wrong_length: 'Quantidade errada de caracteres.',
    bad_check_digit: 'Os dígitos verificadores não conferem.',
    unknown_uf: 'O estado (UF) informado não existe.',
    known_invalid: 'Sequência reservada que nunca é emitida.',
    denied: 'O valor está numa lista de bloqueio passada por quem chamou.',
};

/** The same codes, said the way each document needs them. */
const byDocument: Record<ToolDocument, Partial<Record<string, string>>> = {
    cpf: {
        wrong_length: 'Quantidade errada de dígitos: o CPF tem 11.',
        bad_check_digit: 'Os dois dígitos verificadores não conferem.',
        known_invalid: 'Sequência reservada que nunca é emitida, como 111.111.111-11.',
    },
    cnpj: {
        invalid_format:
            'Caractere fora de 0-9 e A-Z nas 12 primeiras posições, ou letra nos dois dígitos verificadores.',
        wrong_length: 'Quantidade errada de caracteres: o CNPJ tem 14, sem contar a máscara.',
        bad_check_digit: 'Os dois dígitos verificadores não conferem.',
        known_invalid: 'Sequência reservada que nunca é emitida, como 00.000.000/0000-00.',
    },
    pix: {
        invalid_format:
            'Não tem a forma de nenhum dos cinco tipos de chave (CPF ou CNPJ só com dígitos, e-mail, telefone com + ou chave aleatória).',
        bad_check_digit: 'Tem 11 ou 14 dígitos, mas não é um CPF nem um CNPJ válido.',
    },
    ie: {
        bad_check_digit:
            'Não segue a regra do estado: quantidade de dígitos, dígitos iniciais ou dígito verificador.',
        unknown_uf: 'O estado informado não é uma das 27 UFs.',
    },
    cnh: {
        wrong_length: 'Quantidade errada de dígitos: a CNH tem 11.',
        bad_check_digit: 'Os dois dígitos verificadores não conferem.',
        known_invalid: 'Todos os dígitos iguais, como 11111111111: nunca é emitida.',
    },
    renavam: {
        wrong_length:
            'Quantidade errada de dígitos: o RENAVAM tem 11. O antigo, de 9, entra com 00 na frente.',
        bad_check_digit: 'O dígito verificador não confere.',
        known_invalid: 'Todos os dígitos iguais, como 11111111111: nunca é atribuído.',
    },
    placa: {
        invalid_format: 'Não segue o padrão Mercosul (ABC1D23) nem o antigo (ABC-1234).',
        wrong_length: 'Quantidade errada de letras e números: a placa tem 7.',
    },
    'titulo-eleitor': {
        wrong_length: 'Quantidade errada de dígitos: o título tem 12.',
        bad_check_digit: 'Os dois dígitos verificadores não conferem.',
        unknown_uf: 'O código do estado (dígitos 9 e 10) não vai de 01 a 28.',
        known_invalid: 'Todos os dígitos iguais, como 1111 1111 1111: nunca é emitido.',
    },
    certidao: {
        wrong_length: 'Quantidade errada de dígitos: a matrícula tem 32.',
        bad_check_digit: 'Os dois dígitos verificadores, no fim da matrícula, não conferem.',
    },
    pis: {
        wrong_length: 'Quantidade errada de dígitos: o PIS tem 11.',
        bad_check_digit: 'O dígito verificador não confere.',
        known_invalid: 'Sequência reservada que nunca é emitida, como 111.11111.11-1.',
    },
    cns: {
        invalid_format: 'O primeiro dígito não é 1, 2, 7, 8 nem 9: não é uma faixa de CNS.',
        wrong_length: 'Quantidade errada de dígitos: o CNS tem 15.',
        bad_check_digit: 'Não segue a regra do tipo de cartão (definitivo ou provisório).',
    },
    cartao: {
        wrong_length: 'Quantidade errada de dígitos: o cartão tem de 8 a 19.',
        bad_check_digit: 'Não passa no algoritmo de Luhn.',
        known_invalid: 'Um dígito só, repetido, como 0000 0000 0000 0000: nunca é um cartão.',
    },
    cep: {
        wrong_length: 'Quantidade errada de dígitos: o CEP tem 8.',
    },
};

/** The explanation of `code` for `document`, or null when there is no code. */
export function explainReason(document: ToolDocument, code: string | null): string | null {
    if (!code) return null;
    return byDocument[document][code] ?? reasonText[code] ?? null;
}
