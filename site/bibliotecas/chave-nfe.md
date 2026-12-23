---
description: '@capibr/chave-nfe, capibr/chave-nfe, capibr-chave-nfe e io.github.capibr:capibr-chave-nfe: validação, formatação, leitura e geração da chave de acesso de 44 posições de NF-e, NFC-e, CT-e, MDF-e e outros documentos fiscais, com o CNPJ alfanumérico, em TypeScript, PHP, Python e Java.'
---

# chave-nfe <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="chave-nfe" />

Validação, formatação, leitura e geração da **chave de acesso** de 44 posições dos documentos
fiscais eletrônicos: NF-e, NFC-e, CT-e, CT-e OS, MDF-e, BP-e, GTV-e, NF3e, NFCom, NFAg, NFGas e
DC-e. Funciona offline: confere o tamanho, os caracteres (com o **CNPJ alfanumérico** do
emitente), a UF, o mês, o modelo, o dígito verificador (módulo 11) e o CNPJ ou o CPF do emitente,
e devolve cada campo da chave já separado.

| Linguagem               | Pacote                                                                                                         | Requisito   | Código-fonte                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/chave-nfe`](https://www.npmjs.com/package/@capibr/chave-nfe)                                         | Node.js 22  | [packages/js/chave-nfe](https://github.com/capibr/br/tree/main/packages/js/chave-nfe)         |
| PHP                     | [`capibr/chave-nfe`](https://packagist.org/packages/capibr/chave-nfe)                                          | PHP 8.3     | [packages/php/chave-nfe](https://github.com/capibr/br/tree/main/packages/php/chave-nfe)       |
| Python                  | [`capibr-chave-nfe`](https://pypi.org/project/capibr-chave-nfe/)                                               | Python 3.10 | [packages/python/chave-nfe](https://github.com/capibr/br/tree/main/packages/python/chave-nfe) |
| Java                    | [`io.github.capibr:capibr-chave-nfe`](https://central.sonatype.com/artifact/io.github.capibr/capibr-chave-nfe) | Java 17     | [packages/java/chave-nfe](https://github.com/capibr/br/tree/main/packages/java/chave-nfe)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o gerador
online](/ferramentas/#chave-nfe), que rodam este mesmo código.

::: info Validar não é consultar a SEFAZ
A validação prova que a chave está bem formada, não que a nota foi autorizada, cancelada ou
denegada. Isso é uma consulta ao portal da SEFAZ autorizadora ou ao web service de consulta
protocolo.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/chave-nfe
```

```sh [composer]
composer require capibr/chave-nfe
```

```sh [pip]
pip install capibr-chave-nfe
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-chave-nfe</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-chave-nfe:0.1.0")
```

:::

## API em um relance

| O que                  | TypeScript                                 | PHP                                                     | Python                                                 | Java                                                                                     | Devolve                                                                                          |
| ---------------------- | ------------------------------------------ | ------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`                              | `ChaveNfe::validateValue($v)`                           | `chave_nfe.validate(v)`                                | `ChaveNfe.validate(v)`                                                                   | `ValidationResult`, com `meta.uf`, `meta.type` (o modelo) e `meta.isAlphanumeric`                |
| Validar com sim ou não | `isValid(v)`                               | `ChaveNfe::isValidValue($v)`                            | `chave_nfe.is_valid(v)`                                | `ChaveNfe.isValid(v)`                                                                    | `boolean`                                                                                        |
| Ler os campos          | `parse(v)`                                 | `ChaveNfe::parseValue($v)`                              | `chave_nfe.parse(v)`                                   | `ChaveNfe.parse(v)`                                                                      | UF, ano e mês, emitente, modelo, série, número e o resto; `null` quando a chave não é válida     |
| Formatar               | `format(v)`                                | `ChaveNfe::formatValue($v)`                             | `chave_nfe.format(v)`                                  | `ChaveNfe.format(v)`                                                                     | os 44 caracteres em blocos de 4; o resto volta só sem os separadores                             |
| Normalizar             | `strip(v)`                                 | `ChaveNfe::stripValue($v)`                              | `chave_nfe.strip(v)`                                   | `ChaveNfe.strip(v)`                                                                      | sem espaços, `.`, `/` e `-`, e com as letras em maiúsculas                                       |
| Gerar uma chave        | `generate(model, formatted, alphanumeric)` | `ChaveNfe::generate($model, $formatted, $alphanumeric)` | `chave_nfe.generate(model, formatted=, alphanumeric=)` | `ChaveNfe.generate(model, formatted)`, `ChaveNfe.generateAlphanumeric(model, formatted)` | uma chave válida do modelo, NF-e (`55`) por padrão                                               |
| Listas e exceção       | `new ChaveNfe(v)`                          | `new ChaveNfe($v)`                                      | `ChaveNfe(v)`                                          | `new ChaveNfe(v)`                                                                        | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar

`validate()` aceita a chave com ou sem os separadores (espaços, `.`, `/` e `-`) e em qualquer
caixa, e devolve a UF do emitente, o modelo e se o CNPJ tem letras; `isValid()` só o sim ou não.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/chave-nfe';

isValid('52060433009911002506550120000007800267301615'); // true
isValid('5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615'); // true
isValid('35260712ABC34501DE35550010000000011123456784'); // true (CNPJ alfanumérico)
isValid('52060433009911002506550120000007800267301616'); // false

validate('52060433009911002506550120000007800267301615');
// {
//   valid: true,
//   reason: null,
//   normalized: '52060433009911002506550120000007800267301615',
//   meta: { uf: 'GO', type: 'nfe', brand: null, keyType: null,
//           isMatriz: null, isAlphanumeric: false, pattern: null }
// }

validate('52060433009911002506550120000007800267301616').reason; // 'bad_check_digit'
```

```php [PHP]
use Capibr\ChaveNfe\ChaveNfe;

ChaveNfe::isValidValue('52060433009911002506550120000007800267301615'); // true
ChaveNfe::isValidValue('35260712ABC34501DE35550010000000011123456784'); // true

$ok = ChaveNfe::validateValue('52060433009911002506550120000007800267301615');
$ok->meta?->uf;             // 'GO'
$ok->meta?->type;           // 'nfe'
$ok->meta?->isAlphanumeric; // false

$bad = ChaveNfe::validateValue('52060433009911002506550120000007800267301616');
$bad->valid;          // false
$bad->reason?->value; // 'bad_check_digit'
```

```python [Python]
from capibr import chave_nfe

chave_nfe.is_valid("52060433009911002506550120000007800267301615")            # True
chave_nfe.is_valid("5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615")  # True
chave_nfe.is_valid("35260712ABC34501DE35550010000000011123456784")  # True (CNPJ alfanumérico)
chave_nfe.is_valid("52060433009911002506550120000007800267301616")            # False

ok = chave_nfe.validate("52060433009911002506550120000007800267301615")
ok.valid                 # True
ok.normalized            # '52060433009911002506550120000007800267301615'
ok.meta.uf               # 'GO'
ok.meta.type             # 'nfe'
ok.meta.is_alphanumeric  # False

chave_nfe.validate("52060433009911002506550120000007800267301616").reason  # ReasonCode.BAD_CHECK_DIGIT
```

```java [Java]
import io.github.capibr.chavenfe.ChaveNfe;

ChaveNfe.isValid("52060433009911002506550120000007800267301615");           // true
ChaveNfe.isValid("5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615"); // true
ChaveNfe.isValid("35260712ABC34501DE35550010000000011123456784"); // true (CNPJ alfanumérico)
ChaveNfe.isValid("52060433009911002506550120000007800267301616");           // false

var ok = ChaveNfe.validate("52060433009911002506550120000007800267301615");
ok.valid();                 // true
ok.normalized();            // "52060433009911002506550120000007800267301615"
ok.meta().uf();             // "GO"
ok.meta().type();           // "nfe"
ok.meta().isAlphanumeric(); // false

ChaveNfe.validate("52060433009911002506550120000007800267301616").reason(); // ReasonCode.BAD_CHECK_DIGIT
```

:::

### Motivos de uma chave inválida

Na ordem em que são conferidos (as listas vêm antes do cálculo):

| Entrada                                          | `reason`          | Por quê                                                               |
| ------------------------------------------------ | ----------------- | --------------------------------------------------------------------- |
| `'5206043300991100250655012000000780026730161'`  | `wrong_length`    | Sobram 43 caracteres; a chave tem 44.                                 |
| `'é2060433009911002506550120000007800267301615'` | `wrong_length`    | O tamanho conta bytes UTF-8, como o `strlen()` do PHP: `é` conta 2.   |
| `'520604330099110025A6550120000007800267301615'` | `invalid_format`  | Uma letra fora das posições 7 a 18, as do CNPJ.                       |
| `'00260184773274000103550010000000011000000011'` | `unknown_uf`      | `00` não é o código IBGE de uma UF.                                   |
| `'35261384773274000103550010000000011000000017'` | `invalid_format`  | Mês `13`.                                                             |
| `'35260184773274000103590010000000011000000011'` | `invalid_format`  | Modelo `59`, que não está na tabela.                                  |
| `'52060433009911002506550120000007800267301616'` | `bad_check_digit` | O dígito verificador da chave não confere.                            |
| `'35260184773274000104550010000000011000000019'` | `bad_check_digit` | O dígito da chave confere, mas o CNPJ do emitente não é válido.       |
| na `denyList`                                    | `denied`          | Bloqueado por quem chamou.                                            |
| `null`, número ou objeto                         | `invalid_format`  | Não é texto (JavaScript sem tipos, `None` no Python, `null` no Java). |

Esses casos (menos os dois últimos) estão em
[`chave-nfe.json`](https://github.com/capibr/br/blob/main/spec/chave-nfe.json) e as duas
linguagens precisam dar exatamente essas respostas.

## A chave de acesso

| Posições | Campo                        | Tamanho |
| -------- | ---------------------------- | ------- |
| 1 a 2    | `cUF`, código IBGE da UF     | 2       |
| 3 a 6    | `AAMM`, ano e mês de emissão | 4       |
| 7 a 20   | CNPJ ou CPF do emitente      | 14      |
| 21 a 22  | `mod`, modelo                | 2       |
| 23 a 25  | `serie`                      | 3       |
| 26 a 34  | número do documento          | 9       |
| 35       | `tpEmis`, forma de emissão   | 1       |
| 36 a 43  | código numérico              | 8       |
| 44       | `cDV`, dígito verificador    | 1       |

Na NFCom, NF3e, NFAg e NFGas, a posição 36 é o `nSiteAutoriz` e o código numérico tem 7 dígitos.
Na DC-e, a posição 36 é o `tpEmit`, a 37 é o `nSiteAutoriz` e o código numérico tem 6 dígitos.

O emitente pessoa física entra com o CPF precedido de zeros até 14 posições. Quando as 14 posições
são um CNPJ válido, a chave é lida como CNPJ, mesmo que comece com `000`. A forma de emissão
(`tpEmis`) não é conferida: os valores mudam de um documento para outro.

### Os modelos (`meta.type`)

| `mod` | Documento | `meta.type` |
| ----- | --------- | ----------- |
| `55`  | NF-e      | `nfe`       |
| `57`  | CT-e      | `cte`       |
| `58`  | MDF-e     | `mdfe`      |
| `62`  | NFCom     | `nfcom`     |
| `63`  | BP-e      | `bpe`       |
| `64`  | GTV-e     | `gtve`      |
| `65`  | NFC-e     | `nfce`      |
| `66`  | NF3e      | `nf3e`      |
| `67`  | CT-e OS   | `cteos`     |
| `75`  | NFAg      | `nfag`      |
| `76`  | NFGas     | `nfgas`     |
| `99`  | DC-e      | `dce`       |

### O CNPJ alfanumérico na chave

O CNPJ alfanumérico põe letras de `A` a `Z` nas 12 primeiras posições do CNPJ (posições 7 a 18 da
chave); as demais posições continuam só com dígitos. O dígito verificador da chave usa o mesmo
módulo 11 de sempre, com cada caractere valendo o seu código ASCII menos 48 (`0` a `9` valem 0 a
9 e `A` a `Z` valem 17 a 42), pesos de 2 a 9 da direita para a esquerda, e `0` quando o resto é 0
ou 1. Letras minúsculas são aceitas e convertidas para maiúsculas. O CNPJ do emitente é conferido
pelo [`cnpj`](/bibliotecas/cnpj) e o CPF pelo [`cpf`](/bibliotecas/cpf).

## Ler os campos com `parse()`

`parse()` devolve cada campo da chave, ou `null` quando ela não é válida.

::: code-group

```ts [TypeScript]
import { parse } from '@capibr/chave-nfe';

parse('5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615');
// {
//   uf: 'GO', ufCode: '52', year: 2006, month: 4,
//   issuer: '33009911002506', issuerType: 'cnpj',
//   model: '55', modelName: 'NF-e', modelType: 'nfe',
//   series: '012', number: '000000780', emissionType: '0',
//   site: null, issuerKind: null, numericCode: '26730161', checkDigit: '5'
// }

parse('51251200052998224725558900000000011000000010')?.issuer; // '52998224725'
parse('51251200052998224725558900000000011000000010')?.issuerType; // 'cpf'
parse('13261284773274000103990010000123451234567895')?.numericCode; // '456789' (DC-e)
parse('123'); // null
```

```php [PHP]
use Capibr\ChaveNfe\ChaveNfe;

$info = ChaveNfe::parseValue('5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615');
$info->uf;        // 'GO'
$info->year;      // 2006
$info->month;     // 4
$info->issuer;    // '33009911002506'
$info->modelName; // 'NF-e'
$info->number;    // '000000780'
$info->toArray(); // os mesmos campos do TypeScript, num array

ChaveNfe::parseValue('123'); // null
```

```python [Python]
from capibr import chave_nfe

info = chave_nfe.parse("5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615")
info.uf            # 'GO'
info.year          # 2006
info.month         # 4
info.issuer        # '33009911002506'
info.issuer_type   # 'cnpj'
info.model_name    # 'NF-e'
info.series        # '012'
info.number        # '000000780'
info.numeric_code  # '26730161'

chave_nfe.parse("51251200052998224725558900000000011000000010").issuer        # '52998224725'
chave_nfe.parse("51251200052998224725558900000000011000000010").issuer_type   # 'cpf'
chave_nfe.parse("13261284773274000103990010000123451234567895").numeric_code  # '456789' (DC-e)
chave_nfe.parse("123")                                                        # None
```

```java [Java]
import io.github.capibr.chavenfe.ChaveNfe;
import io.github.capibr.chavenfe.ChaveNfeInfo;

ChaveNfeInfo info = ChaveNfe.parse("5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615").orElseThrow();
info.uf();          // "GO"
info.year();        // 2006
info.month();       // 4
info.issuer();      // "33009911002506"
info.issuerType();  // IssuerType.CNPJ
info.modelName();   // "NF-e"
info.series();      // "012"
info.number();      // "000000780"
info.numericCode(); // "26730161"

ChaveNfe.parse("51251200052998224725558900000000011000000010").orElseThrow().issuer();
// "52998224725"
ChaveNfe.parse("51251200052998224725558900000000011000000010").orElseThrow().issuerType();
// IssuerType.CPF
ChaveNfe.parse("13261284773274000103990010000123451234567895").orElseThrow().numericCode();
// "456789" (DC-e)
ChaveNfe.parse("123"); // Optional.empty
```

:::

`year` é 2000 mais os dois dígitos do ano; `issuer` é o CNPJ de 14 caracteres ou o CPF de 11
dígitos; `site` é o `nSiteAutoriz` e `issuerKind` o `tpEmit` da DC-e, `null` nos modelos que não
têm esses campos.

## Formatar e normalizar

`format()` separa os 44 caracteres em blocos de 4, como no DANFE; `strip()` tira os separadores e
passa as letras para maiúsculas.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/chave-nfe';

format('52060433009911002506550120000007800267301615');
// '5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615'
format('35260712abc34501de35550010000000011123456784');
// '3526 0712 ABC3 4501 DE35 5500 1000 0000 0111 2345 6784'
strip('5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615');
// '52060433009911002506550120000007800267301615'
```

```php [PHP]
use Capibr\ChaveNfe\ChaveNfe;

ChaveNfe::formatValue('52060433009911002506550120000007800267301615');
// '5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615'
ChaveNfe::stripValue('5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615');
// '52060433009911002506550120000007800267301615'
```

```python [Python]
from capibr import chave_nfe

chave_nfe.format("52060433009911002506550120000007800267301615")
# '5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615'
chave_nfe.format("35260712abc34501de35550010000000011123456784")
# '3526 0712 ABC3 4501 DE35 5500 1000 0000 0111 2345 6784'
chave_nfe.strip("5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615")
# '52060433009911002506550120000007800267301615'
```

```java [Java]
import io.github.capibr.chavenfe.ChaveNfe;

ChaveNfe.format("52060433009911002506550120000007800267301615");
// "5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615"
ChaveNfe.format("35260712abc34501de35550010000000011123456784");
// "3526 0712 ABC3 4501 DE35 5500 1000 0000 0111 2345 6784"
ChaveNfe.strip("5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615");
// "52060433009911002506550120000007800267301615"
```

:::

## Gerar chaves para teste

`generate()` cria uma chave válida do modelo pedido (NF-e por padrão). `formatted` separa em blocos
de 4 e `alphanumeric` põe letras no CNPJ do emitente. Um modelo fora da tabela lança `RangeError` no
TypeScript, `InvalidArgumentException` no PHP, `ValueError` no Python e `IllegalArgumentException`
no Java. No Java a chave alfanumérica sai de `generateAlphanumeric(model, formatted)`.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/chave-nfe';

generate(); // uma chave de NF-e, sem máscara
generate('57', true); // uma chave de CT-e, em blocos de 4
generate('55', false, true); // uma NF-e com CNPJ alfanumérico
generate('10'); // RangeError: Unknown model: 10
```

```php [PHP]
use Capibr\ChaveNfe\ChaveNfe;

ChaveNfe::generate();                 // uma chave de NF-e, sem máscara
ChaveNfe::generate('57', true);       // uma chave de CT-e, em blocos de 4
ChaveNfe::generate('55', false, true); // uma NF-e com CNPJ alfanumérico
```

```python [Python]
from capibr import chave_nfe

chave_nfe.generate()                         # uma chave de NF-e, sem máscara
chave_nfe.generate("57", formatted=True)     # uma chave de CT-e, em blocos de 4
chave_nfe.generate("55", alphanumeric=True)  # uma NF-e com CNPJ alfanumérico
chave_nfe.generate("10")                     # ValueError: Unknown model: 10
```

```java [Java]
import io.github.capibr.chavenfe.ChaveNfe;

ChaveNfe.generate();                        // uma chave de NF-e, sem máscara
ChaveNfe.generate("57", true);              // uma chave de CT-e, em blocos de 4
ChaveNfe.generateAlphanumeric("55", false); // uma NF-e com CNPJ alfanumérico
ChaveNfe.generate("10");                    // IllegalArgumentException: Unknown model: 10
```

:::

::: warning Só para testes
As chaves geradas passam na validação, mas são aleatórias (sem fonte criptográfica) e não
correspondem a documento nenhum. Use-as em testes e dados de exemplo.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. As listas comparam a chave sem os
separadores e em maiúsculas. A lista de permissão vence tudo, inclusive o dígito verificador, e
um valor aceito por ela não traz `meta`. `parse()` lê a chave em si e não consulta as listas.

::: code-group

```ts [TypeScript]
import { ChaveNfe } from '@capibr/chave-nfe';

const chave = '52060433009911002506550120000007800267301615';
new ChaveNfe(chave).denyList([chave]).validate().reason; // 'denied'
new ChaveNfe('123').allowList(['123']).isValid(); // true
```

```php [PHP]
use Capibr\ChaveNfe\ChaveNfe;

$chave = '52060433009911002506550120000007800267301615';
(new ChaveNfe($chave))->denyList([$chave])->validate()->reason; // ReasonCode::Denied
(new ChaveNfe('123'))->allowList(['123'])->isValid(); // true
```

```python [Python]
from capibr.chave_nfe import ChaveNfe

chave = "52060433009911002506550120000007800267301615"
ChaveNfe(chave).deny_list([chave]).validate().reason  # ReasonCode.DENIED
ChaveNfe("123").allow_list(["123"]).is_valid()        # True
```

```java [Java]
import io.github.capibr.chavenfe.ChaveNfe;

String chave = "52060433009911002506550120000007800267301615";
new ChaveNfe(chave).denyList(chave).validate().reason(); // ReasonCode.DENIED
new ChaveNfe("123").allowList("123").isValid();          // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando a chave é válida e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { ChaveNfe, ValidationException } from '@capibr/chave-nfe';

try {
    new ChaveNfe('123').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'wrong_length'
        e.message; // 'chave-nfe: wrong_length'
    }
}
```

```php [PHP]
use Capibr\ChaveNfe\ChaveNfe;
use Capibr\Core\Exceptions\ValidationException;

try {
    (new ChaveNfe('123'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::WrongLength
    $e->getMessage(); // 'chave-nfe: wrong_length'
}
```

```python [Python]
from capibr.chave_nfe import ChaveNfe, ValidationError

try:
    ChaveNfe("123").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.WRONG_LENGTH
    str(e)    # 'chave-nfe: wrong_length'
```

```java [Java]
import io.github.capibr.chavenfe.ChaveNfe;
import io.github.capibr.core.ValidationException;

try {
    new ChaveNfe("123").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.WRONG_LENGTH
    e.getMessage(); // "chave-nfe: wrong_length"
}
```

:::

No TypeScript, `@capibr/chave-nfe` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`. No Python, `capibr.chave_nfe` reexporta `ReasonCode`, `ValidationError` (também como
`ValidationException`), `ValidationResult` e `DocumentMeta`. No Java eles ficam no pacote
`io.github.capibr.core`, que o módulo `io.github.capibr.chavenfe` já traz.

## Fontes

- Portal de Manuais Online da SEFAZ do Paraná,
  [MOC da NF-e e da NFC-e](https://moc.sped.fazenda.pr.gov.br/NFe_NFCe/VisaoGeral.html), seção
  2.2.6: composição da chave, CPF precedido de zeros, cálculo do dígito verificador e o exemplo
  `5206 0433 0099 1100 2506 5501 2000 0007 8002 6730 1615`.
- Os MOCs dos outros documentos no mesmo portal, com o modelo e a composição da chave de cada um:
  [CT-e, CT-e OS e GTV-e](https://moc.sped.fazenda.pr.gov.br/CTe/index.html),
  [MDF-e](https://moc.sped.fazenda.pr.gov.br/MDFe/VisaoGeral.html),
  [BP-e](https://moc.sped.fazenda.pr.gov.br/BPe/VisaoGeral.html),
  [NF3e](https://moc.sped.fazenda.pr.gov.br/NF3e/VisaoGeral.html),
  [NFCom](https://moc.sped.fazenda.pr.gov.br/NFCom/VisaoGeral.html),
  [NFAg](https://moc.sped.fazenda.pr.gov.br/NFAG/VisaoGeral.html),
  [NFGas](https://moc.sped.fazenda.pr.gov.br/NFGAS/VisaoGeral.html) e
  [DC-e](https://moc.sped.fazenda.pr.gov.br/DCe/index.html).
- [Nota Técnica Conjunta 2025.001, CNPJ Alfanumérico, versão 1.00](https://www.nfe.fazenda.gov.br/portal/exibirArquivo.aspx?conteudo=5ZkvIZt10mQ%3D)
  (Portal da NF-e): letras nas 12 primeiras posições do CNPJ na chave e o dígito verificador com o
  código ASCII menos 48.
- [Nota Técnica 2025.001 do MDF-e, versão 1.03](https://www.cte.fazenda.gov.br/portal/exibirArquivo.aspx?conteudo=Dnq7ypJaNN4%3D):
  o mesmo padrão da chave com CNPJ alfanumérico.
- IBGE, [Códigos dos municípios](https://www.ibge.gov.br/explica/codigos-dos-municipios.php): os
  códigos das 27 UFs.
