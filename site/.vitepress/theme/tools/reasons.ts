// Explicação em linguagem simples (em português) de cada código de motivo. Os códigos em si são
// estáveis e nunca traduzidos: vêm do spec/schema/reasons.json.

/** Os documentos que têm ferramenta em /ferramentas. */
export type ToolDocument =
    | 'cpf'
    | 'cnpj'
    | 'pix'
    | 'ie'
    | 'cnh'
    | 'renavam'
    | 'license-plate'
    | 'titulo-eleitor'
    | 'certidao'
    | 'pis'
    | 'cns'
    | 'payment-card'
    | 'cep'
    | 'boleto'
    | 'pix-copia-e-cola'
    | 'chave-nfe'
    | 'phone'
    | 'rg';

/** O que cada código quer dizer, para qualquer documento. */
export const reasonText: Record<string, string> = {
    invalid_format: 'Caracteres ou formato errados.',
    wrong_length: 'Quantidade errada de caracteres.',
    bad_check_digit: 'Os dígitos verificadores não conferem.',
    unknown_uf: 'O estado (UF) informado não existe.',
    known_invalid: 'Sequência reservada que nunca é emitida.',
    denied: 'O valor está numa lista de bloqueio passada por quem chamou.',
};

/** Os mesmos códigos, ditos do jeito que cada documento precisa. */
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
    'license-plate': {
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
    'payment-card': {
        wrong_length: 'Quantidade errada de dígitos: o cartão tem de 8 a 19.',
        bad_check_digit: 'Não passa no algoritmo de Luhn.',
        known_invalid: 'Um dígito só, repetido, como 0000 0000 0000 0000: nunca é um cartão.',
    },
    cep: {
        wrong_length: 'Quantidade errada de dígitos: o CEP tem 8.',
    },
    boleto: {
        invalid_format:
            'Não tem a forma de um boleto: arrecadação com segmento ou identificação do valor fora da tabela, ou linha que não combina com o primeiro dígito (8 é sempre arrecadação).',
        wrong_length:
            'Quantidade errada de dígitos: o código de barras tem 44, a linha digitável tem 47 (bancário) ou 48 (arrecadação).',
        bad_check_digit:
            'Um dígito verificador de campo ou o dígito verificador geral não confere.',
    },
    'pix-copia-e-cola': {
        invalid_format:
            'A estrutura de campos não fecha, falta um campo obrigatório ou um valor está fora do permitido (como a chave Pix ou a moeda).',
        wrong_length:
            'Um campo tem tamanho fora do permitido, como o nome com mais de 25 caracteres.',
        bad_check_digit:
            'O CRC no fim do código não confere, ou a chave é um CPF ou CNPJ com dígito verificador errado.',
    },
    'chave-nfe': {
        invalid_format:
            'Letra fora das posições do CNPJ, caractere fora de 0-9 e A-Z, mês que não vai de 01 a 12 ou modelo fora da tabela.',
        wrong_length: 'Quantidade errada de caracteres: a chave de acesso tem 44.',
        bad_check_digit:
            'O dígito verificador da chave não confere, ou o emitente não é um CNPJ nem um CPF válido.',
        unknown_uf: 'Os dois primeiros dígitos não são o código IBGE de uma das 27 UFs.',
    },
    phone: {
        invalid_format:
            'Caractere que não é dígito, primeiro dígito que não cabe no tipo (fixo de 2 a 6, celular de 7 a 9) ou código curto fora da lista da Anatel.',
        wrong_length: 'O número não tem o tamanho de nenhum tipo de telefone.',
        unknown_uf: 'O DDD não é um Código Nacional em vigor, como 20 ou 52.',
    },
    rg: {
        invalid_format:
            'Caractere que não é dígito, ou X fora do fim. Passe a UF no campo do estado.',
        wrong_length:
            'Quantidade errada: o RG tem de 5 a 14 caracteres, e a CIN tem os 11 dígitos do CPF.',
        bad_check_digit: 'Os dois dígitos verificadores do CPF (CIN) não conferem.',
        known_invalid: 'CIN com os 11 dígitos iguais: não é um CPF emitido.',
        unknown_uf: 'O estado informado não é uma das 27 UFs.',
    },
};

/** A explicação de `code` para `document`, ou null quando não há código. */
export function explainReason(document: ToolDocument, code: string | null): string | null {
    if (!code) return null;
    return byDocument[document][code] ?? reasonText[code] ?? null;
}
