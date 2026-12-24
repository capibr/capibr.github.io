/** Como ler um RG. */
export interface RgOptions {
    /**
     * O estado emissor: a sigla da UF em qualquer caixa (só as letras ASCII), com os caracteres
     * do trim() do PHP permitidos nas pontas (`' sp '`), e nenhum outro espaço (`'S P'` não é
     * estado). Volta em `meta.uf`; um valor que não indica estado torna o número `unknown_uf`.
     */
    readonly uf?: string | null;
    /**
     * Lê o número como Carteira de Identidade Nacional, cujo número é o CPF (Decreto
     * 10.977/2022, art. 3º): validado com os dígitos verificadores do CPF.
     */
    readonly cin?: boolean;
}

/** O que um número válido é e se os dígitos verificadores dele foram conferidos. */
export interface RgInfo {
    /**
     * `'cin'` para uma Carteira de Identidade Nacional (número de CPF); `'rg'` nos demais casos.
     */
    readonly type: 'rg' | 'cin';
    /** O estado informado em `uf`, ou `null`. */
    readonly uf: string | null;
    /**
     * `true` quando os dígitos verificadores foram conferidos (uma CIN, pela regra do CPF).
     * `false` para um RG: nenhum estado publica uma regra de dígito verificador que se possa
     * confirmar numa fonte oficial, então só o formato do número é conferido.
     */
    readonly checked: boolean;
}
