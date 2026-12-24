---
description: '@capibr/cnpj, capibr/cnpj e capibr-cnpj: validação, formatação e geração de CNPJ numérico e alfanumérico em TypeScript, PHP, Python e Java, com matriz ou filial.'
---

# cnpj <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="cnpj" />

Validação, formatação e geração de CNPJ (Cadastro Nacional da Pessoa Jurídica), no formato
numérico e no **CNPJ alfanumérico** que a Receita Federal emite a partir de julho de 2026.
Funciona offline: confere o tamanho, os caracteres, as sequências reservadas
(`00.000.000/0000-00`) e os dois dígitos verificadores (módulo 11), e informa se é a matriz e se
é alfanumérico.

| Linguagem               | Pacote                                                                                               | Requisito   | Código-fonte                                                                        |
| ----------------------- | ---------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/cnpj`](https://www.npmjs.com/package/@capibr/cnpj)                                         | Node.js 22  | [packages/js/cnpj](https://github.com/capibr/br/tree/main/packages/js/cnpj)         |
| PHP                     | [`capibr/cnpj`](https://packagist.org/packages/capibr/cnpj)                                          | PHP 8.3     | [packages/php/cnpj](https://github.com/capibr/br/tree/main/packages/php/cnpj)       |
| Python                  | [`capibr-cnpj`](https://pypi.org/project/capibr-cnpj/)                                               | Python 3.10 | [packages/python/cnpj](https://github.com/capibr/br/tree/main/packages/python/cnpj) |
| Java                    | [`io.github.capibr:capibr-cnpj`](https://central.sonatype.com/artifact/io.github.capibr/capibr-cnpj) | Java 17     | [packages/java/cnpj](https://github.com/capibr/br/tree/main/packages/java/cnpj)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o
[validador e o gerador online](/ferramentas/#validador-de-cnpj), que rodam este mesmo código.

## Instalação

::: code-group

```sh [npm]
npm install @capibr/cnpj
```

```sh [composer]
composer require capibr/cnpj
```

```sh [pip]
pip install capibr-cnpj
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-cnpj</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-cnpj:0.1.0")
```

:::

## API em um relance

| O que                  | TypeScript                            | PHP                                         | Python                                       | Java                                                               | Devolve                                                                                          |
| ---------------------- | ------------------------------------- | ------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`                         | `Cnpj::validateValue($v)`                   | `cnpj.validate(v)`                           | `Cnpj.validate(v)`                                                 | `ValidationResult`                                                                               |
| Validar com sim ou não | `isValid(v)`                          | `Cnpj::isValidValue($v)`                    | `cnpj.is_valid(v)`                           | `Cnpj.isValid(v)`                                                  | `boolean`                                                                                        |
| Aplicar a máscara      | `format(v)`                           | `Cnpj::formatValue($v)`                     | `cnpj.format(v)`                             | `Cnpj.format(v)`                                                   | `'00.000.000/0000-00'`                                                                           |
| Tirar a máscara        | `strip(v)`                            | `Cnpj::stripValue($v)`                      | `cnpj.strip(v)`                              | `Cnpj.strip(v)`                                                    | os 14 caracteres, letras em maiúsculas                                                           |
| Gerar um CNPJ válido   | `generate(formatted?, alphanumeric?)` | `Cnpj::generate($formatted, $alphanumeric)` | `cnpj.generate(formatted=f, alphanumeric=a)` | `Cnpj.generate(formatted)`, `Cnpj.generateAlphanumeric(formatted)` | 14 caracteres, com máscara e com letras se pedido                                                |
| Listas e exceção       | `new Cnpj(v)`                         | `new Cnpj($v)`                              | `Cnpj(v)`                                    | `new Cnpj(v)`                                                      | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar

`validate()` devolve o resultado completo; `isValid()` só o sim ou não. A entrada pode vir com
ou sem máscara, e as letras podem vir em minúsculas.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/cnpj';

isValid('84.773.274/0001-03'); // true
isValid('84773274000103'); // true
isValid('12.ABC.345/01DE-35'); // true (alfanumérico)
isValid('12.abc.345/01de-35'); // true (minúsculas viram maiúsculas)

validate('84.773.274/0001-03');
// {
//   valid: true,
//   reason: null,
//   normalized: '84773274000103',
//   meta: { uf: null, type: null, brand: null, keyType: null,
//           isHeadOffice: true, isAlphanumeric: false, pattern: null }
// }

validate('84.773.274/0001-04');
// { valid: false, reason: 'bad_check_digit', normalized: '84773274000104', meta: null }
```

```php [PHP]
use Capibr\Cnpj\Cnpj;

Cnpj::isValidValue('84.773.274/0001-03'); // true
Cnpj::isValidValue('84773274000103');     // true
Cnpj::isValidValue('12.ABC.345/01DE-35'); // true (alfanumérico)
Cnpj::isValidValue('12.abc.345/01de-35'); // true (minúsculas viram maiúsculas)

$ok = Cnpj::validateValue('84.773.274/0001-03');
$ok->valid;                 // true
$ok->normalized;            // '84773274000103'
$ok->meta?->isHeadOffice;       // true
$ok->meta?->isAlphanumeric; // false

$bad = Cnpj::validateValue('84.773.274/0001-04');
$bad->valid;          // false
$bad->reason?->value; // 'bad_check_digit'
```

```python [Python]
from capibr import cnpj

cnpj.is_valid("84.773.274/0001-03")  # True
cnpj.is_valid("84773274000103")      # True
cnpj.is_valid("12.ABC.345/01DE-35")  # True (alfanumérico)
cnpj.is_valid("12.abc.345/01de-35")  # True (minúsculas viram maiúsculas)

ok = cnpj.validate("84.773.274/0001-03")
ok.valid                  # True
ok.normalized             # '84773274000103'
ok.meta.is_head_office         # True
ok.meta.is_alphanumeric   # False

bad = cnpj.validate("84.773.274/0001-04")
bad.valid   # False
bad.reason  # ReasonCode.BAD_CHECK_DIGIT (igual a 'bad_check_digit')
```

```java [Java]
import io.github.capibr.cnpj.Cnpj;

Cnpj.isValid("84.773.274/0001-03"); // true
Cnpj.isValid("84773274000103");     // true
Cnpj.isValid("12.ABC.345/01DE-35"); // true (alfanumérico)
Cnpj.isValid("12.abc.345/01de-35"); // true (minúsculas viram maiúsculas)

var ok = Cnpj.validate("84.773.274/0001-03");
ok.valid();                 // true
ok.normalized();            // "84773274000103"
ok.meta().isHeadOffice();       // true
ok.meta().isAlphanumeric(); // false

var bad = Cnpj.validate("84.773.274/0001-04");
bad.valid();  // false
bad.reason(); // ReasonCode.BAD_CHECK_DIGIT
```

:::

### Motivos de um CNPJ inválido

Os motivos são conferidos nesta ordem, e vale o primeiro que falhar: tamanho, caracteres,
sequência reservada e dígitos verificadores.

| Entrada                  | `reason`          | Por quê                                                               |
| ------------------------ | ----------------- | --------------------------------------------------------------------- |
| `'847732740001'`         | `wrong_length`    | Tem 12 caracteres; o CNPJ tem 14.                                     |
| `'A@0000000000032'`      | `wrong_length`    | Tem 15 caracteres: o tamanho é conferido antes do `@`.                |
| `'A@000000000032'`       | `invalid_format`  | 14 caracteres, mas `@` não é `0-9` nem `A-Z`.                         |
| `'A00000000000AA'`       | `invalid_format`  | Letra nos dígitos verificadores, que são sempre números.              |
| `'00.000.000/0000-00'`   | `known_invalid`   | Os 14 dígitos iguais: nunca é emitido.                                |
| `'11.111.111/1111-11'`   | `known_invalid`   | Idem.                                                                 |
| `'84.773.274/0001-04'`   | `bad_check_digit` | O último dígito deveria ser 3.                                        |
| `'12.ABC.345/01DE-53'`   | `bad_check_digit` | Os verificadores trocados: o certo é 35.                              |
| na `denyList`            | `denied`          | Bloqueado por quem chamou.                                            |
| `null`, número ou objeto | `invalid_format`  | Não é texto (JavaScript sem tipos, `None` no Python, `null` no Java). |

Só os separadores saem antes da contagem: espaços, `.`, `/` e `-`. Qualquer outro caractere
fica e conta. Por isso `'84,773,274/0001-03'` é `wrong_length` (as vírgulas ficam e somam 16
caracteres). O tamanho conta bytes UTF-8, como o `strlen()` do PHP, para que as quatro linguagens
deem o mesmo motivo quando a entrada tem acento: `'é'` conta como 2.

Esses casos (menos os dois últimos) estão em
[`cnpj.json`](https://github.com/capibr/br/blob/main/spec/cnpj.json) e as quatro linguagens
(TypeScript, PHP, Python e Java) precisam dar exatamente essas respostas.

## O CNPJ alfanumérico

A partir de **julho de 2026** a Receita Federal passa a emitir CNPJs com letras, porque os
números estão acabando. A regra:

- as **12 primeiras posições** (a raiz, com 8, e a ordem do estabelecimento, com 4) aceitam
  `0-9` e `A-Z`;
- as **2 últimas** (os dígitos verificadores) continuam sendo números;
- os CNPJs numéricos já emitidos **continuam valendo**, sem mudar nada;
- a máscara é a mesma: `12.ABC.345/01DE-35`.

O cálculo do dígito verificador também é o mesmo módulo 11 de sempre. A única novidade é o valor
de cada caractere: o código ASCII menos 48. Para os dígitos nada muda (`0` vale 0, `9` vale 9);
as letras vão de `A` = 17 a `Z` = 42.

| Caractere | `0` | `1` | ... | `9` | `A` | `B` | `C` | ... | `Z` |
| --------- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Valor     |  0  |  1  | ... |  9  | 17  | 18  | 19  | ... | 42  |

Como a regra é uma só, o pacote não tem modo "antigo" e modo "novo": todo CNPJ válido passa,
com letras ou sem. Para saber qual é qual, olhe `meta.isAlphanumeric`.

::: code-group

```ts [TypeScript]
import { strip, validate } from '@capibr/cnpj';

validate('12.ABC.345/01DE-35').meta?.isAlphanumeric; // true
validate('84.773.274/0001-03').meta?.isAlphanumeric; // false

strip('12.abc.345/01de-35'); // '12ABC34501DE35'
```

```php [PHP]
use Capibr\Cnpj\Cnpj;

Cnpj::validateValue('12.ABC.345/01DE-35')->meta?->isAlphanumeric; // true
Cnpj::validateValue('84.773.274/0001-03')->meta?->isAlphanumeric; // false

Cnpj::stripValue('12.abc.345/01de-35'); // '12ABC34501DE35'
```

```python [Python]
from capibr import cnpj

cnpj.validate("12.ABC.345/01DE-35").meta.is_alphanumeric  # True
cnpj.validate("84.773.274/0001-03").meta.is_alphanumeric  # False

cnpj.strip("12.abc.345/01de-35")  # '12ABC34501DE35'
```

```java [Java]
import io.github.capibr.cnpj.Cnpj;

Cnpj.validate("12.ABC.345/01DE-35").meta().isAlphanumeric(); // true
Cnpj.validate("84.773.274/0001-03").meta().isAlphanumeric(); // false

Cnpj.strip("12.abc.345/01de-35"); // "12ABC34501DE35"
```

:::

::: tip Seu banco de dados está pronto?
Um campo `BIGINT` ou uma máscara que só aceita dígitos não guarda o CNPJ alfanumérico. Guarde o
CNPJ como texto de 14 caracteres (o `normalized`), sem máscara e em maiúsculas.
:::

## Matriz ou filial (`meta.isHeadOffice`)

As posições 9 a 12 são a ordem do estabelecimento: `0001` é a matriz, e as filiais recebem
`0002`, `0003` e assim por diante (no alfanumérico a ordem também pode ter letras).

| CNPJ                 | Ordem  | `meta.isHeadOffice` | `meta.isAlphanumeric` |
| -------------------- | ------ | ------------------- | --------------------- |
| `84.773.274/0001-03` | `0001` | `true`              | `false`               |
| `10.000.765/4321-31` | `4321` | `false`             | `false`               |
| `12.ABC.345/01DE-35` | `01DE` | `false`             | `true`                |

`meta` só vem em CNPJs válidos.

## Formatar e tirar a máscara

`format()` aplica a máscara `00.000.000/0000-00`, com letras onde houver. Ele não valida: um
valor que não cabe na máscara volta só sem os separadores. `strip()` tira os separadores
(espaços, `.`, `/` e `-`) e passa as letras para maiúsculas; diferente do CPF, ele não pode
jogar fora tudo o que não é dígito, porque o CNPJ alfanumérico tem letras.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/cnpj';

format('84773274000103'); // '84.773.274/0001-03'
format('12abc34501de35'); // '12.ABC.345/01DE-35'
format('123'); // '123' (não cabe na máscara)

strip('84.773.274/0001-03'); // '84773274000103'
strip('12.abc.345/01de-35'); // '12ABC34501DE35'
```

```php [PHP]
use Capibr\Cnpj\Cnpj;

Cnpj::formatValue('84773274000103'); // '84.773.274/0001-03'
Cnpj::formatValue('12abc34501de35'); // '12.ABC.345/01DE-35'
Cnpj::formatValue('123');            // '123' (não cabe na máscara)

Cnpj::stripValue('84.773.274/0001-03'); // '84773274000103'
Cnpj::stripValue('12.abc.345/01de-35'); // '12ABC34501DE35'
```

```python [Python]
from capibr import cnpj

cnpj.format("84773274000103")  # '84.773.274/0001-03'
cnpj.format("12abc34501de35")  # '12.ABC.345/01DE-35'
cnpj.format("123")             # '123' (não cabe na máscara)

cnpj.strip("84.773.274/0001-03")  # '84773274000103'
cnpj.strip("12.abc.345/01de-35")  # '12ABC34501DE35'
```

```java [Java]
import io.github.capibr.cnpj.Cnpj;

Cnpj.format("84773274000103"); // "84.773.274/0001-03"
Cnpj.format("12abc34501de35"); // "12.ABC.345/01DE-35"
Cnpj.format("123");            // "123" (não cabe na máscara)

Cnpj.strip("84.773.274/0001-03"); // "84773274000103"
Cnpj.strip("12.abc.345/01de-35"); // "12ABC34501DE35"
```

:::

## Gerar CNPJs para teste

`generate()` cria um CNPJ que sempre passa na validação. O primeiro argumento liga a máscara; o
segundo, o formato alfanumérico, com pelo menos uma letra nas 12 primeiras posições.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/cnpj';

generate(); // por exemplo '28498803761766'
generate(true); // por exemplo '13.229.227/3019-45'
generate(false, true); // por exemplo '15LKDQP9JSD228'
generate(true, true); // por exemplo 'W5.7H4.CZG/HRPS-53'
```

```php [PHP]
use Capibr\Cnpj\Cnpj;

Cnpj::generate();            // por exemplo '28498803761766'
Cnpj::generate(true);        // por exemplo '13.229.227/3019-45'
Cnpj::generate(false, true); // por exemplo '15LKDQP9JSD228'
Cnpj::generate(true, true);  // por exemplo 'W5.7H4.CZG/HRPS-53'
```

```python [Python]
from capibr import cnpj

cnpj.generate()                                  # por exemplo '28498803761766'
cnpj.generate(formatted=True)                    # por exemplo '13.229.227/3019-45'
cnpj.generate(alphanumeric=True)                 # por exemplo '15LKDQP9JSD228'
cnpj.generate(formatted=True, alphanumeric=True) # por exemplo 'W5.7H4.CZG/HRPS-53'
```

```java [Java]
import io.github.capibr.cnpj.Cnpj;

Cnpj.generate();                 // por exemplo "28498803761766"
Cnpj.generate(true);             // por exemplo "13.229.227/3019-45"
Cnpj.generateAlphanumeric();     // por exemplo "15LKDQP9JSD228"
Cnpj.generateAlphanumeric(true); // por exemplo "W5.7H4.CZG/HRPS-53"
```

:::

No Python, `formatted` e `alphanumeric` são argumentos nomeados; no Java, o alfanumérico tem o
seu próprio método, `generateAlphanumeric()`.

::: warning Só para testes
Os números gerados são aleatórios e válidos, então podem coincidir com o CNPJ de uma empresa
real. Use-os em testes e dados de exemplo, nunca para se passar por alguém.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. A comparação ignora a máscara e a caixa:
`'12.abc.345/01de-35'` e `'12ABC34501DE35'` são o mesmo valor. A lista de permissão vence tudo,
até o dígito verificador, e devolve `meta: null` (o valor foi aceito à força, não provado).

::: code-group

```ts [TypeScript]
import { Cnpj } from '@capibr/cnpj';

new Cnpj('84.773.274/0001-03').denyList(['84773274000103']).validate().reason; // 'denied'

new Cnpj('11.111.111/1111-11').allowList(['11111111111111']).isValid(); // true
```

```php [PHP]
use Capibr\Cnpj\Cnpj;

(new Cnpj('84.773.274/0001-03'))->denyList(['84773274000103'])->validate()->reason;
// ReasonCode::Denied

(new Cnpj('11.111.111/1111-11'))->allowList(['11111111111111'])->isValid(); // true
```

```python [Python]
from capibr.cnpj import Cnpj

Cnpj("84.773.274/0001-03").deny_list(["84773274000103"]).validate().reason  # ReasonCode.DENIED

Cnpj("11.111.111/1111-11").allow_list(["11111111111111"]).is_valid()  # True
```

```java [Java]
import io.github.capibr.cnpj.Cnpj;

new Cnpj("84.773.274/0001-03").denyList("84773274000103").validate().reason(); // ReasonCode.DENIED

new Cnpj("11.111.111/1111-11").allowList("11111111111111").isValid(); // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando o CNPJ é válido e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { Cnpj, ValidationException } from '@capibr/cnpj';

try {
    new Cnpj('11.111.111/1111-11').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'known_invalid'
        e.message; // 'cnpj: known_invalid'
    }
}
```

```php [PHP]
use Capibr\Cnpj\Cnpj;
use Capibr\Core\Exceptions\ValidationException;

try {
    (new Cnpj('11.111.111/1111-11'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::KnownInvalid
    $e->getMessage(); // 'cnpj: known_invalid'
}
```

```python [Python]
from capibr.cnpj import Cnpj, ValidationError

try:
    Cnpj("11.111.111/1111-11").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.KNOWN_INVALID
    str(e)    # 'cnpj: known_invalid'
```

```java [Java]
import io.github.capibr.cnpj.Cnpj;
import io.github.capibr.core.ValidationException;

try {
    new Cnpj("11.111.111/1111-11").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.KNOWN_INVALID
    e.getMessage(); // "cnpj: known_invalid"
}
```

:::

No TypeScript, `@capibr/cnpj` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`. No Python, `capibr.cnpj` reexporta `ReasonCode`, `ValidationError` (também como
`ValidationException`), `ValidationResult` e `DocumentMeta`. No Java eles ficam no pacote
`io.github.capibr.core`, que o módulo `io.github.capibr.cnpj` já traz.

## Como o dígito verificador é calculado

1. **Primeiro dígito:** dê a cada um dos 12 primeiros caracteres o seu valor (código ASCII menos
   48), multiplique pelos pesos 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2, some e tire o resto da
   divisão por 11. Se o resto for menor que 2, o dígito é 0; senão, é 11 menos o resto.
2. **Segundo dígito:** o mesmo, com os 13 primeiros caracteres (o primeiro verificador incluído)
   e os pesos 6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2.

Os pesos vão de 2 a 9 a partir da direita e recomeçam em 2.

Para `84.773.274/0001-03`: a soma do primeiro passo é 209, resto 0, dígito **0**; a do segundo
é 228, resto 8, dígito 11 - 8 = **3**.

Para o alfanumérico `12.ABC.345/01DE-35`, os valores são 1, 2, 17 (`A`), 18 (`B`), 19 (`C`), 3,
4, 5, 0, 1, 20 (`D`) e 21 (`E`). A soma do primeiro passo é 459, resto 8, dígito 11 - 8 =
**3**; a do segundo é 424, resto 6, dígito 11 - 6 = **5**.
