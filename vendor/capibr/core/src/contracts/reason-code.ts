/**
 * Motivo legível por máquina de uma validação que falhou.
 *
 * Códigos estáveis em snake_case, iguais em todas as linguagens, pensados para
 * tratamento no código e como chave de mensagens traduzidas; o código em si nunca
 * é traduzido. Os valores são os mesmos do `ReasonCode` de PHP, Python e Java, e a
 * suíte de paridade entre linguagens confere isso (spec/ na raiz do repositório).
 *
 * É uma união de literais de string (não um `enum` do TypeScript), para não gerar
 * código em tempo de execução e permitir tree-shaking, mais um objeto `const` com os
 * mesmos valores para quem prefere uma referência nomeada.
 *
 * Os códigos seguem a ordem de spec/schema/reasons.json. Quando mais de um se aplica,
 * o resultado é determinístico e igual em todas as linguagens:
 *
 * 1. Uma entrada que não é string (só em JavaScript puro) é `invalid_format`.
 * 2. Depois vêm as listas de quem chama: um valor da lista de permissão é válido e um
 *    da lista de bloqueio é `denied`, digam o que disserem as verificações abaixo.
 * 3. Por fim cada validador roda as próprias verificações e informa a primeira que
 *    falha. Um documento pode ordená-las como a regra pedir (o CPF verifica
 *    `known_invalid` antes dos dígitos verificadores, que todo CPF de dígitos
 *    repetidos acaba satisfazendo).
 */
export const ReasonCode = {
    /** Caracteres ou formato errados (não dígitos, separadores errados, alfabeto errado). */
    InvalidFormat: 'invalid_format',
    /** Tipo de caractere certo, quantidade de caracteres errada. */
    WrongLength: 'wrong_length',
    /** Formato e tamanho certos, mas os dígitos verificadores não conferem. */
    BadCheckDigit: 'bad_check_digit',
    /** A UF (estado) indicada não é uma unidade federativa brasileira válida. */
    UnknownUf: 'unknown_uf',
    /** Uma sequência reservada que nunca é emitida (como 111.111.111-11). */
    KnownInvalid: 'known_invalid',
    /** O valor está na lista de bloqueio informada por quem chama. */
    Denied: 'denied',
} as const;

export type ReasonCode = (typeof ReasonCode)[keyof typeof ReasonCode];
