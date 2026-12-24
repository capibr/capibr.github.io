/** Tipo de um código curto designado (código de acesso a Serviço de Utilidade Pública). */
export type ShortCodeType = 'emergency' | 'public_utility';

/**
 * Tipo de um número de telefone brasileiro, pelo plano de numeração da Anatel:
 *
 * - `landline`: código de usuário de 8 dígitos começando com 2 a 6 (telefonia fixa e serviço
 *   multimídia).
 * - `mobile`: código de usuário de 9 dígitos começando com 7, 8 ou 9 (Serviço Móvel Pessoal).
 * - `satellite`: código de usuário de 9 dígitos começando com 700 (Serviço Móvel Global por
 *   Satélite).
 * - `shared_cost` (0300, 0303), `donation` (0500), `toll_free` (0800), `premium_rate` (0900):
 *   números não geográficos.
 * - `emergency`, `public_utility`: códigos curtos designados, como 190 e 192.
 */
export type PhoneType =
    | 'landline'
    | 'mobile'
    | 'satellite'
    | 'shared_cost'
    | 'donation'
    | 'toll_free'
    | 'premium_rate'
    | ShortCodeType;

/** O que um número válido é: o tipo e, quando tem código de área, o DDD e o estado. */
export interface PhoneInfo {
    readonly type: PhoneType;
    /** O código de área de dois dígitos (Código Nacional), ou `null` para números sem ele. */
    readonly ddd: string | null;
    /** O estado a que o código de área pertence, ou `null` para números sem ele. */
    readonly uf: string | null;
}
