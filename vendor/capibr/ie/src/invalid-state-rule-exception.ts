import { ReasonCode, ValidationException } from '@capibr/core';

/**
 * Lançada por {@link Ie} (no construtor e em `generate()`) quando o estado não é uma
 * UF brasileira. Sempre traz o motivo `unknown_uf`.
 *
 * Estende {@link ValidationException}, então um único `catch` a trata junto com
 * qualquer outro erro de validação.
 */
export class InvalidStateRuleException extends ValidationException {
    constructor(document = 'ie', normalized = '') {
        super(document, ReasonCode.UnknownUf, normalized);
        this.name = 'InvalidStateRuleException';
    }
}
