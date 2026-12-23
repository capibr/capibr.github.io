/** Kind of a designated short code (código de acesso a Serviço de Utilidade Pública). */
export type ShortCodeType = 'emergency' | 'public_utility';

/**
 * Kind of a Brazilian phone number, by Anatel's numbering plan:
 *
 * - `landline`: 8-digit user code starting with 2 to 6 (fixed line and multimedia service).
 * - `mobile`: 9-digit user code starting with 7, 8 or 9 (Serviço Móvel Pessoal).
 * - `satellite`: 9-digit user code starting with 700 (Serviço Móvel Global por Satélite).
 * - `shared_cost` (0300, 0303), `donation` (0500), `toll_free` (0800), `premium_rate` (0900):
 *   non-geographic numbers.
 * - `emergency`, `public_utility`: designated short codes, such as 190 and 192.
 */
export type TelefoneType =
    | 'landline'
    | 'mobile'
    | 'satellite'
    | 'shared_cost'
    | 'donation'
    | 'toll_free'
    | 'premium_rate'
    | ShortCodeType;

/** What a valid number is: its kind, and its DDD and state when it has an area code. */
export interface TelefoneInfo {
    readonly type: TelefoneType;
    /** The two-digit area code (Código Nacional), or `null` for numbers without one. */
    readonly ddd: string | null;
    /** The state the area code belongs to, or `null` for numbers without one. */
    readonly uf: string | null;
}
