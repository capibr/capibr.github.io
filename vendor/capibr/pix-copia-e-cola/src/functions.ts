import type { ValidationResult } from '@capibr/core';
import type { PixKeyType } from '@capibr/pix';
import {
    PixCopiaECola,
    type PixCopiaEColaInfo,
    type PixCopiaEColaOptions,
} from './pix-copia-e-cola.js';

/** `true` quando `value` é um PIX copia e cola (BR Code) válido. */
export function isValid(value: string): boolean {
    return new PixCopiaECola(value).isValid();
}

/** Valida `value`; `meta.type` é `static` ou `dynamic` e `meta.keyType` é o tipo da chave. */
export function validate(value: string): ValidationResult {
    return new PixCopiaECola(value).validate();
}

/** O BR Code não tem máscara: devolve o código sem os espaços em branco das pontas. */
export function format(value: string): string {
    return new PixCopiaECola(value).format();
}

/** Remove os espaços em branco das pontas; o código em si fica como foi digitado. */
export function strip(value: string): string {
    return new PixCopiaECola(value).strip();
}

/** Gera um BR Code estático válido com uma chave gerada do tipo dado (EVP por padrão). */
export function generate(keyType: PixKeyType = 'evp'): string {
    return PixCopiaECola.generate(keyType);
}

/** Os campos de um BR Code válido (chave, valor, recebedor, txid e os demais); senão `null`. */
export function parse(value: string): PixCopiaEColaInfo | null {
    return new PixCopiaECola(value).parse();
}

/** Monta um BR Code estático a partir dos campos; lança RangeError quando um campo não cabe. */
export function build(options: PixCopiaEColaOptions): string {
    return PixCopiaECola.build(options);
}
