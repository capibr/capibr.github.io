---
description: Como trocar @fnando/cpf, @fnando/cnpj, validate-docbr, geekcom/validator-docs, Caelum Stella ou o @CPF do Hibernate Validator pela Capibr, com a tabela de cada função.
---

# Vindo de outra biblioteca

Se o seu sistema já valida CPF e CNPJ com outra biblioteca, a troca costuma ser pequena: os nomes
mudam pouco e o resultado é o mesmo. Esta página mostra o par de cada função nas bibliotecas mais
usadas.

O que a troca traz:

- **O motivo do erro.** `validate()` diz por que o valor é inválido, com um código estável como
  `bad_check_digit`, em vez de só `false`.
- **A mesma API nas quatro linguagens.** Um backend em Java e um frontend em TypeScript dão a mesma
  resposta, porque rodam os mesmos casos da [spec](/spec).
- **O resto dos documentos.** PIX, boleto, IE dos 27 estados, chave de NF-e e outros, com o mesmo
  desenho.

## TypeScript e JavaScript: @fnando/cpf e @fnando/cnpj

Os nomes das funções são os mesmos. Na maior parte dos casos, só o import muda, e `validate(v)`
passa a dizer o motivo do erro.

| @fnando/cpf e @fnando/cnpj | Capibr           |
| -------------------------- | ---------------- |
| `isValid(v)`               | `isValid(v)`     |
| `format(v)`                | `format(v)`      |
| `strip(v)`                 | `strip(v)`       |
| `generate(true)`           | `generate(true)` |

```ts
// antes
import { isValid } from '@fnando/cpf';
// depois
import { isValid } from '@capibr/cpf';
```

Para o CNPJ, o pacote é o [`@capibr/cnpj`](/bibliotecas/cnpj), que aceita o
[CNPJ alfanumérico](/guia/cnpj-alfanumerico) e gera um com `generate(false, true)`.

## Python: validate-docbr

A validate-docbr usa uma classe por documento. Na Capibr, cada documento é um módulo com funções.

| validate-docbr               | Capibr                             |
| ---------------------------- | ---------------------------------- |
| `CPF().validate(v)`          | `cpf.is_valid(v)`                  |
| `CPF().mask(v)`              | `cpf.format(v)`                    |
| `CPF().generate(mask=True)`  | `cpf.generate(formatted=True)`     |
| `CPF().validate_list(lista)` | `[cpf.is_valid(v) for v in lista]` |

```python
# antes
from validate_docbr import CPF
CPF().validate("529.982.247-25")

# depois
from capibr import cpf
cpf.is_valid("529.982.247-25")
```

Instale com `pip install capibr-cpf`. Para o CNPJ, o módulo `capibr.cnpj` tem as mesmas funções.

## PHP e Laravel: geekcom/validator-docs

A validator-docs registra regras como `cpf` e `cnpj` no validador do Laravel. Com a Capibr, a regra
é uma closure que chama o pacote:

```php
use Capibr\Cpf\Cpf;

$request->validate([
    'cpf' => ['required', function (string $attribute, mixed $value, Closure $fail) {
        // a mesma validação das outras linguagens da Capibr
        if (! Cpf::isValidValue((string) $value)) {
            $fail('O CPF informado é inválido.');
        }
    }],
]);
```

Para o CNPJ, troque por `Capibr\Cnpj\Cnpj`. Uma regra pronta para o Laravel está em andamento na
[issue #28](https://github.com/capibr/br/issues/28), aberta para quem quiser contribuir.

## Java: Caelum Stella e Hibernate Validator

| Caelum Stella                              | Capibr                        |
| ------------------------------------------ | ----------------------------- |
| `new CPFValidator().assertValid(v)`        | `new Cpf(v).validateOrFail()` |
| `new CPFValidator().invalidMessagesFor(v)` | `Cpf.validate(v).reason()`    |

`validateOrFail()` lança `io.github.capibr.core.ValidationException`, que traz o motivo do erro.

Quem usa a anotação `@CPF` do Hibernate Validator pode trocá-la por um `ConstraintValidator` que
chama `Cpf.isValid`. Um exemplo pronto para o Spring Boot está em andamento na
[issue #31](https://github.com/capibr/br/issues/31).

## Antes de trocar em produção

Rode as duas bibliotecas lado a lado sobre os documentos que você já tem e compare as respostas.
Uma diferença costuma ser um caso de borda, como um CPF com todos os dígitos iguais. Se achar uma
que pareça erro da Capibr, abra uma [issue](https://github.com/capibr/br/issues/new/choose).

Para instalar, veja [Começar](/guia/comecar).
