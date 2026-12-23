---
description: '@capibr/certidao e capibr/certidao: validação e geração da matrícula de 32 dígitos das certidões de nascimento, casamento e óbito em TypeScript e PHP, com o tipo de certidão.'
---

# certidao <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="certidao" />

Validação e geração da matrícula das certidões do registro civil (nascimento, casamento e óbito),
o número nacional de 32 dígitos criado pelo Provimento CNJ nº 63/2017 e consolidado pelo
Provimento nº 149/2023. Funciona offline: confere o tamanho e os dois dígitos verificadores
(módulo 11), e devolve o tipo de certidão em `meta.type`, pelo tipo de livro.

| Linguagem               | Pacote                                                               | Requisito  | Código-fonte                                                                          |
| ----------------------- | -------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/certidao`](https://www.npmjs.com/package/@capibr/certidao) | Node.js 22 | [packages/js/certidao](https://github.com/capibr/br/tree/main/packages/js/certidao)   |
| PHP                     | [`capibr/certidao`](https://packagist.org/packages/capibr/certidao)  | PHP 8.3    | [packages/php/certidao](https://github.com/capibr/br/tree/main/packages/php/certidao) |

Os links do npm e do Packagist passam a funcionar quando a primeira versão for publicada. Para
testar agora, use o [validador e o gerador online](/ferramentas/#certidao), que rodam este mesmo
código.

::: info Só a matrícula
A validação confere a forma e os dígitos verificadores, não consulta a CRC Nacional. Ela não diz
se o registro existe nem de quem é.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/certidao
```

```sh [composer]
composer require capibr/certidao
```

:::

## API em um relance

| O que                  | TypeScript        | PHP                           | Devolve                                                                                          |
| ---------------------- | ----------------- | ----------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`     | `Certidao::validateValue($v)` | `ValidationResult`, com o tipo de certidão em `meta.type`                                        |
| Validar com sim ou não | `isValid(v)`      | `Certidao::isValidValue($v)`  | `boolean`                                                                                        |
| Formatar               | `format(v)`       | `Certidao::formatValue($v)`   | só os dígitos: o pacote não aplica máscara                                                       |
| Tirar a máscara        | `strip(v)`        | `Certidao::stripValue($v)`    | só os dígitos                                                                                    |
| Gerar uma matrícula    | `generate()`      | `Certidao::generate()`        | 32 dígitos                                                                                       |
| Listas e exceção       | `new Certidao(v)` | `new Certidao($v)`            | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar e descobrir o tipo

`validate()` devolve o resultado completo, com o tipo de certidão em `meta.type`; `isValid()` só
o sim ou não. A matrícula pode vir com os espaços que a certidão impressa usa entre os campos.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/certidao';

isValid('001883 01 55 1987 1 00018 050 0000566 65'); // true
isValid('00188301551987100018050000056665'); // true

validate('001883 01 55 1987 1 00018 050 0000566 65');
// {
//   valid: true,
//   reason: null,
//   normalized: '00188301551987100018050000056665',
//   meta: { uf: null, type: 'birth', brand: null, keyType: null,
//           isMatriz: null, isAlphanumeric: null, pattern: null }
// }

validate('00188301551987400018050000056615').meta?.type; // 'death'

validate('00188301551987100018050000056600');
// { valid: false, reason: 'bad_check_digit',
//   normalized: '00188301551987100018050000056600', meta: null }
```

```php [PHP]
use Capibr\Certidao\Certidao;

Certidao::isValidValue('001883 01 55 1987 1 00018 050 0000566 65'); // true

$ok = Certidao::validateValue('001883 01 55 1987 1 00018 050 0000566 65');
$ok->normalized;  // '00188301551987100018050000056665'
$ok->meta?->type; // 'birth'

Certidao::validateValue('00188301551987400018050000056615')->meta?->type; // 'death'

$bad = Certidao::validateValue('00188301551987100018050000056600');
$bad->valid;          // false
$bad->reason?->value; // 'bad_check_digit'
```

:::

## Os campos da matrícula

São 32 dígitos, nesta ordem. No exemplo `001883 01 55 1987 1 00018 050 0000566 65`:

| Posições | Campo                                          | No exemplo |
| -------- | ---------------------------------------------- | ---------- |
| 1 a 6    | Código Nacional da Serventia (CNS) do cartório | `001883`   |
| 7 e 8    | Código do acervo (`01` para o acervo próprio)  | `01`       |
| 9 e 10   | Tipo de serviço (`55` para o registro civil)   | `55`       |
| 11 a 14  | Ano do registro                                | `1987`     |
| 15       | Tipo de livro                                  | `1`        |
| 16 a 20  | Número do livro                                | `00018`    |
| 21 a 23  | Número da folha                                | `050`      |
| 24 a 30  | Número do termo                                | `0000566`  |
| 31 e 32  | Dígitos verificadores                          | `65`       |

O pacote confere o tamanho e os dígitos verificadores; os campos não são conferidos um a um (um
ano no futuro ou um acervo diferente de `01` passam, se os dígitos conferirem).

## Tipo de certidão (`meta.type`)

O tipo vem do dígito do tipo de livro, a posição 15:

| Dígito | Livro      | `meta.type`  | Certidão                      |
| :----: | ---------- | ------------ | ----------------------------- |
|   1    | A          | `birth`      | Nascimento                    |
|   2    | B          | `marriage`   | Casamento                     |
|   3    | B Auxiliar | `marriage`   | Casamento (registro auxiliar) |
|   4    | C          | `death`      | Óbito                         |
|   5    | C Auxiliar | `stillbirth` | Natimorto                     |
|   7    | E          | `other`      | Demais atos do registro civil |
| outro  |            | `null`       | Não identificado              |

Uma matrícula com outro dígito nessa posição é válida se os dígitos verificadores conferirem, e
volta com `meta.type` igual a `null`. Uma matrícula aceita pela lista de permissão volta com
`meta: null`.

### Motivos de uma matrícula inválida

| Entrada                                      | `reason`          | Por quê                                     |
| -------------------------------------------- | ----------------- | ------------------------------------------- |
| `'123'`                                      | `wrong_length`    | Tem 3 dígitos; a matrícula tem 32.          |
| `'0018830155198710001805000005666'`          | `wrong_length`    | Tem 31.                                     |
| `'00188301551987100018050000056600'`         | `bad_check_digit` | Os dígitos verificadores deveriam ser `65`. |
| `'001883 01 55 1987 1 00018 050 0000566 66'` | `bad_check_digit` | Só o segundo dígito está errado.            |
| `'11111111111111111111111111111111'`         | `bad_check_digit` | Repetição não é reservada, mas não confere. |
| na `denyList`                                | `denied`          | Bloqueado por quem chamou.                  |
| `null`, número ou objeto                     | `invalid_format`  | Só no JavaScript sem tipos: não é texto.    |

Não existe sequência reservada: `00000000000000000000000000000000` passa, porque os dígitos
verificadores de uma base de zeros são zero. Esses casos (menos os dois últimos) estão em
[`certidao.json`](https://github.com/capibr/br/blob/main/spec/certidao.json) e as duas linguagens
precisam dar exatamente essas respostas.

## Formatar e tirar a máscara

A certidão impressa costuma separar os campos com espaços, mas não existe uma máscara única: o
pacote não aplica nenhuma. `format()` e `strip()` devolvem os mesmos 32 dígitos.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/certidao';

format('001883 01 55 1987 1 00018 050 0000566 65'); // '00188301551987100018050000056665'
strip('Matrícula: 00188301551987100018050000056665'); // '00188301551987100018050000056665'
```

```php [PHP]
use Capibr\Certidao\Certidao;

Certidao::formatValue('001883 01 55 1987 1 00018 050 0000566 65');
// '00188301551987100018050000056665'
Certidao::stripValue('Matrícula: 00188301551987100018050000056665');
// '00188301551987100018050000056665'
```

:::

## Gerar matrículas para teste

`generate()` monta uma matrícula com um código de cartório aleatório, acervo `01`, serviço `55`,
um ano de 1976 a 2025, um dos tipos de livro da tabela, livro, folha e termo aleatórios e os dois
dígitos verificadores. Ela sempre passa na validação, mas não aponta para um registro real.

::: code-group

```ts [TypeScript]
import { generate, validate } from '@capibr/certidao';

generate(); // por exemplo '38003601552003722092376821325715'
validate(generate()).meta?.type; // 'birth', 'marriage', 'death', 'stillbirth' ou 'other'
```

```php [PHP]
use Capibr\Certidao\Certidao;

Certidao::generate(); // por exemplo '38003601552003722092376821325715'
```

:::

::: warning Só para testes
As matrículas geradas são aleatórias e válidas. Use-as em testes e dados de exemplo, nunca como
se fossem de um registro de verdade.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. A comparação usa só os dígitos, então a
forma com espaços e a sem espaços são o mesmo valor. A lista de permissão vence tudo e devolve
`meta: null`.

::: code-group

```ts [TypeScript]
import { Certidao } from '@capibr/certidao';

new Certidao('00188301551987100018050000056665')
    .denyList(['001883 01 55 1987 1 00018 050 0000566 65'])
    .validate().reason; // 'denied'

new Certidao('123').allowList(['123']).isValid(); // true
```

```php [PHP]
use Capibr\Certidao\Certidao;

(new Certidao('00188301551987100018050000056665'))
    ->denyList(['001883 01 55 1987 1 00018 050 0000566 65'])
    ->validate()->reason;
// ReasonCode::Denied

(new Certidao('123'))->allowList(['123'])->isValid(); // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando a matrícula é válida e lança `ValidationException`
quando não é.

::: code-group

```ts [TypeScript]
import { Certidao, ValidationException } from '@capibr/certidao';

try {
    new Certidao('123').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'wrong_length'
        e.message; // 'certidao: wrong_length'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\Certidao\Certidao;

try {
    (new Certidao('123'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::WrongLength
    $e->getMessage(); // 'certidao: wrong_length'
}
```

:::

No TypeScript, `@capibr/certidao` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`.

## Como os dígitos verificadores são calculados

Os dois usam o módulo 11 com um passo de multiplicação por 10:

1. **Primeiro dígito (posição 31):** multiplique os 30 primeiros dígitos por pesos decrescentes,
   de 31 (o primeiro) a 2 (o trigésimo), some, multiplique a soma por 10 e tire o resto da
   divisão por 11. Resto 10 vira 1.
2. **Segundo dígito (posição 32):** o mesmo com os 31 primeiros dígitos (o primeiro verificador
   incluído) e pesos de 32 a 2.

Não confunda com o número de processo judicial, de 20 dígitos, nem com a matrícula de imóveis
(CNM): os dois usam módulo 97, não esta conta.
