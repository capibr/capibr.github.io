/** As letras acentuadas que a busca reconhece, cada uma na mesma posição da sua letra base. */
const ACCENTED = 'ÁÀÂÃÄáàâãäÉÈÊËéèêëÍÌÎÏíìîïÓÒÔÕÖóòôõöÚÙÛÜúùûüÇçÑñ';
const BASE = 'aaaaaaaaaaeeeeeeeeiiiiiiiioooooooooouuuuuuuuccnn';

/** As marcas combinantes (U+0300 a U+036F), que uma letra decomposta (NFD) traz à parte. */
const COMBINING = /[\u0300-\u036f]/g;

/** As letras maiúsculas ASCII. */
const UPPER = /[A-Z]/g;

/**
 * O texto como a busca o compara: sem marcas combinantes, com as letras ASCII em minúsculas e
 * cada letra acentuada da lista trocada pela sua letra base. Nada mais muda, então o resultado é
 * o mesmo em toda linguagem.
 *
 * @internal
 */
export function fold(text: string): string {
    let out = '';
    for (const char of text
        .replace(COMBINING, '')
        .replace(UPPER, (letter) => letter.toLowerCase())) {
        const index = ACCENTED.indexOf(char);
        out += index < 0 ? char : BASE.charAt(index);
    }
    return out;
}
