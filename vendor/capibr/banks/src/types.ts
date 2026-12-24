/** Um participante do STR (Sistema de Transferência de Reservas), pela lista do Banco Central. */
export interface Bank {
    /** O ISPB de 8 dígitos, o identificador do participante no sistema de pagamentos (`'00000000'`). */
    readonly ispb: string;
    /** O nome reduzido, como a lista o traz (`Nome_Reduzido`, `'BCO DO BRASIL S.A.'`). */
    readonly shortName: string;
    /**
     * O código de três dígitos (`Número_Código`, o antigo código COMPE, `'001'`), ou `null` para
     * um participante sem ele: os sistemas do Banco Central e as câmaras (Selic, CIP, B3), que a
     * lista marca com `n/a` ou `0`.
     */
    readonly code: string | null;
    /** `true` quando o participante está na Compe (`Participa_da_Compe` é `Sim`). */
    readonly compe: boolean;
    /** O acesso principal ao STR (`Acesso_Principal`): `'RSFN'` ou `'Internet'`. */
    readonly mainAccess: string;
    /** O nome completo, como a lista o traz (`Nome_Extenso`). */
    readonly fullName: string;
    /** O início da operação (`Início_da_Operação`) como `AAAA-MM-DD`. */
    readonly startDate: string;
}
