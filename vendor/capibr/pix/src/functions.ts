import type { ValidationResult } from '@capibr/core';
import { Pix, type PixKeyType } from './pix.js';

/** `true` quando `value` é uma chave PIX válida de qualquer dos cinco tipos. */
export function isValid(value: string): boolean {
    return new Pix(value).isValid();
}

/** Valida `value` e devolve o resultado detalhado; `meta.keyType` traz o tipo da chave. */
export function validate(value: string): ValidationResult {
    return new Pix(value).validate();
}

/** Chaves PIX não têm máscara: devolve a chave sem os espaços em branco das pontas. */
export function format(value: string): string {
    return new Pix(value).format();
}

/** Remove os espaços em branco das pontas; a chave em si fica como foi digitada. */
export function strip(value: string): string {
    return new Pix(value).strip();
}

/** Gera uma chave PIX válida do tipo dado (por padrão, uma chave aleatória, EVP). */
export function generate(type: PixKeyType = 'evp'): string {
    return Pix.generate(type);
}
