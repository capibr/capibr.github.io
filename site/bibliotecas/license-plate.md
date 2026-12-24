---
description: '@capibr/license-plate, capibr/license-plate, capibr-license-plate e io.github.capibr:capibr-license-plate: validação e geração de placas de veículo no padrão Mercosul e no antigo, em TypeScript, PHP, Python e Java, com o padrão detectado.'
---

# license-plate <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="license-plate" />

Validação e geração de placas de veículo nos dois padrões em uso no Brasil: o Mercosul
(`BRA1A23`) e o antigo, da placa cinza (`ABC-1234`). Funciona offline: confere o tamanho e a
posição das letras e dos números, e devolve o padrão em `meta.pattern`.

| Linguagem               | Pacote                                                                                                                 | Requisito   | Código-fonte                                                                                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/license-plate`](https://www.npmjs.com/package/@capibr/license-plate)                                         | Node.js 22  | [packages/js/license-plate](https://github.com/capibr/br/tree/main/packages/js/license-plate)         |
| PHP                     | [`capibr/license-plate`](https://packagist.org/packages/capibr/license-plate)                                          | PHP 8.3     | [packages/php/license-plate](https://github.com/capibr/br/tree/main/packages/php/license-plate)       |
| Python                  | [`capibr-license-plate`](https://pypi.org/project/capibr-license-plate/)                                               | Python 3.10 | [packages/python/license-plate](https://github.com/capibr/br/tree/main/packages/python/license-plate) |
| Java                    | [`io.github.capibr:capibr-license-plate`](https://central.sonatype.com/artifact/io.github.capibr/capibr-license-plate) | Java 17     | [packages/java/license-plate](https://github.com/capibr/br/tree/main/packages/java/license-plate)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o gerador
online](/ferramentas/#license-plate), que rodam este mesmo código.

::: info Só a forma
A placa não tem dígito verificador: a validação confere só a forma, não se a placa está
emplacada nem a qual veículo pertence. Isso é uma consulta ao DETRAN ou à SENATRAN.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/license-plate
```

```sh [composer]
composer require capibr/license-plate
```

```sh [pip]
pip install capibr-license-plate
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-license-plate</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-license-plate:0.1.0")
```

:::

## API em um relance

| O que                  | TypeScript                 | PHP                                        | Python                               | Java                                                             | Devolve                                                                                          |
| ---------------------- | -------------------------- | ------------------------------------------ | ------------------------------------ | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`              | `LicensePlate::validateValue($v)`          | `placa.validate(v)`                  | `LicensePlate.validate(v)`                                       | `ValidationResult`, com o padrão em `meta.pattern`                                               |
| Validar com sim ou não | `isValid(v)`               | `LicensePlate::isValidValue($v)`           | `placa.is_valid(v)`                  | `LicensePlate.isValid(v)`                                        | `boolean`                                                                                        |
| Formatar               | `format(v)`                | `LicensePlate::formatValue($v)`            | `placa.format(v)`                    | `LicensePlate.format(v)`                                         | `'ABC-1234'` na antiga; a Mercosul volta sem separador                                           |
| Normalizar             | `strip(v)`                 | `LicensePlate::stripValue($v)`             | `placa.strip(v)`                     | `LicensePlate.strip(v)`                                          | letras maiúsculas e números, sem separadores                                                     |
| Gerar uma placa        | `generate(formatted, old)` | `LicensePlate::generate($formatted, $old)` | `placa.generate(formatted=f, old=o)` | `LicensePlate.generate()`, `LicensePlate.generateOld(formatted)` | Mercosul por padrão; antiga com `old`, e com hífen se `formatted`                                |
| Listas e exceção       | `new LicensePlate(v)`      | `new LicensePlate($v)`                     | `LicensePlate(v)`                    | `new LicensePlate(v)`                                            | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar e descobrir o padrão

`validate()` devolve o resultado completo, com o padrão em `meta.pattern`; `isValid()` só o sim
ou não. A entrada pode vir em minúsculas, com hífen, ponto ou espaços.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/license-plate';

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
//           isHeadOffice: null, isAlphanumeric: null, pattern: 'mercosul' }
// }

validate('ABC-1234').meta?.pattern; // 'old'

validate('BRA1AA3');
// { valid: false, reason: 'invalid_format', normalized: 'BRA1AA3', meta: null }
```

```php [PHP]
use Capibr\LicensePlate\LicensePlate;

LicensePlate::isValidValue('BRA1A23');  // true (Mercosul)
LicensePlate::isValidValue('bra-1a23'); // true
LicensePlate::isValidValue('ABC-1234'); // true (padrão antigo)

$ok = LicensePlate::validateValue('bra-1a23');
$ok->normalized;     // 'BRA1A23'
$ok->meta?->pattern; // 'mercosul'

LicensePlate::validateValue('ABC-1234')->meta?->pattern; // 'old'

$bad = LicensePlate::validateValue('BRA1AA3');
$bad->valid;          // false
$bad->reason?->value; // 'invalid_format'
```

```python [Python]
from capibr import license_plate

license_plate.is_valid("BRA1A23")   # True (Mercosul)
license_plate.is_valid("bra-1a23")  # True
license_plate.is_valid("ABC-1234")  # True (padrão antigo)
license_plate.is_valid("BRA1AA3")   # False

ok = license_plate.validate("bra-1a23")
ok.valid         # True
ok.normalized    # 'BRA1A23'
ok.meta.pattern  # 'mercosul'

license_plate.validate("ABC-1234").meta.pattern  # 'old'

bad = license_plate.validate("BRA1AA3")
bad.valid   # False
bad.reason  # ReasonCode.INVALID_FORMAT
```

```java [Java]
import io.github.capibr.licenseplate.LicensePlate;

LicensePlate.isValid("BRA1A23");  // true (Mercosul)
LicensePlate.isValid("bra-1a23"); // true
LicensePlate.isValid("ABC-1234"); // true (padrão antigo)
LicensePlate.isValid("BRA1AA3");  // false

var ok = LicensePlate.validate("bra-1a23");
ok.valid();          // true
ok.normalized();     // "BRA1A23"
ok.meta().pattern(); // "mercosul"

LicensePlate.validate("ABC-1234").meta().pattern(); // "old"

var bad = LicensePlate.validate("BRA1AA3");
bad.valid();  // false
bad.reason(); // ReasonCode.INVALID_FORMAT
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

| Entrada                  | `reason`         | Por quê                                                               |
| ------------------------ | ---------------- | --------------------------------------------------------------------- |
| `'BRA1A2'`               | `wrong_length`   | Sobram 6 letras e números; a placa tem 7.                             |
| `'ABC-12345'`            | `wrong_length`   | Sobram 8.                                                             |
| `'ÁBC-1234'`             | `wrong_length`   | A letra com acento é descartada e sobram 6.                           |
| `'BRA1AA3'`              | `invalid_format` | Uma letra onde o padrão pede número.                                  |
| `'ABCD123'`              | `invalid_format` | Quatro letras no começo.                                              |
| `'1234567'`              | `invalid_format` | Só números.                                                           |
| na `denyList`            | `denied`         | Bloqueado por quem chamou.                                            |
| `null`, número ou objeto | `invalid_format` | Não é texto (JavaScript sem tipos, `None` no Python, `null` no Java). |

Esses casos (menos os dois últimos) estão em
[`license-plate.json`](https://github.com/capibr/br/blob/main/spec/license-plate.json) e as quatro
linguagens precisam dar exatamente essas respostas.

## Formatar e normalizar

`strip()` passa as letras de `a` a `z` para maiúsculas e tira tudo o que não é `A-Z` ou `0-9`.
Letras com acento e caracteres fora do ASCII são descartados, do mesmo jeito em TypeScript e em
PHP. `format()` põe o hífen na placa antiga; qualquer outro valor, a Mercosul incluída, volta
normalizado.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/license-plate';

strip('abc-1234'); // 'ABC1234'
format('abc1234'); // 'ABC-1234' (a placa antiga leva hífen)
format('bra-1a23'); // 'BRA1A23' (a Mercosul não tem separador)
format('BRA1A2'); // 'BRA1A2' (não cabe em nenhum padrão)
```

```php [PHP]
use Capibr\LicensePlate\LicensePlate;

LicensePlate::stripValue('abc-1234');  // 'ABC1234'
LicensePlate::formatValue('abc1234');  // 'ABC-1234' (a placa antiga leva hífen)
LicensePlate::formatValue('bra-1a23'); // 'BRA1A23' (a Mercosul não tem separador)
LicensePlate::formatValue('BRA1A2');   // 'BRA1A2' (não cabe em nenhum padrão)
```

```python [Python]
from capibr import license_plate

license_plate.strip("abc-1234")   # 'ABC1234'
license_plate.format("abc1234")   # 'ABC-1234' (a placa antiga leva hífen)
license_plate.format("bra-1a23")  # 'BRA1A23' (a Mercosul não tem separador)
license_plate.format("BRA1A2")    # 'BRA1A2' (não cabe em nenhum padrão)
```

```java [Java]
import io.github.capibr.licenseplate.LicensePlate;

LicensePlate.strip("abc-1234");  // "ABC1234"
LicensePlate.format("abc1234");  // "ABC-1234" (a placa antiga leva hífen)
LicensePlate.format("bra-1a23"); // "BRA1A23" (a Mercosul não tem separador)
LicensePlate.format("BRA1A2");   // "BRA1A2" (não cabe em nenhum padrão)
```

:::

## Gerar placas para teste

`generate()` cria uma placa Mercosul válida. Com `old` igual a `true`, a placa sai no padrão
antigo, e `formatted` põe o hífen nela (a Mercosul não muda).

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/license-plate';

generate(); // por exemplo 'RRQ3K62'
generate(false, true); // por exemplo 'RQU4654'
generate(true, true); // por exemplo 'YAF-2265'
```

```php [PHP]
use Capibr\LicensePlate\LicensePlate;

LicensePlate::generate();            // por exemplo 'RRQ3K62'
LicensePlate::generate(false, true); // por exemplo 'RQU4654'
LicensePlate::generate(true, true);  // por exemplo 'YAF-2265'
```

```python [Python]
from capibr import license_plate

license_plate.generate()                           # por exemplo 'RRQ3K62'
license_plate.generate(formatted=False, old=True)  # por exemplo 'RQU4654'
license_plate.generate(formatted=True, old=True)   # por exemplo 'YAF-2265'
```

```java [Java]
import io.github.capibr.licenseplate.LicensePlate;

LicensePlate.generate();        // por exemplo "RRQ3K62"
LicensePlate.generateOld();     // por exemplo "RQU4654"
LicensePlate.generateOld(true); // por exemplo "YAF-2265"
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
import { LicensePlate } from '@capibr/license-plate';

new LicensePlate('BRA1A23').denyList(['bra-1a23']).validate().reason; // 'denied'

new LicensePlate('BRA1AA3').allowList(['BRA1AA3']).isValid(); // true
```

```php [PHP]
use Capibr\LicensePlate\LicensePlate;

(new LicensePlate('BRA1A23'))->denyList(['bra-1a23'])->validate()->reason;
// ReasonCode::Denied

(new LicensePlate('BRA1AA3'))->allowList(['BRA1AA3'])->isValid(); // true
```

```python [Python]
from capibr.license_plate import LicensePlate

LicensePlate("BRA1A23").deny_list(["bra-1a23"]).validate().reason  # ReasonCode.DENIED

LicensePlate("BRA1AA3").allow_list(["BRA1AA3"]).is_valid()  # True
```

```java [Java]
import io.github.capibr.licenseplate.LicensePlate;

new LicensePlate("BRA1A23").denyList("bra-1a23").validate().reason(); // ReasonCode.DENIED

new LicensePlate("BRA1AA3").allowList("BRA1AA3").isValid(); // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando a placa é válida e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { LicensePlate, ValidationException } from '@capibr/license-plate';

try {
    new LicensePlate('BRA1AA3').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'invalid_format'
        e.message; // 'license-plate: invalid_format'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\LicensePlate\LicensePlate;

try {
    (new LicensePlate('BRA1AA3'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::InvalidFormat
    $e->getMessage(); // 'license-plate: invalid_format'
}
```

```python [Python]
from capibr.license_plate import LicensePlate, ValidationError

try:
    LicensePlate("BRA1AA3").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.INVALID_FORMAT
    str(e)    # 'license-plate: invalid_format'
```

```java [Java]
import io.github.capibr.licenseplate.LicensePlate;
import io.github.capibr.core.ValidationException;

try {
    new LicensePlate("BRA1AA3").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.INVALID_FORMAT
    e.getMessage(); // "license-plate: invalid_format"
}
```

:::

No TypeScript, `@capibr/license-plate` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`. No Python, `capibr.license_plate` reexporta `ReasonCode`, `ValidationError` (também
como `ValidationException`), `ValidationResult` e `DocumentMeta`. No Java eles ficam no pacote
`io.github.capibr.core`, que o módulo `io.github.capibr.licenseplate` já traz.
