---
description: '@capibr/placa e capibr/placa: validação e geração de placas de veículo no padrão Mercosul e no antigo, em TypeScript e PHP, com o padrão detectado.'
---

# placa <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="placa" />

Validação e geração de placas de veículo nos dois padrões em uso no Brasil: o Mercosul
(`BRA1A23`) e o antigo, da placa cinza (`ABC-1234`). Funciona offline: confere o tamanho e a
posição das letras e dos números, e devolve o padrão em `meta.pattern`.

| Linguagem               | Pacote                                                         | Requisito  | Código-fonte                                                                    |
| ----------------------- | -------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/placa`](https://www.npmjs.com/package/@capibr/placa) | Node.js 22 | [packages/js/placa](https://github.com/capibr/br/tree/main/packages/js/placa)   |
| PHP                     | [`capibr/placa`](https://packagist.org/packages/capibr/placa)  | PHP 8.3    | [packages/php/placa](https://github.com/capibr/br/tree/main/packages/php/placa) |

Os links do npm e do Packagist passam a funcionar quando a primeira versão for publicada. Para
testar agora, use o [validador e o gerador online](/ferramentas/#placa), que rodam este mesmo
código.

::: info Só a forma
A placa não tem dígito verificador: a validação confere só a forma, não se a placa está
emplacada nem a qual veículo pertence. Isso é uma consulta ao DETRAN ou à SENATRAN.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/placa
```

```sh [composer]
composer require capibr/placa
```

:::

## API em um relance

| O que                  | TypeScript                 | PHP                                 | Devolve                                                                                          |
| ---------------------- | -------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`              | `Placa::validateValue($v)`          | `ValidationResult`, com o padrão em `meta.pattern`                                               |
| Validar com sim ou não | `isValid(v)`               | `Placa::isValidValue($v)`           | `boolean`                                                                                        |
| Formatar               | `format(v)`                | `Placa::formatValue($v)`            | `'ABC-1234'` na antiga; a Mercosul volta sem separador                                           |
| Normalizar             | `strip(v)`                 | `Placa::stripValue($v)`             | letras maiúsculas e números, sem separadores                                                     |
| Gerar uma placa        | `generate(formatted, old)` | `Placa::generate($formatted, $old)` | Mercosul por padrão; antiga com `old`, e com hífen se `formatted`                                |
| Listas e exceção       | `new Placa(v)`             | `new Placa($v)`                     | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar e descobrir o padrão

`validate()` devolve o resultado completo, com o padrão em `meta.pattern`; `isValid()` só o sim
ou não. A entrada pode vir em minúsculas, com hífen, ponto ou espaços.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/placa';

isValid('BRA1A23'); // true (Mercosul)
isValid('bra-1a23'); // true
isValid('ABC-1234'); // true (padrão antigo)
isValid('BRA1AA3'); // false

validate('bra-1a23');
// {
//   valid: true,
//   reason: null,
//   normalized: 'BRA1A23',
//   meta: { uf: null, type: null, brand: null, keyType: null,
//           isMatriz: null, isAlphanumeric: null, pattern: 'mercosul' }
// }

validate('ABC-1234').meta?.pattern; // 'old'

validate('BRA1AA3');
// { valid: false, reason: 'invalid_format', normalized: 'BRA1AA3', meta: null }
```

```php [PHP]
use Capibr\Placa\Placa;

Placa::isValidValue('BRA1A23');  // true (Mercosul)
Placa::isValidValue('bra-1a23'); // true
Placa::isValidValue('ABC-1234'); // true (padrão antigo)

$ok = Placa::validateValue('bra-1a23');
$ok->normalized;     // 'BRA1A23'
$ok->meta?->pattern; // 'mercosul'

Placa::validateValue('ABC-1234')->meta?->pattern; // 'old'

$bad = Placa::validateValue('BRA1AA3');
$bad->valid;          // false
$bad->reason?->value; // 'invalid_format'
```

:::

## Os dois padrões (`meta.pattern`)

| `meta.pattern` | Padrão                 | Forma                                  | Exemplo    | Escrita   |
| -------------- | ---------------------- | -------------------------------------- | ---------- | --------- |
| `mercosul`     | Mercosul, desde 2018   | 3 letras, 1 número, 1 letra, 2 números | `BRA1A23`  | sem hífen |
| `old`          | Antigo, da placa cinza | 3 letras e 4 números                   | `ABC-1234` | com hífen |

O padrão antigo continua valendo: a Resolução CONTRAN nº 969/2022 descreve a placa anterior como
três letras e quatro números no formato `AAA-1111` e deixa o veículo circular com ela até trocar
de placa. Por isso o pacote aceita as duas.

`meta` só vem em placas válidas. Uma placa aceita pela lista de permissão também volta com
`meta: null`, porque não foi conferida.

### Converter a antiga para Mercosul

Na troca, a placa antiga vira Mercosul trocando o segundo número por uma letra: 0 vira A, 1 vira
B, e assim por diante até 9, que vira J. `ABC-1234` passa a ser `ABC1C34`. O pacote valida as
duas formas, mas não faz essa conversão: ela é uma regra de emplacamento, não de validação.

### Motivos de uma placa inválida

| Entrada                  | `reason`         | Por quê                                     |
| ------------------------ | ---------------- | ------------------------------------------- |
| `'BRA1A2'`               | `wrong_length`   | Sobram 6 letras e números; a placa tem 7.   |
| `'ABC-12345'`            | `wrong_length`   | Sobram 8.                                   |
| `'ÁBC-1234'`             | `wrong_length`   | A letra com acento é descartada e sobram 6. |
| `'BRA1AA3'`              | `invalid_format` | Uma letra onde o padrão pede número.        |
| `'ABCD123'`              | `invalid_format` | Quatro letras no começo.                    |
| `'1234567'`              | `invalid_format` | Só números.                                 |
| na `denyList`            | `denied`         | Bloqueado por quem chamou.                  |
| `null`, número ou objeto | `invalid_format` | Só no JavaScript sem tipos: não é texto.    |

Esses casos (menos os dois últimos) estão em
[`placa.json`](https://github.com/capibr/br/blob/main/spec/placa.json) e as duas linguagens
precisam dar exatamente essas respostas.

## Formatar e normalizar

`strip()` passa as letras de `a` a `z` para maiúsculas e tira tudo o que não é `A-Z` ou `0-9`.
Letras com acento e caracteres fora do ASCII são descartados, do mesmo jeito em TypeScript e em
PHP. `format()` põe o hífen na placa antiga; qualquer outro valor, a Mercosul incluída, volta
normalizado.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/placa';

strip('abc-1234'); // 'ABC1234'
format('abc1234'); // 'ABC-1234' (a placa antiga leva hífen)
format('bra-1a23'); // 'BRA1A23' (a Mercosul não tem separador)
format('BRA1A2'); // 'BRA1A2' (não cabe em nenhum padrão)
```

```php [PHP]
use Capibr\Placa\Placa;

Placa::stripValue('abc-1234');  // 'ABC1234'
Placa::formatValue('abc1234');  // 'ABC-1234' (a placa antiga leva hífen)
Placa::formatValue('bra-1a23'); // 'BRA1A23' (a Mercosul não tem separador)
Placa::formatValue('BRA1A2');   // 'BRA1A2' (não cabe em nenhum padrão)
```

:::

## Gerar placas para teste

`generate()` cria uma placa Mercosul válida. Com `old` igual a `true`, a placa sai no padrão
antigo, e `formatted` põe o hífen nela (a Mercosul não muda).

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/placa';

generate(); // por exemplo 'RRQ3K62'
generate(false, true); // por exemplo 'RQU4654'
generate(true, true); // por exemplo 'YAF-2265'
```

```php [PHP]
use Capibr\Placa\Placa;

Placa::generate();            // por exemplo 'RRQ3K62'
Placa::generate(false, true); // por exemplo 'RQU4654'
Placa::generate(true, true);  // por exemplo 'YAF-2265'
```

:::

::: warning Só para testes
As placas geradas são aleatórias e válidas, então podem coincidir com a de um veículo real. Use-as
em testes e dados de exemplo.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. A comparação usa o valor normalizado:
`'bra-1a23'` e `'BRA1A23'` são o mesmo valor. A lista de permissão vence tudo e devolve
`meta: null`.

::: code-group

```ts [TypeScript]
import { Placa } from '@capibr/placa';

new Placa('BRA1A23').denyList(['bra-1a23']).validate().reason; // 'denied'

new Placa('BRA1AA3').allowList(['BRA1AA3']).isValid(); // true
```

```php [PHP]
use Capibr\Placa\Placa;

(new Placa('BRA1A23'))->denyList(['bra-1a23'])->validate()->reason;
// ReasonCode::Denied

(new Placa('BRA1AA3'))->allowList(['BRA1AA3'])->isValid(); // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando a placa é válida e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { Placa, ValidationException } from '@capibr/placa';

try {
    new Placa('BRA1AA3').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'invalid_format'
        e.message; // 'placa: invalid_format'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\Placa\Placa;

try {
    (new Placa('BRA1AA3'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::InvalidFormat
    $e->getMessage(); // 'placa: invalid_format'
}
```

:::

No TypeScript, `@capibr/placa` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`.
