---
description: '@capibr/cpf, capibr/cpf e capibr-cpf: validação, formatação e geração de CPF em TypeScript, PHP, Python e Java, com a região fiscal.'
---

# cpf <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="cpf" />

Validação, formatação e geração de CPF (Cadastro de Pessoas Físicas). Funciona offline: confere
o tamanho, as sequências reservadas (`111.111.111-11`) e os dois dígitos verificadores (módulo
11), e informa a região fiscal pelo nono dígito.

| Linguagem               | Pacote                                                                                             | Requisito   | Código-fonte                                                                      |
| ----------------------- | -------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/cpf`](https://www.npmjs.com/package/@capibr/cpf)                                         | Node.js 22  | [packages/js/cpf](https://github.com/capibr/br/tree/main/packages/js/cpf)         |
| PHP                     | [`capibr/cpf`](https://packagist.org/packages/capibr/cpf)                                          | PHP 8.3     | [packages/php/cpf](https://github.com/capibr/br/tree/main/packages/php/cpf)       |
| Python                  | [`capibr-cpf`](https://pypi.org/project/capibr-cpf/)                                               | Python 3.10 | [packages/python/cpf](https://github.com/capibr/br/tree/main/packages/python/cpf) |
| Java                    | [`io.github.capibr:capibr-cpf`](https://central.sonatype.com/artifact/io.github.capibr/capibr-cpf) | Java 17     | [packages/java/cpf](https://github.com/capibr/br/tree/main/packages/java/cpf)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o gerador
online](/ferramentas/), que rodam este mesmo código.

## Instalação

::: code-group

```sh [npm]
npm install @capibr/cpf
```

```sh [composer]
composer require capibr/cpf
```

```sh [pip]
pip install capibr-cpf
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-cpf</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-cpf:0.1.0")
```

:::

## API em um relance

| O que                  | TypeScript             | PHP                         | Python                      | Java                      | Devolve                                                                                          |
| ---------------------- | ---------------------- | --------------------------- | --------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`          | `Cpf::validateValue($v)`    | `cpf.validate(v)`           | `Cpf.validate(v)`         | `ValidationResult`                                                                               |
| Validar com sim ou não | `isValid(v)`           | `Cpf::isValidValue($v)`     | `cpf.is_valid(v)`           | `Cpf.isValid(v)`          | `boolean`                                                                                        |
| Aplicar a máscara      | `format(v)`            | `Cpf::formatValue($v)`      | `cpf.format(v)`             | `Cpf.format(v)`           | `'000.000.000-00'`                                                                               |
| Tirar a máscara        | `strip(v)`             | `Cpf::stripValue($v)`       | `cpf.strip(v)`              | `Cpf.strip(v)`            | só os dígitos                                                                                    |
| Gerar um CPF válido    | `generate(formatted?)` | `Cpf::generate($formatted)` | `cpf.generate(formatted=f)` | `Cpf.generate(formatted)` | 11 dígitos, com máscara se pedido                                                                |
| Listas e exceção       | `new Cpf(v)`           | `new Cpf($v)`               | `Cpf(v)`                    | `new Cpf(v)`              | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar

`validate()` devolve o resultado completo; `isValid()` só o sim ou não. A entrada pode vir com
ou sem máscara.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/cpf';

isValid('529.982.247-25'); // true
isValid('52998224725'); // true

validate('529.982.247-25');
// {
//   valid: true,
//   reason: null,
//   normalized: '52998224725',
//   meta: { uf: 'ES-RJ', type: null, brand: null, keyType: null,
//           isHeadOffice: null, isAlphanumeric: null, pattern: null }
// }

validate('529.982.247-24');
// { valid: false, reason: 'bad_check_digit', normalized: '52998224724', meta: null }
```

```php [PHP]
use Capibr\Cpf\Cpf;

Cpf::isValidValue('529.982.247-25'); // true
Cpf::isValidValue('52998224725');    // true

$ok = Cpf::validateValue('529.982.247-25');
$ok->valid;      // true
$ok->normalized; // '52998224725'
$ok->meta?->uf;  // 'ES-RJ'

$bad = Cpf::validateValue('529.982.247-24');
$bad->valid;          // false
$bad->reason?->value; // 'bad_check_digit'
```

```python [Python]
from capibr import cpf

cpf.is_valid("529.982.247-25")  # True
cpf.is_valid("52998224725")     # True

ok = cpf.validate("529.982.247-25")
ok.valid       # True
ok.normalized  # '52998224725'
ok.meta.uf     # 'ES-RJ'

bad = cpf.validate("529.982.247-24")
bad.valid   # False
bad.reason  # ReasonCode.BAD_CHECK_DIGIT (igual a 'bad_check_digit')
```

```java [Java]
import io.github.capibr.cpf.Cpf;

Cpf.isValid("529.982.247-25"); // true
Cpf.isValid("52998224725");    // true

var ok = Cpf.validate("529.982.247-25");
ok.valid();      // true
ok.normalized(); // "52998224725"
ok.meta().uf();  // "ES-RJ"

var bad = Cpf.validate("529.982.247-24");
bad.valid();  // false
bad.reason(); // ReasonCode.BAD_CHECK_DIGIT
```

:::

### Motivos de um CPF inválido

| Entrada                  | `reason`          | Por quê                                                               |
| ------------------------ | ----------------- | --------------------------------------------------------------------- |
| `'5299822472'`           | `wrong_length`    | Tem 10 dígitos; o CPF tem 11.                                         |
| `'111.111.111-11'`       | `known_invalid`   | Todos os dígitos iguais: nunca é emitido.                             |
| `'000.000.000-00'`       | `known_invalid`   | Idem.                                                                 |
| `'529.982.247-24'`       | `bad_check_digit` | O último dígito deveria ser 5.                                        |
| na `denyList`            | `denied`          | Bloqueado por quem chamou.                                            |
| `null`, número ou objeto | `invalid_format`  | Não é texto (JavaScript sem tipos, `None` no Python, `null` no Java). |

Esses casos (menos os dois últimos) estão em
[`cpf.json`](https://github.com/capibr/br/blob/main/spec/cpf.json) e as quatro linguagens
(TypeScript, PHP, Python e Java) precisam dar exatamente essas respostas.

## Região fiscal (`meta.uf`)

O nono dígito do CPF indica a região fiscal onde ele foi emitido. Cada região cobre um ou mais
estados, então `meta.uf` traz a lista de UFs separadas por hífen.

| 9º dígito | `meta.uf`           | Estados                                            |
| :-------: | ------------------- | -------------------------------------------------- |
|     0     | `RS`                | Rio Grande do Sul                                  |
|     1     | `DF-GO-MS-MT-TO`    | DF, Goiás, MS, Mato Grosso e Tocantins             |
|     2     | `AC-AM-AP-PA-RO-RR` | Acre, Amazonas, Amapá, Pará, Rondônia e Roraima    |
|     3     | `CE-MA-PI`          | Ceará, Maranhão e Piauí                            |
|     4     | `AL-PB-PE-RN`       | Alagoas, Paraíba, Pernambuco e Rio Grande do Norte |
|     5     | `BA-SE`             | Bahia e Sergipe                                    |
|     6     | `MG`                | Minas Gerais                                       |
|     7     | `ES-RJ`             | Espírito Santo e Rio de Janeiro                    |
|     8     | `SP`                | São Paulo                                          |
|     9     | `PR-SC`             | Paraná e Santa Catarina                            |

A região é a da emissão, não a do endereço atual da pessoa. `meta` só vem em CPFs válidos.

## Formatar e tirar a máscara

`format()` aplica a máscara `000.000.000-00`. Ele não valida: um valor que não tem 11 dígitos
volta sem máscara, só com os dígitos. `strip()` remove tudo o que não é dígito.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/cpf';

format('52998224725'); // '529.982.247-25'
format('529 982 247 25'); // '529.982.247-25'
format('123'); // '123' (não cabe na máscara)

strip('529.982.247-25'); // '52998224725'
```

```php [PHP]
use Capibr\Cpf\Cpf;

Cpf::formatValue('52998224725');    // '529.982.247-25'
Cpf::formatValue('529 982 247 25'); // '529.982.247-25'
Cpf::formatValue('123');            // '123' (não cabe na máscara)

Cpf::stripValue('529.982.247-25');  // '52998224725'
```

```python [Python]
from capibr import cpf

cpf.format("52998224725")     # '529.982.247-25'
cpf.format("529 982 247 25")  # '529.982.247-25'
cpf.format("123")             # '123' (não cabe na máscara)

cpf.strip("529.982.247-25")   # '52998224725'
```

```java [Java]
import io.github.capibr.cpf.Cpf;

Cpf.format("52998224725");    // "529.982.247-25"
Cpf.format("529 982 247 25"); // "529.982.247-25"
Cpf.format("123");            // "123" (não cabe na máscara)

Cpf.strip("529.982.247-25"); // "52998224725"
```

:::

## Gerar CPFs para teste

`generate()` cria um CPF que sempre passa na validação, nunca uma sequência repetida. Com
`true`, vem com máscara.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/cpf';

generate(); // por exemplo '71428793860'
generate(true); // por exemplo '714.287.938-60'
```

```php [PHP]
use Capibr\Cpf\Cpf;

Cpf::generate();     // por exemplo '71428793860'
Cpf::generate(true); // por exemplo '714.287.938-60'
```

```python [Python]
from capibr import cpf

cpf.generate()                # por exemplo '71428793860'
cpf.generate(formatted=True)  # por exemplo '714.287.938-60'
```

```java [Java]
import io.github.capibr.cpf.Cpf;

Cpf.generate();     // por exemplo "71428793860"
Cpf.generate(true); // por exemplo "714.287.938-60"
```

:::

::: warning Só para testes
Os números gerados são aleatórios e válidos, então podem coincidir com o CPF de uma pessoa real.
Use-os em testes e dados de exemplo, nunca para se passar por alguém.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. A comparação ignora a máscara. A lista de
permissão vence tudo, até o dígito verificador, e devolve `meta: null` (o valor foi aceito à
força, não provado).

::: code-group

```ts [TypeScript]
import { Cpf } from '@capibr/cpf';

new Cpf('529.982.247-25').denyList(['52998224725']).validate().reason; // 'denied'

new Cpf('111.111.111-11').allowList(['111.111.111-11']).isValid(); // true
```

```php [PHP]
use Capibr\Cpf\Cpf;

(new Cpf('529.982.247-25'))->denyList(['52998224725'])->validate()->reason;
// ReasonCode::Denied

(new Cpf('111.111.111-11'))->allowList(['111.111.111-11'])->isValid(); // true
```

```python [Python]
from capibr.cpf import Cpf

Cpf("529.982.247-25").deny_list(["52998224725"]).validate().reason  # ReasonCode.DENIED

Cpf("111.111.111-11").allow_list(["111.111.111-11"]).is_valid()  # True
```

```java [Java]
import io.github.capibr.cpf.Cpf;

new Cpf("529.982.247-25").denyList("52998224725").validate().reason(); // ReasonCode.DENIED

new Cpf("111.111.111-11").allowList("111.111.111-11").isValid(); // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando o CPF é válido e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { Cpf, ValidationException } from '@capibr/cpf';

try {
    new Cpf('111.111.111-11').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'known_invalid'
        e.message; // 'cpf: known_invalid'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\Cpf\Cpf;

try {
    (new Cpf('111.111.111-11'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::KnownInvalid
    $e->getMessage(); // 'cpf: known_invalid'
}
```

```python [Python]
from capibr.cpf import Cpf, ValidationError

try:
    Cpf("111.111.111-11").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.KNOWN_INVALID
    str(e)    # 'cpf: known_invalid'
```

```java [Java]
import io.github.capibr.cpf.Cpf;
import io.github.capibr.core.ValidationException;

try {
    new Cpf("111.111.111-11").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.KNOWN_INVALID
    e.getMessage(); // "cpf: known_invalid"
}
```

:::

No TypeScript, `@capibr/cpf` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`. No Python, `capibr.cpf` reexporta `ReasonCode`, `ValidationError` (também como
`ValidationException`), `ValidationResult` e `DocumentMeta`, e a classe `Cpf` tem `allow_list()`,
`deny_list()` e `validate_or_fail()`. No Java
eles ficam no pacote `io.github.capibr.core`, que o módulo `io.github.capibr.cpf` já traz.

## Como o dígito verificador é calculado

1. **Primeiro dígito:** multiplique os 9 primeiros dígitos por 10, 9, 8, ..., 2, some e tire o
   resto da divisão por 11. Se o resto for menor que 2, o dígito é 0; senão, é 11 menos o resto.
2. **Segundo dígito:** o mesmo, com os 10 primeiros dígitos (o primeiro verificador incluído) e
   pesos de 11 a 2.

Para `529.982.247-25`: a soma do primeiro passo é 295, resto 9, dígito 11 - 9 = **2**; a do
segundo é 347, resto 6, dígito 11 - 6 = **5**.
