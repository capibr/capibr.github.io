---
description: '@capibr/rg, capibr/rg, capibr-rg e io.github.capibr:capibr-rg: validação, formatação e geração de RG (carteira de identidade) pelo formato e da Carteira de Identidade Nacional (CIN) pelo CPF, em TypeScript, PHP, Python e Java.'
---

# rg <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="rg" />

Validação, formatação e geração de RG (carteira de identidade) e da Carteira de Identidade
Nacional (CIN). Funciona offline. O RG é conferido **só pelo formato**, porque nenhum estado
publica uma regra de dígito verificador; a CIN, cujo número é o CPF, é conferida com os dois
dígitos verificadores do [`cpf`](/bibliotecas/cpf). O estado emissor é opcional.

| Linguagem               | Pacote                                                                                           | Requisito   | Código-fonte                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------ | ----------- | ------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/rg`](https://www.npmjs.com/package/@capibr/rg)                                         | Node.js 22  | [packages/js/rg](https://github.com/capibr/br/tree/main/packages/js/rg)         |
| PHP                     | [`capibr/rg`](https://packagist.org/packages/capibr/rg)                                          | PHP 8.3     | [packages/php/rg](https://github.com/capibr/br/tree/main/packages/php/rg)       |
| Python                  | [`capibr-rg`](https://pypi.org/project/capibr-rg/)                                               | Python 3.10 | [packages/python/rg](https://github.com/capibr/br/tree/main/packages/python/rg) |
| Java                    | [`io.github.capibr:capibr-rg`](https://central.sonatype.com/artifact/io.github.capibr/capibr-rg) | Java 17     | [packages/java/rg](https://github.com/capibr/br/tree/main/packages/java/rg)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o gerador online](/ferramentas/#rg), que
rodam este mesmo código.

::: warning O que é conferido, e o que não é
**RG: só o formato.** Cada estado numera as próprias carteiras (a Lei nº 7.116/1983, art. 3º,
alínea d, manda a carteira trazer o registro geral no órgão emitente, sem fixar formato nem
dígito verificador), e nenhum estado publica uma regra de dígito verificador que pudéssemos
confirmar numa fonte oficial. A regra de São Paulo (módulo 11 com `X`) circula em geradores e
validadores na internet, mas não encontramos documento oficial que a descreva; RJ, MG e os
demais estados também não. Por isso um RG é aceito quando, sem separadores, tem de 5 a 14
caracteres, todos dígitos, com um `X` opcional no fim. Esse intervalo é uma escolha do pacote
para barrar o que claramente não é RG, não uma regra oficial. **Um RG aceito pode não existir**,
e `checked` vem `false`.

**CIN: o dígito verificador do CPF.** O número da Carteira de Identidade Nacional é o CPF
(Decreto nº 10.977/2022, art. 3º). Com `cin` ligado, o número é validado como CPF, com os dois
dígitos verificadores, e `checked` vem `true`.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/rg
```

```sh [composer]
composer require capibr/rg
```

```sh [pip]
pip install capibr-rg
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-rg</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-rg:0.1.0")
```

:::

## API em um relance

| O que                      | TypeScript             | PHP                                | Python                          | Java                                         | Devolve                                                                                          |
| -------------------------- | ---------------------- | ---------------------------------- | ------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes       | `validate(v, options)` | `Rg::validateValue($v, $uf, $cin)` | `rg.validate(v, uf=, cin=)`     | `Rg.validate(v, RgOptions)`                  | `ValidationResult`, com `meta.uf` e `meta.type` (`rg` ou `cin`)                                  |
| Validar com sim ou não     | `isValid(v, options)`  | `Rg::isValidValue($v, $uf, $cin)`  | `rg.is_valid(v, uf=, cin=)`     | `Rg.isValid(v, RgOptions)`                   | `boolean`                                                                                        |
| Tipo, estado e conferência | `info(v, options)`     | `Rg::infoValue($v, $uf, $cin)`     | `rg.info(v, uf=, cin=)`         | `Rg.info(v, RgOptions)`                      | `{ type, uf, checked }` de um número válido, ou `null`                                           |
| Formatar                   | `format(v, options)`   | `Rg::formatValue($v, $uf, $cin)`   | `rg.format(v, uf=, cin=)`       | `Rg.format(v, RgOptions)`                    | a CIN com a máscara do CPF; o RG sem separadores (não tem máscara nacional)                      |
| Normalizar                 | `strip(v, options)`    | `Rg::stripValue($v, $uf, $cin)`    | `rg.strip(v, uf=, cin=)`        | `Rg.strip(v, RgOptions)`                     | sem separadores e com as letras em maiúsculas (na CIN, só os dígitos)                            |
| Gerar para teste           | `generate(options)`    | `Rg::generate($cin, $formatted)`   | `rg.generate(cin=, formatted=)` | `Rg.generate()`, `Rg.generateCin(formatted)` | 9 dígitos aleatórios, ou um CPF válido com `cin`                                                 |
| Listas e exceção           | `new Rg(v, options)`   | `new Rg($v, $uf, $cin)`            | `Rg(v, uf=, cin=)`              | `new Rg(v, RgOptions)`                       | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

No TypeScript, `options` é `{ uf?: string | null; cin?: boolean }`. No PHP, `$uf` e `$cin` são
argumentos (`?string $uf = null`, `bool $cin = false`), e dá para passar só a CIN pelo nome:
`Rg::isValidValue($v, cin: true)`. No Python são argumentos nomeados (`uf="SP"`, `cin=True`); no
Java, um `RgOptions` (`RgOptions.defaults().withUf("SP")` ou `.withCin(true)`), e a CIN para
teste sai de `Rg.generateCin(formatted)`.

## Validar um RG

No RG, espaços, pontos, hífens e barras saem e as letras viram maiúsculas; qualquer outro
caractere fica e torna o número `invalid_format`. Letras de UF antes do número (`MG-12.345.678`)
não são aceitas: passe a UF na opção `uf`. A UF não muda a regra, já que nenhuma foi confirmada;
ela só é conferida, pela [regra de UF](/bibliotecas/core#a-regra-de-uf) (uma sigla que não é de estado dá `unknown_uf`), e
devolvida em `meta.uf`.

::: code-group

```ts [TypeScript]
import { info, isValid, validate } from '@capibr/rg';

isValid('12.345.678-9'); // true (formato)
isValid('12.345.678-X', { uf: 'SP' }); // true
isValid('12.345.678-9', { uf: 'XX' }); // false (unknown_uf)
isValid('1234'); // false (wrong_length)

validate('12.345.678-9', { uf: 'SP' });
// {
//   valid: true,
//   reason: null,
//   normalized: '123456789',
//   meta: { uf: 'SP', type: 'rg', brand: null, keyType: null,
//           isHeadOffice: null, isAlphanumeric: null, pattern: null }
// }

info('12.345.678-9', { uf: 'sp' }); // { type: 'rg', uf: 'SP', checked: false }
```

```php [PHP]
use Capibr\Rg\Rg;

Rg::isValidValue('12.345.678-9');       // true (formato)
Rg::isValidValue('12.345.678-X', 'SP'); // true

$ok = Rg::validateValue('12.345.678-9', 'SP');
$ok->normalized; // '123456789'
$ok->meta?->uf;  // 'SP'

$bad = Rg::validateValue('12.345.678-9', 'XX');
$bad->valid;          // false
$bad->reason?->value; // 'unknown_uf'
```

```python [Python]
from capibr import rg

rg.is_valid("12.345.678-9")           # True (formato)
rg.is_valid("12.345.678-X", uf="SP")  # True
rg.is_valid("12.345.678-9", uf="XX")  # False (unknown_uf)
rg.is_valid("1234")                   # False (wrong_length)

ok = rg.validate("12.345.678-9", uf="SP")
ok.valid       # True
ok.normalized  # '123456789'
ok.meta.uf     # 'SP'
ok.meta.type   # 'rg'

rg.info("12.345.678-9", uf="sp")  # RgInfo(type='rg', uf='SP', checked=False)
```

```java [Java]
import io.github.capibr.rg.Rg;
import io.github.capibr.rg.RgOptions;

RgOptions sp = RgOptions.defaults().withUf("SP");

Rg.isValid("12.345.678-9");                                    // true (formato)
Rg.isValid("12.345.678-X", sp);                                // true
Rg.isValid("12.345.678-9", RgOptions.defaults().withUf("XX")); // false (unknown_uf)
Rg.isValid("1234");                                            // false (wrong_length)

var ok = Rg.validate("12.345.678-9", sp);
ok.valid();       // true
ok.normalized();  // "123456789"
ok.meta().uf();   // "SP"
ok.meta().type(); // "rg"

Rg.info("12.345.678-9", RgOptions.defaults().withUf("sp")).orElseThrow();
// RgInfo[type=rg, uf=SP, checked=false]
```

:::

## Validar uma CIN

Com `cin` ligado, o número é lido como CPF: tudo o que não é dígito sai, e os 11 dígitos precisam
passar nos dois dígitos verificadores.

::: code-group

```ts [TypeScript]
import { format, info, isValid } from '@capibr/rg';

isValid('529.982.247-25', { cin: true }); // true (CPF válido)
isValid('529.982.247-24', { cin: true }); // false (bad_check_digit)
info('52998224725', { cin: true }); // { type: 'cin', uf: null, checked: true }
format('52998224725', { cin: true }); // '529.982.247-25'
```

```php [PHP]
use Capibr\Rg\Rg;

Rg::isValidValue('529.982.247-25', cin: true); // true
Rg::isValidValue('529.982.247-24', cin: true); // false

$info = Rg::infoValue('52998224725', cin: true);
$info->type;    // 'cin'
$info->checked; // true

Rg::formatValue('52998224725', cin: true); // '529.982.247-25'
```

```python [Python]
from capibr import rg

rg.is_valid("529.982.247-25", cin=True)  # True (CPF válido)
rg.is_valid("529.982.247-24", cin=True)  # False (bad_check_digit)
rg.info("52998224725", cin=True)         # RgInfo(type='cin', uf=None, checked=True)
rg.format("52998224725", cin=True)       # '529.982.247-25'
```

```java [Java]
import io.github.capibr.rg.Rg;
import io.github.capibr.rg.RgOptions;

RgOptions cin = RgOptions.defaults().withCin(true);

Rg.isValid("529.982.247-25", cin);         // true (CPF válido)
Rg.isValid("529.982.247-24", cin);         // false (bad_check_digit)
Rg.info("52998224725", cin).orElseThrow(); // RgInfo[type=cin, uf=null, checked=true]
Rg.format("52998224725", cin);             // "529.982.247-25"
```

:::

### Motivos de um RG ou CIN inválido

Na ordem em que são conferidos (as listas vêm antes):

| Entrada                         | `reason`          | Por quê                                                 |
| ------------------------------- | ----------------- | ------------------------------------------------------- |
| na `denyList`                   | `denied`          | Bloqueado por quem chamou.                              |
| `'MG-12.345.678'`               | `invalid_format`  | Letras de UF antes do número: passe a UF na opção `uf`. |
| `'12345X6'`                     | `invalid_format`  | O `X` só pode vir no fim.                               |
| `'1234'`                        | `wrong_length`    | Menos de 5 caracteres.                                  |
| `'123456789012345'`             | `wrong_length`    | Mais de 14 caracteres.                                  |
| `'111.111.111-11'` com `cin`    | `known_invalid`   | CIN com os 11 dígitos iguais.                           |
| `'529.982.247-24'` com `cin`    | `bad_check_digit` | Os dígitos verificadores do CPF não conferem.           |
| `'12.345.678-9'` com `uf: 'XX'` | `unknown_uf`      | `XX` não é sigla de estado.                             |

Esses casos (menos o último) estão em
[`rg.json`](https://github.com/capibr/br/blob/main/spec/rg.json) e as quatro linguagens (TypeScript,
PHP, Python e Java) precisam dar exatamente essas respostas.

## Formatar e normalizar

O RG não tem máscara nacional, então `format()` devolve o número sem separadores; a CIN sai com a
máscara do CPF.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/rg';

strip('12.345.678-x'); // '12345678X'
format('12.345.678-9'); // '123456789' (RG não tem máscara nacional)
format('52998224725', { cin: true }); // '529.982.247-25'
```

```php [PHP]
use Capibr\Rg\Rg;

Rg::stripValue('12.345.678-x');            // '12345678X'
Rg::formatValue('12.345.678-9');           // '123456789'
Rg::formatValue('52998224725', cin: true); // '529.982.247-25'
```

```python [Python]
from capibr import rg

rg.strip("12.345.678-x")            # '12345678X'
rg.format("12.345.678-9")           # '123456789' (RG não tem máscara nacional)
rg.format("52998224725", cin=True)  # '529.982.247-25'
```

```java [Java]
import io.github.capibr.rg.Rg;
import io.github.capibr.rg.RgOptions;

Rg.strip("12.345.678-x");                                     // "12345678X"
Rg.format("12.345.678-9"); // "123456789" (RG não tem máscara nacional)
Rg.format("52998224725", RgOptions.defaults().withCin(true)); // "529.982.247-25"
```

:::

## Gerar números para teste

`generate()` cria 9 dígitos aleatórios, só formato. Com `cin`, gera um CPF válido, e `formatted`
põe a máscara do CPF nele.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/rg';

generate(); // por exemplo '580910647'
generate({ cin: true }); // por exemplo '97648663953'
generate({ cin: true, formatted: true }); // por exemplo '976.486.639-53'
```

```php [PHP]
use Capibr\Rg\Rg;

Rg::generate();                             // por exemplo '480923996'
Rg::generate(cin: true, formatted: true);   // por exemplo '468.642.474-73'
```

```python [Python]
from capibr import rg

rg.generate()                          # por exemplo '580910647'
rg.generate(cin=True)                  # por exemplo '97648663953'
rg.generate(cin=True, formatted=True)  # por exemplo '976.486.639-53'
```

```java [Java]
import io.github.capibr.rg.Rg;

Rg.generate();        // por exemplo "580910647"
Rg.generateCin();     // por exemplo "97648663953"
Rg.generateCin(true); // por exemplo "976.486.639-53"
```

:::

::: warning Só para testes
Um RG gerado é só formato (nenhum dígito verificador de estado é calculado), e uma CIN gerada pode
coincidir com o CPF de uma pessoa real. Use-os em testes e dados de exemplo.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. A comparação usa o valor normalizado:
`'12.345.678-x'` e `'12345678X'` são o mesmo valor. A lista de permissão vence tudo e devolve
`meta: null`.

::: code-group

```ts [TypeScript]
import { Rg } from '@capibr/rg';

new Rg('12.345.678-x').denyList(['12345678X']).validate().reason; // 'denied'
new Rg('1234').allowList(['1234']).isValid(); // true
```

```php [PHP]
use Capibr\Rg\Rg;

(new Rg('12.345.678-x'))->denyList(['12345678X'])->validate()->reason; // ReasonCode::Denied
(new Rg('1234'))->allowList(['1234'])->isValid(); // true
```

```python [Python]
from capibr.rg import Rg

Rg("12.345.678-x").deny_list(["12345678X"]).validate().reason  # ReasonCode.DENIED
Rg("1234").allow_list(["1234"]).is_valid()                     # True
```

```java [Java]
import io.github.capibr.rg.Rg;

new Rg("12.345.678-x").denyList("12345678X").validate().reason(); // ReasonCode.DENIED
new Rg("1234").allowList("1234").isValid();                       // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando o número é válido e lança `ValidationException` quando
não é. A classe também tem `info()`.

::: code-group

```ts [TypeScript]
import { Rg, ValidationException } from '@capibr/rg';

try {
    new Rg('529.982.247-24', { cin: true }).validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'bad_check_digit'
        e.message; // 'rg: bad_check_digit'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\Rg\Rg;

try {
    (new Rg('529.982.247-24', null, true))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::BadCheckDigit
    $e->getMessage(); // 'rg: bad_check_digit'
}
```

```python [Python]
from capibr.rg import Rg, ValidationError

try:
    Rg("529.982.247-24", cin=True).validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.BAD_CHECK_DIGIT
    str(e)    # 'rg: bad_check_digit'
```

```java [Java]
import io.github.capibr.core.ValidationException;
import io.github.capibr.rg.Rg;
import io.github.capibr.rg.RgOptions;

try {
    new Rg("529.982.247-24", RgOptions.defaults().withCin(true)).validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.BAD_CHECK_DIGIT
    e.getMessage(); // "rg: bad_check_digit"
}
```

:::

No TypeScript, `@capibr/rg` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`. No Python, `capibr.rg` reexporta `ReasonCode`, `ValidationError` (também como
`ValidationException`), `ValidationResult` e `DocumentMeta`. No Java eles ficam no pacote
`io.github.capibr.core`, que o módulo `io.github.capibr.rg` já traz.

## Fontes

- [Lei nº 7.116, de 29 de agosto de 1983](https://www.planalto.gov.br/ccivil_03/leis/1980-1988/l7116.htm):
  art. 3º, alínea d (a carteira traz o registro geral no órgão emitente, sem formato fixado em
  lei), alínea h e § 1º, na redação da Lei nº 14.534/2023 (o número de inscrição no CPF é o
  registro geral dos documentos novos).
- [Decreto nº 10.977, de 23 de fevereiro de 2022](https://planalto.gov.br/ccivil_03/_Ato2019-2022/2022/Decreto/D10977.htm):
  art. 3º (o número de inscrição no CPF é o registro geral nacional da Carteira de Identidade),
  art. 11, IV, e art. 25 (as carteiras antigas valem por dez anos da entrada em vigor do
  decreto).
- A validação do CPF segue o [`cpf`](/bibliotecas/cpf), que cita as próprias fontes.
