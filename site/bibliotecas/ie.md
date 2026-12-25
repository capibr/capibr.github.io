---
description: '@capibr/ie, capibr/ie, capibr-ie e io.github.capibr:capibr-ie: validação e geração de Inscrição Estadual (IE) dos 27 estados em TypeScript, PHP, Python e Java, com a regra de cada UF.'
---

# ie <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="ie" />

Validação e geração de Inscrição Estadual (IE), com a regra de cada um dos 27 estados. Cada UF
escreve a IE de um jeito: a quantidade de dígitos, os dígitos iniciais fixos e o cálculo do
dígito verificador mudam de estado para estado, então toda chamada recebe **o número e o
estado**. Funciona offline.

| Linguagem               | Pacote                                                                                           | Requisito   | Código-fonte                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------ | ----------- | ------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/ie`](https://www.npmjs.com/package/@capibr/ie)                                         | Node.js 22  | [packages/js/ie](https://github.com/capibr/br/tree/main/packages/js/ie)         |
| PHP                     | [`capibr/ie`](https://packagist.org/packages/capibr/ie)                                          | PHP 8.3     | [packages/php/ie](https://github.com/capibr/br/tree/main/packages/php/ie)       |
| Python                  | [`capibr-ie`](https://pypi.org/project/capibr-ie/)                                               | Python 3.10 | [packages/python/ie](https://github.com/capibr/br/tree/main/packages/python/ie) |
| Java                    | [`io.github.capibr:capibr-ie`](https://central.sonatype.com/artifact/io.github.capibr/capibr-ie) | Java 17     | [packages/java/ie](https://github.com/capibr/br/tree/main/packages/java/ie)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o gerador
online](/ferramentas/#validador-de-ie), que rodam este mesmo código.

::: info Só a forma do número
A validação confere a forma do número, não se a inscrição existe ou está ativa: para isso, só a
consulta na SEFAZ do estado ou no Sintegra.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/ie
```

```sh [composer]
composer require capibr/ie
```

```sh [pip]
pip install capibr-ie
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-ie</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-ie:0.1.0")
```

:::

## API em um relance

| O que                  | TypeScript                  | PHP                          | Python                  | Java                         | Devolve                                                                                          |
| ---------------------- | --------------------------- | ---------------------------- | ----------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v, uf)`           | `Ie::validateValue($v, $uf)` | `ie.validate(v, uf)`    | `Ie.validate(v, uf)`         | `ValidationResult`, com a UF em `meta.uf`                                                        |
| Validar com sim ou não | `isValid(v, uf)`            | `Ie::isValidValue($v, $uf)`  | `ie.is_valid(v, uf)`    | `Ie.isValid(v, uf)`          | `boolean`                                                                                        |
| Formatar               | `format(v, uf)`             | `Ie::formatValue($v, $uf)`   | `ie.format(v, uf)`      | `Ie.format(v, uf)`           | só os dígitos: a IE ainda não tem máscara                                                        |
| Tirar a máscara        | `strip(v)`                  | `Ie::stripValue($v)`         | `ie.strip(v)`           | `Ie.strip(v)`                | só os dígitos (o estado não entra)                                                               |
| Gerar uma IE válida    | `generate(uf)`              | `Ie::generate($uf)`          | `ie.generate(uf)`       | `Ie.generate(uf)`            | os dígitos de uma IE do estado, sem máscara                                                      |
| Listas e exceção       | `new Ie(v, uf)`             | `new Ie($v, $uf)`            | `Ie(v, uf)`             | `new Ie(v, uf)`              | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |
| Os estados             | `StateEnum`                 | `StateEnum` (enum)           | `StateEnum` (`IntEnum`) | `StateEnum` (enum, `code()`) | as 27 UFs com o código do IBGE (`StateEnum.SP` vale 35)                                          |
| Estado desconhecido    | `InvalidStateRuleException` | `InvalidStateRuleException`  | `InvalidStateRuleError` | `InvalidStateRuleException`  | lançada quando o estado não é uma UF, com o motivo `unknown_uf`                                  |

## Validar

`validate()` devolve o resultado completo; `isValid()` só o sim ou não. A IE pode vir com ou sem
máscara, e a do produtor rural de São Paulo mantém o `P` na frente.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/ie';

isValid('343.173.196.450', 'SP'); // true
isValid('343.173.196.451', 'SP'); // false
isValid('P-01100424.3/002', 'SP'); // true (produtor rural de SP)
isValid('0013000001-9', 'MT'); // true

validate('343.173.196.450', 'SP');
// {
//   valid: true,
//   reason: null,
//   normalized: '343173196450',
//   meta: { uf: 'SP', type: null, brand: null, keyType: null,
//           isHeadOffice: null, isAlphanumeric: null, pattern: null }
// }

validate('343.173.196.451', 'SP');
// { valid: false, reason: 'bad_check_digit', normalized: '343173196451', meta: null }
```

```php [PHP]
use Capibr\Ie\Ie;

Ie::isValidValue('343.173.196.450', 'SP');  // true
Ie::isValidValue('343.173.196.451', 'SP');  // false
Ie::isValidValue('P-01100424.3/002', 'SP'); // true (produtor rural de SP)
Ie::isValidValue('0013000001-9', 'MT');     // true

$ok = Ie::validateValue('343.173.196.450', 'SP');
$ok->valid;      // true
$ok->normalized; // '343173196450'
$ok->meta?->uf;  // 'SP'

$bad = Ie::validateValue('343.173.196.451', 'SP');
$bad->valid;          // false
$bad->reason?->value; // 'bad_check_digit'
```

```python [Python]
from capibr import ie

ie.is_valid("343.173.196.450", "SP")   # True
ie.is_valid("343.173.196.451", "SP")   # False
ie.is_valid("P-01100424.3/002", "SP")  # True (produtor rural de SP)
ie.is_valid("0013000001-9", "MT")      # True

ok = ie.validate("343.173.196.450", "SP")
ok.valid       # True
ok.normalized  # '343173196450'
ok.meta.uf     # 'SP'

bad = ie.validate("343.173.196.451", "SP")
bad.valid   # False
bad.reason  # ReasonCode.BAD_CHECK_DIGIT
```

```java [Java]
import io.github.capibr.ie.Ie;

Ie.isValid("343.173.196.450", "SP");  // true
Ie.isValid("343.173.196.451", "SP");  // false
Ie.isValid("P-01100424.3/002", "SP"); // true (produtor rural de SP)
Ie.isValid("0013000001-9", "MT");     // true

var ok = Ie.validate("343.173.196.450", "SP");
ok.valid();      // true
ok.normalized(); // "343173196450"
ok.meta().uf();  // "SP"

var bad = Ie.validate("343.173.196.451", "SP");
bad.valid();  // false
bad.reason(); // ReasonCode.BAD_CHECK_DIGIT
```

:::

## O argumento do estado

O estado escolhe a regra, então ele é obrigatório em `validate()`, `isValid()`, `format()`,
`generate()` e no construtor. Ele pode vir de três jeitos:

| Forma          | Exemplos                        | Observação                                                                                                    |
| -------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Sigla da UF    | `'SP'`, `'sp'`, `' Sp '`        | Pela [regra de UF](/bibliotecas/core#a-regra-de-uf): qualquer caixa e espaços só em volta (`'S P'` não vale). |
| Código do IBGE | `35`, `'35'`, `'035'`           | Em número ou em texto só com dígitos.                                                                         |
| `StateEnum`    | `StateEnum.SP`, `StateEnum::SP` | O objeto no TypeScript, o enum no PHP e no Java, o `IntEnum` no Python.                                       |

`meta.uf` sempre devolve a sigla em maiúsculas, seja qual for a forma usada.

::: code-group

```ts [TypeScript]
import { StateEnum, validate } from '@capibr/ie';

validate('062.307.904/0081', 'MG').meta?.uf; // 'MG'
validate('062.307.904/0081', 31).meta?.uf; // 'MG' (código do IBGE)
validate('062.307.904/0081', '031').meta?.uf; // 'MG'
validate('062.307.904/0081', StateEnum.MG).meta?.uf; // 'MG'
StateEnum.MT; // 51
```

```php [PHP]
use Capibr\Ie\Ie;
use Capibr\Ie\StateEnum;

Ie::validateValue('062.307.904/0081', 'MG')->meta?->uf;          // 'MG'
Ie::validateValue('062.307.904/0081', 31)->meta?->uf;            // 'MG' (código do IBGE)
Ie::validateValue('062.307.904/0081', '031')->meta?->uf;         // 'MG'
Ie::validateValue('062.307.904/0081', StateEnum::MG)->meta?->uf; // 'MG'
StateEnum::MT->value;                                            // 51
```

```python [Python]
from capibr import ie
from capibr.ie import StateEnum

ie.validate("062.307.904/0081", "MG").meta.uf          # 'MG'
ie.validate("062.307.904/0081", 31).meta.uf            # 'MG' (código do IBGE)
ie.validate("062.307.904/0081", "031").meta.uf         # 'MG'
ie.validate("062.307.904/0081", StateEnum.MG).meta.uf  # 'MG'
StateEnum.MT == 51                                      # True (um IntEnum)
```

```java [Java]
import io.github.capibr.ie.Ie;
import io.github.capibr.ie.StateEnum;

Ie.validate("062.307.904/0081", "MG").meta().uf();         // "MG"
Ie.validate("062.307.904/0081", 31).meta().uf();           // "MG" (código do IBGE)
Ie.validate("062.307.904/0081", "031").meta().uf();        // "MG"
Ie.validate("062.307.904/0081", StateEnum.MG).meta().uf(); // "MG"
StateEnum.MT.code();                                       // 51
```

:::

### Estado desconhecido (`unknown_uf`)

Um estado que não é uma das 27 UFs (`'XX'`, `'sao paulo'`, `99`, `''`) não é um número
inválido: é uma chamada errada. Por isso ele não volta no resultado; o construtor, `validate()`,
`isValid()`, `format()` e `generate()` lançam `InvalidStateRuleException`, com o motivo
`unknown_uf`. Ela estende `ValidationException`, então um `catch` só pega as duas.

::: code-group

```ts [TypeScript]
import { InvalidStateRuleException, validate } from '@capibr/ie';

try {
    validate('343.173.196.450', 'XX');
} catch (e) {
    if (e instanceof InvalidStateRuleException) {
        e.reason; // 'unknown_uf'
        e.message; // 'ie: unknown_uf'
    }
}
```

```php [PHP]
use Capibr\Ie\Ie;
use Capibr\Ie\InvalidStateRuleException;

try {
    Ie::validateValue('343.173.196.450', 'XX');
} catch (InvalidStateRuleException $e) {
    $e->reason;       // ReasonCode::UnknownUf
    $e->getMessage(); // 'ie: unknown_uf'
}
```

```python [Python]
from capibr import ie
from capibr.ie import InvalidStateRuleError

try:
    ie.validate("343.173.196.450", "XX")
except InvalidStateRuleError as e:
    e.reason  # ReasonCode.UNKNOWN_UF
    str(e)    # 'ie: unknown_uf'
```

```java [Java]
import io.github.capibr.ie.Ie;
import io.github.capibr.ie.InvalidStateRuleException;

try {
    Ie.validate("343.173.196.450", "XX");
} catch (InvalidStateRuleException e) {
    e.reason();     // ReasonCode.UNKNOWN_UF
    e.getMessage(); // "ie: unknown_uf"
}
```

:::

## Motivos de uma IE inválida

A IE tem um motivo só para número errado: `bad_check_digit` cobre a quantidade de dígitos, os
dígitos iniciais fixos, os dígitos todos iguais e o dígito verificador, porque cada estado
combina essas regras de um jeito.

| Entrada                  | Estado | `reason`          | Por quê                                                               |
| ------------------------ | ------ | ----------------- | --------------------------------------------------------------------- |
| `'343.173.196.451'`      | SP     | `bad_check_digit` | O último dígito deveria ser 0.                                        |
| `'34317319645'`          | SP     | `bad_check_digit` | Tem 11 dígitos; a IE de SP tem 12.                                    |
| `'000000000000'`         | SP     | `bad_check_digit` | Todos os dígitos iguais.                                              |
| `'051162765'`            | AM     | `bad_check_digit` | A IE do Amazonas começa com `04`.                                     |
| `'49602225161'`          | MT     | `bad_check_digit` | O dígito verificador deveria ser 0.                                   |
| na `denyList`            | SP     | `denied`          | Bloqueado por quem chamou.                                            |
| qualquer                 | `'XX'` | `unknown_uf`      | Lançado na exceção `InvalidStateRuleException`.                       |
| `null`, número ou objeto | SP     | `invalid_format`  | Não é texto (JavaScript sem tipos, `None` no Python, `null` no Java). |

Os 474 casos de [`ie.json`](https://github.com/capibr/br/blob/main/spec/ie.json) (402 gerais e 72 sobre
como a UF é lida) cobrem os 27 estados, e as quatro linguagens (TypeScript, PHP, Python e Java) precisam dar exatamente essas
respostas.

## Os 27 estados

| UF  | Estado              | IBGE | Dígitos | Começa com | Exemplo válido      | Observação                                                                        |
| --- | ------------------- | :--: | ------- | ---------- | ------------------- | --------------------------------------------------------------------------------- |
| AC  | Acre                |  12  | 13      | `01`       | `01.004.823/001-12` | Dois dígitos verificadores, módulo 11                                             |
| AL  | Alagoas             |  27  | 9       | `24`       | `24000004-8`        | Soma vezes 10, módulo 11                                                          |
| AM  | Amazonas            |  13  | 9       | `04`       | `041162765`         | Módulo 11                                                                         |
| AP  | Amapá               |  16  | 9       | `03`       | `03.012.345-9`      | Módulo 11 com constantes por faixa (03000001 a 03017000 e 03017001 a 03019022)    |
| BA  | Bahia               |  29  | 8 ou 9  |            | `123456-63`         | Dois dígitos; o 1º dígito (8 dígitos) ou o 2º (9 dígitos) escolhe módulo 10 ou 11 |
| CE  | Ceará               |  23  | 9       |            | `06000001-5`        | Módulo 11                                                                         |
| DF  | Distrito Federal    |  53  | 13      | `07`       | `07.300001.001-09`  | Dois dígitos verificadores, módulo 11                                             |
| ES  | Espírito Santo      |  32  | 9       |            | `99999999-0`        | Módulo 11                                                                         |
| GO  | Goiás               |  52  | 9       |            | `10.987.654-7`      | Módulo 11; resto 1 vale 1 na faixa 10103105 a 10119997                            |
| MA  | Maranhão            |  21  | 9       | `12`       | `12000038-5`        | Módulo 11                                                                         |
| MG  | Minas Gerais        |  31  | 13      |            | `062.307.904/0081`  | Primeiro dígito módulo 10, segundo módulo 11                                      |
| MS  | Mato Grosso do Sul  |  50  | 9       | `28`       | `28.123.456-6`      | Módulo 11                                                                         |
| MT  | Mato Grosso         |  51  | 11      |            | `0013000001-9`      | Módulo 11                                                                         |
| PA  | Pará                |  15  | 9       | `15`       | `15-999999-5`       | Módulo 11                                                                         |
| PB  | Paraíba             |  25  | 9       |            | `06000001-5`        | Módulo 11                                                                         |
| PE  | Pernambuco          |  26  | 9 ou 14 |            | `0321418-40`        | 9 dígitos (eFisco) com dois verificadores; 14 dígitos (formato antigo) com um     |
| PI  | Piauí               |  22  | 9       |            | `01234567-9`        | Módulo 11                                                                         |
| PR  | Paraná              |  41  | 10      |            | `123.45678-50`      | Dois dígitos verificadores, módulo 11                                             |
| RJ  | Rio de Janeiro      |  33  | 8       |            | `99.999.99-3`       | Módulo 11                                                                         |
| RN  | Rio Grande do Norte |  24  | 9 ou 10 | `20`       | `20.040.040-1`      | Módulo 11                                                                         |
| RO  | Rondônia            |  11  | 9 ou 14 |            | `101.62521-3`       | 14 dígitos (atual) ou 9 (formato antigo, só os dígitos 4 a 8 entram no cálculo)   |
| RR  | Roraima             |  14  | 9       |            | `24006628-1`        | Soma módulo 9                                                                     |
| RS  | Rio Grande do Sul   |  43  | 10      |            | `224/3658792`       | Módulo 11, pesos 2, 9, 8, 7, 6, 5, 4, 3, 2                                        |
| SC  | Santa Catarina      |  42  | 9       |            | `251.040.852`       | Módulo 11                                                                         |
| SE  | Sergipe             |  28  | 9       |            | `27123456-3`        | Módulo 11                                                                         |
| SP  | São Paulo           |  35  | 12      |            | `110.042.490.114`   | Dois verificadores; o produtor rural (`P` na frente) tem só o primeiro            |
| TO  | Tocantins           |  17  | 9 ou 11 |            | `29.01.022783-6`    | Com 11 dígitos, o 3º e o 4º são o tipo (`01`, `02`, `03` ou `99`)                 |

"Dígitos" conta só os números, sem a máscara e sem o `P` do produtor rural de SP.

::: tip BA, RS e PE de 14 dígitos seguem o SINTEGRA
Nesses três casos as implementações que circulam por aí (a identum incluída)
divergiam do roteiro oficial. O pacote segue o roteiro de crítica da IE de cada estado publicado
no SINTEGRA e aceita os exemplos que o próprio roteiro traz:

- **Bahia:** o módulo 10 soma os produtos (não os algarismos de cada produto), e na IE de 8
  dígitos quem escolhe entre módulo 10 e 11 é o 1º dígito (na de 9, o 2º). `123456-63`,
  `612345-57` e `1000003-06` passam.
- **Rio Grande do Sul:** os pesos são 2, 9, 8, 7, 6, 5, 4, 3, 2. `224/3658792` passa.
- **Pernambuco, 14 dígitos (CACEPE):** pesos 5, 4, 3, 2, 1, 9, 8, ..., 2 e 11 menos o resto,
  sem a dezena. `18.1.001.0000004-9` passa.

Os outros 24 estados dão exatamente a resposta da identum.
:::

## Formatar e tirar a máscara

A IE ainda não tem máscara no pacote, porque cada estado usa a sua: `format()` devolve só os
dígitos, igual a `strip()`, mas confere o estado (e lança `InvalidStateRuleException` se ele não
for uma UF). `strip()` tira tudo o que não é dígito, inclusive o `P` do produtor rural, e não
pede o estado.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/ie';

strip('062.307.904/0081'); // '0623079040081'
strip('P-01100424.3/002'); // '011004243002'
format('062.307.904/0081', 'MG'); // '0623079040081'
```

```php [PHP]
use Capibr\Ie\Ie;

Ie::stripValue('062.307.904/0081');        // '0623079040081'
Ie::stripValue('P-01100424.3/002');        // '011004243002'
Ie::formatValue('062.307.904/0081', 'MG'); // '0623079040081'
```

```python [Python]
from capibr import ie

ie.strip("062.307.904/0081")         # '0623079040081'
ie.strip("P-01100424.3/002")         # '011004243002'
ie.format("062.307.904/0081", "MG")  # '0623079040081'
```

```java [Java]
import io.github.capibr.ie.Ie;

Ie.strip("062.307.904/0081");        // "0623079040081"
Ie.strip("P-01100424.3/002");        // "011004243002"
Ie.format("062.307.904/0081", "MG"); // "0623079040081"
```

:::

## Gerar IEs para teste

`generate()` cria uma IE do estado que sempre passa na validação, só com dígitos e sem máscara,
respeitando a quantidade de dígitos e os dígitos iniciais da UF. Em SP sai a IE comercial (sem o
`P`).

::: code-group

```ts [TypeScript]
import { generate, StateEnum } from '@capibr/ie';

generate('BA'); // por exemplo '15950794'
generate('MT'); // por exemplo '17187834290'
generate(StateEnum.SP); // por exemplo '857145983000'
generate('XX'); // lança InvalidStateRuleException
```

```php [PHP]
use Capibr\Ie\Ie;
use Capibr\Ie\StateEnum;

Ie::generate('BA');          // por exemplo '15950794'
Ie::generate('MT');          // por exemplo '17187834290'
Ie::generate(StateEnum::SP); // por exemplo '857145983000'
Ie::generate('XX');          // lança InvalidStateRuleException
```

```python [Python]
from capibr import ie
from capibr.ie import StateEnum

ie.generate("BA")          # por exemplo '15950794'
ie.generate("MT")          # por exemplo '17187834290'
ie.generate(StateEnum.SP)  # por exemplo '857145983000'
ie.generate("XX")          # lança InvalidStateRuleError
```

```java [Java]
import io.github.capibr.ie.Ie;
import io.github.capibr.ie.StateEnum;

Ie.generate("BA");         // por exemplo "15950794"
Ie.generate("MT");         // por exemplo "17187834290"
Ie.generate(StateEnum.SP); // por exemplo "857145983000"
Ie.generate("XX");         // lança InvalidStateRuleException
```

:::

::: warning Só para testes
Os números gerados são aleatórios e válidos, então podem coincidir com a inscrição de uma
empresa real. Use-os em testes e dados de exemplo, nunca para se passar por alguém.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. A comparação ignora a máscara:
`'343.173.196.450'` e `'343173196450'` são o mesmo valor. A lista de permissão vence tudo, até o
dígito verificador, e devolve `meta: null` (o valor foi aceito à força, não provado).

::: code-group

```ts [TypeScript]
import { Ie, StateEnum } from '@capibr/ie';

new Ie('343.173.196.450', StateEnum.SP).denyList(['343173196450']).validate().reason; // 'denied'

new Ie('000.000.000', 'CE').allowList(['000000000']).isValid(); // true
```

```php [PHP]
use Capibr\Ie\Ie;
use Capibr\Ie\StateEnum;

(new Ie('343.173.196.450', StateEnum::SP))->denyList(['343173196450'])->validate()->reason;
// ReasonCode::Denied

(new Ie('000.000.000', 'CE'))->allowList(['000000000'])->isValid(); // true
```

```python [Python]
from capibr.ie import Ie, StateEnum

Ie("343.173.196.450", StateEnum.SP).deny_list(["343173196450"]).validate().reason
# ReasonCode.DENIED

Ie("000.000.000", "CE").allow_list(["000000000"]).is_valid()  # True
```

```java [Java]
import io.github.capibr.ie.Ie;
import io.github.capibr.ie.StateEnum;

new Ie("343.173.196.450", StateEnum.SP).denyList("343173196450").validate().reason();
// ReasonCode.DENIED

new Ie("000.000.000", "CE").allowList("000000000").isValid(); // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando a IE é válida e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { Ie, ValidationException } from '@capibr/ie';

try {
    new Ie('343.173.196.451', 'SP').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'bad_check_digit'
        e.message; // 'ie: bad_check_digit'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\Ie\Ie;

try {
    (new Ie('343.173.196.451', 'SP'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::BadCheckDigit
    $e->getMessage(); // 'ie: bad_check_digit'
}
```

```python [Python]
from capibr.ie import Ie, ValidationError

try:
    Ie("343.173.196.451", "SP").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.BAD_CHECK_DIGIT
    str(e)    # 'ie: bad_check_digit'
```

```java [Java]
import io.github.capibr.core.ValidationException;
import io.github.capibr.ie.Ie;

try {
    new Ie("343.173.196.451", "SP").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.BAD_CHECK_DIGIT
    e.getMessage(); // "ie: bad_check_digit"
}
```

:::

No TypeScript, `@capibr/ie` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, e exporta os tipos `StateUf` (`'SP'`), `StateCode` (`35`) e
`StateInput` (qualquer forma aceita). No PHP, `ReasonCode` e `ValidationException` ficam no
namespace `Capibr\Core`, e `StateEnum` e `InvalidStateRuleException` em `Capibr\Ie`. No Python,
`capibr.ie` reexporta `ReasonCode`, `ValidationError` (também como `ValidationException`),
`ValidationResult` e `DocumentMeta`, e exporta `StateEnum` e `InvalidStateRuleError` (também como
`InvalidStateRuleException`). No Java, `ReasonCode` e `ValidationException` ficam no pacote
`io.github.capibr.core`, que o módulo `io.github.capibr.ie` já traz, e `StateEnum` e
`InvalidStateRuleException` em `io.github.capibr.ie`.
