/** How to read an RG. */
export interface RgOptions {
    /**
     * The issuing state (UF abbreviation, any case, ASCII whitespace allowed). Echoed back
     * in `meta.uf`; a value that names no state makes the number `unknown_uf`.
     */
    readonly uf?: string | null;
    /**
     * Read the number as a Carteira de Identidade Nacional, whose number is the CPF
     * (Decreto 10.977/2022, art. 3): validated with the CPF check digits.
     */
    readonly cin?: boolean;
}

/** What a valid number is, and whether its check digits were verified. */
export interface RgInfo {
    /** `'cin'` for a Carteira de Identidade Nacional (CPF number), `'rg'` otherwise. */
    readonly type: 'rg' | 'cin';
    /** The state passed in `uf`, or `null`. */
    readonly uf: string | null;
    /**
     * True when check digits were verified (a CIN, through the CPF rule). False for an RG:
     * no state publishes a check-digit rule that could be confirmed in an official source,
     * so only the shape of the number is checked.
     */
    readonly checked: boolean;
}
