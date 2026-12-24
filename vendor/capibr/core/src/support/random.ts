/**
 * Funções de sorteio compartilhadas pelos geradores de documento.
 *
 * Servem para produzir dados de teste, não são uma fonte criptográfica.
 */

/** Devolve um inteiro aleatório no intervalo fechado [min, max]. */
export function randomInt(min: number, max: number): number {
    return min + Math.floor(Math.random() * (max - min + 1));
}

/** Devolve uma string de `length` dígitos aleatórios, mantendo um prefixo fixo opcional. */
export function randomDigits(length: number, prefix = ''): string {
    let out = prefix;
    for (let i = prefix.length; i < length; i++) {
        out += randomInt(0, 9);
    }
    return out;
}
