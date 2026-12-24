import type { ReasonCode } from '../contracts/reason-code.js';

/**
 * Exceção raiz de todos os erros de validação. Capture-a para tratar qualquer falha
 * vinda de um validador da Capibr.
 *
 * Carrega o contexto estruturado (o tipo de documento, o {@link ReasonCode} legível
 * por máquina e a entrada normalizada), para que quem chama decida pelo código, sem
 * interpretar o texto da mensagem.
 */
export class ValidationException extends Error {
    readonly document: string;
    readonly reason: ReasonCode;
    readonly normalized: string;

    constructor(document: string, reason: ReasonCode, normalized: string) {
        super(`${document}: ${reason}`);
        this.name = 'ValidationException';
        this.document = document;
        this.reason = reason;
        this.normalized = normalized;
    }
}
