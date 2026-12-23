---
description: '@capibr/cep e capibr/cep: validação, formatação e geração de CEP (Código de Endereçamento Postal) em TypeScript e PHP, sem consultar nenhum serviço.'
---

# cep <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="cep" />

Validação, formatação e geração do CEP (Código de Endereçamento Postal). Funciona offline e
confere só a forma: o CEP é válido quando sobram exatamente 8 dígitos depois de tirar o resto. O
CEP não tem dígito verificador.

| Linguagem               | Pacote                                                     | Requisito  | Código-fonte                                                                |
| ----------------------- | ---------------------------------------------------------- | ---------- | --------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/cep`](https://www.npmjs.com/package/@capibr/cep) | Node.js 22 | [packages/js/cep](https://github.com/capibr/br/tree/main/packages/js/cep)   |
| PHP                     | [`capibr/cep`](https://packagist.org/packages/capibr/cep)  | PHP 8.3    | [packages/php/cep](https://github.com/capibr/br/tree/main/packages/php/cep) |

Os links do npm e do Packagist passam a funcionar quando a primeira versão for publicada. Para
testar agora, use o [validador e o gerador online](/ferramentas/#cep), que rodam este mesmo
código.

::: info Só o formato, sem faixa
O pacote não confere se o CEP existe nem a qual estado ou cidade pertence: não há conferência de
faixa por UF. `00000-000` passa. Os Correios criam faixas e CEPs novos o tempo todo, e uma tabela
embutida no pacote ficaria velha; para saber se o CEP existe e qual é o endereço, consulte os
Correios ou um serviço de CEP.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/cep
```

```sh [composer]
composer require capibr/cep
```

:::

## API em um relance

| O que                  | TypeScript             | PHP                         | Devolve                                                                                          |
| ---------------------- | ---------------------- | --------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`          | `Cep::validateValue($v)`    | `ValidationResult`, sempre com `meta: null`                                                      |
| Validar com sim ou não | `isValid(v)`           | `Cep::isValidValue($v)`     | `boolean`                                                                                        |
| Aplicar a máscara      | `format(v)`            | `Cep::formatValue($v)`      | `'00000-000'`                                                                                    |
| Tirar a máscara        | `strip(v)`             | `Cep::stripValue($v)`       | só os dígitos                                                                                    |
| Gerar um CEP           | `generate(formatted?)` | `Cep::generate($formatted)` | 8 dígitos, com máscara se pedido                                                                 |
| Listas e exceção       | `new Cep(v)`           | `new Cep($v)`               | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar

`validate()` devolve o resultado completo; `isValid()` só o sim ou não. A entrada pode vir com ou
sem máscara, com ponto, barra ou espaços.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/cep';

isValid('78000-000'); // true
isValid('78.000-000'); // true
isValid('78000-00'); // false

validate('78000-000');
// { valid: true, reason: null, normalized: '78000000', meta: null }

validate('78000-00');
// { valid: false, reason: 'wrong_length', normalized: '7800000', meta: null }
```

```php [PHP]
use Capibr\Cep\Cep;

Cep::isValidValue('78000-000');  // true
Cep::isValidValue('78.000-000'); // true
Cep::isValidValue('78000-00');   // false

$ok = Cep::validateValue('78000-000');
$ok->valid;      // true
$ok->normalized; // '78000000'

$bad = Cep::validateValue('78000-00');
$bad->valid;          // false
$bad->reason?->value; // 'wrong_length'
```

:::

O CEP não traz `meta`: o resultado sempre tem `meta: null`.

### Motivos de um CEP inválido

O único motivo que vem da regra é `wrong_length`: o CEP não tem dígito verificador nem sequência
reservada.

| Entrada                  | `reason`         | Por quê                                                        |
| ------------------------ | ---------------- | -------------------------------------------------------------- |
| `'78000-00'`             | `wrong_length`   | Sobram 7 dígitos; o CEP tem 8.                                 |
| `'780000-000'`           | `wrong_length`   | Sobram 9.                                                      |
| `'abcdefgh'`             | `wrong_length`   | Nenhum dígito.                                                 |
| `'７８０００-０００'`    | `wrong_length`   | Só os dígitos de `0` a `9` contam; os de outros alfabetos não. |
| na `denyList`            | `denied`         | Bloqueado por quem chamou.                                     |
| `null`, número ou objeto | `invalid_format` | Só no JavaScript sem tipos: não é texto.                       |

Esses casos (menos os dois últimos) estão em
[`cep.json`](https://github.com/capibr/br/blob/main/spec/cep.json) e as duas linguagens precisam
dar exatamente essas respostas.

## Formatar e tirar a máscara

`format()` aplica a máscara `00000-000`. Ele não valida: um valor que não tem 8 dígitos volta sem
máscara, só com os dígitos. `strip()` remove tudo o que não é dígito.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/cep';

format('78000000'); // '78000-000'
format('7800000'); // '7800000' (não cabe na máscara)

strip('78.000-000'); // '78000000'
strip('CEP 78000-000'); // '78000000'
```

```php [PHP]
use Capibr\Cep\Cep;

Cep::formatValue('78000000'); // '78000-000'
Cep::formatValue('7800000');  // '7800000' (não cabe na máscara)

Cep::stripValue('78.000-000');    // '78000000'
Cep::stripValue('CEP 78000-000'); // '78000000'
```

:::

## Gerar CEPs para teste

`generate()` cria 8 dígitos aleatórios, que sempre passam na validação. Com `true`, vem com
máscara.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/cep';

generate(); // por exemplo '08239763'
generate(true); // por exemplo '34664-968'
```

```php [PHP]
use Capibr\Cep\Cep;

Cep::generate();     // por exemplo '08239763'
Cep::generate(true); // por exemplo '34664-968'
```

:::

::: warning Só para testes
Os CEPs gerados são aleatórios: podem não existir nos Correios, e um formulário que consulta o
endereço pelo CEP pode não achar nada. Use-os para testar a validação, não a busca de endereço.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. A comparação ignora a máscara:
`'78000-000'` e `'78000000'` são o mesmo valor. A lista de permissão vence tudo, até o tamanho.

::: code-group

```ts [TypeScript]
import { Cep } from '@capibr/cep';

new Cep('78000-000').denyList(['78000000']).validate().reason; // 'denied'

new Cep('123').allowList(['123']).isValid(); // true
```

```php [PHP]
use Capibr\Cep\Cep;

(new Cep('78000-000'))->denyList(['78000000'])->validate()->reason;
// ReasonCode::Denied

(new Cep('123'))->allowList(['123'])->isValid(); // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando o CEP é válido e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { Cep, ValidationException } from '@capibr/cep';

try {
    new Cep('78000-00').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'wrong_length'
        e.message; // 'cep: wrong_length'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\Cep\Cep;

try {
    (new Cep('78000-00'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::WrongLength
    $e->getMessage(); // 'cep: wrong_length'
}
```

:::

No TypeScript, `@capibr/cep` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`.
