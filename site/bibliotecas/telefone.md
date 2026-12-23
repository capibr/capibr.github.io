---
description: '@capibr/telefone, capibr/telefone, capibr-telefone e io.github.capibr:capibr-telefone: validação, formatação e geração de telefones do Brasil (fixo, celular, satélite, 0800 e afins e códigos de emergência) em TypeScript, PHP, Python e Java, pelas regras de numeração da Anatel.'
---

# telefone <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="telefone" />

Validação, formatação e geração de números de telefone do Brasil, pelas regras de numeração da
Anatel: fixo, celular, satélite, os números não geográficos (0300, 0303, 0500, 0800 e 0900) e os
códigos de serviços de utilidade pública e de emergência (190, 192, 193 e outros). Funciona
offline: o DDD é conferido na tabela de códigos em vigor do [`ddd`](/bibliotecas/ddd), e o tipo
do número vem em `meta.type`.

| Linguagem               | Pacote                                                                                                       | Requisito   | Código-fonte                                                                                |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ | ----------- | ------------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/telefone`](https://www.npmjs.com/package/@capibr/telefone)                                         | Node.js 22  | [packages/js/telefone](https://github.com/capibr/br/tree/main/packages/js/telefone)         |
| PHP                     | [`capibr/telefone`](https://packagist.org/packages/capibr/telefone)                                          | PHP 8.3     | [packages/php/telefone](https://github.com/capibr/br/tree/main/packages/php/telefone)       |
| Python                  | [`capibr-telefone`](https://pypi.org/project/capibr-telefone/)                                               | Python 3.10 | [packages/python/telefone](https://github.com/capibr/br/tree/main/packages/python/telefone) |
| Java                    | [`io.github.capibr:capibr-telefone`](https://central.sonatype.com/artifact/io.github.capibr/capibr-telefone) | Java 17     | [packages/java/telefone](https://github.com/capibr/br/tree/main/packages/java/telefone)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o gerador
online](/ferramentas/#telefone), que rodam este mesmo código.

::: info Só a forma
A validação confere se o número segue o plano de numeração, não se ele existe, está ativo ou de
qual operadora é (com a portabilidade, o número não diz mais a operadora). Para isso, só uma
ligação ou um SMS de confirmação.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/telefone
```

```sh [composer]
composer require capibr/telefone
```

```sh [pip]
pip install capibr-telefone
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-telefone</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-telefone:0.1.0")
```

:::

## API em um relance

| O que                  | TypeScript                       | PHP                                           | Python                                     | Java                                              | Devolve                                                                                          |
| ---------------------- | -------------------------------- | --------------------------------------------- | ------------------------------------------ | ------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`                    | `Telefone::validateValue($v)`                 | `telefone.validate(v)`                     | `Telefone.validate(v)`                            | `ValidationResult`, com `meta.type` e `meta.uf`                                                  |
| Validar com sim ou não | `isValid(v)`                     | `Telefone::isValidValue($v)`                  | `telefone.is_valid(v)`                     | `Telefone.isValid(v)`                             | `boolean`                                                                                        |
| Tipo, DDD e estado     | `info(v)`                        | `Telefone::infoValue($v)`                     | `telefone.info(v)`                         | `Telefone.info(v)`                                | `{ type, ddd, uf }` de um número válido, ou `null`                                               |
| Formatar               | `format(v)`                      | `Telefone::formatValue($v)`                   | `telefone.format(v)`                       | `Telefone.format(v)`                              | a forma nacional, como `(11) 98765-4321` e `0800 123 4567`                                       |
| Formato internacional  | `formatE164(v)`                  | `Telefone::formatE164Value($v)`               | `telefone.format_e164(v)`                  | `Telefone.formatE164(v)`                          | `+55` e o número, para os que têm DDD                                                            |
| Normalizar             | `strip(v)`                       | `Telefone::stripValue($v)`                    | `telefone.strip(v)`                        | `Telefone.strip(v)`                               | a forma nacional sem separadores, sem `+55` e sem o prefixo `0`                                  |
| Gerar um número        | `generate(type, ddd, formatted)` | `Telefone::generate($type, $ddd, $formatted)` | `telefone.generate(type, ddd, formatted=)` | `Telefone.generate(TelefoneType, ddd, formatted)` | um número válido do tipo pedido, celular por padrão                                              |
| Listas e exceção       | `new Telefone(v)`                | `new Telefone($v)`                            | `Telefone(v)`                              | `new Telefone(v)`                                 | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar

`validate()` devolve o resultado completo, com o tipo do número em `meta.type` e o estado do DDD
em `meta.uf`; `isValid()` só o sim ou não. A entrada pode ter espaços, pontos, hífens e
parênteses, o código do país (`+55`, ou `55` na frente de 10 ou 11 dígitos), o prefixo nacional
`0` e o código de seleção de prestadora (`0` mais dois dígitos de 1 a 9 na frente de 10 ou 11
dígitos). Qualquer outro caractere torna o número `invalid_format`.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/telefone';

isValid('(11) 98765-4321'); // true
isValid('+55 11 98765-4321'); // true
isValid('0 21 11 98765-4321'); // true (com o código da prestadora)
isValid('0800 123 4567'); // true
isValid('190'); // true
isValid('(11) 18765-4321'); // false

validate('(11) 98765-4321');
// {
//   valid: true,
//   reason: null,
//   normalized: '11987654321',
//   meta: { uf: 'SP', type: 'mobile', brand: null, keyType: null,
//           isMatriz: null, isAlphanumeric: null, pattern: null }
// }

validate('(20) 98765-4321');
// { valid: false, reason: 'unknown_uf', normalized: '20987654321', meta: null }
```

```php [PHP]
use Capibr\Telefone\Telefone;

Telefone::isValidValue('(11) 98765-4321');    // true
Telefone::isValidValue('0 21 11 98765-4321'); // true
Telefone::isValidValue('0800 123 4567');      // true

$ok = Telefone::validateValue('(11) 98765-4321');
$ok->normalized;  // '11987654321'
$ok->meta?->type; // 'mobile'
$ok->meta?->uf;   // 'SP'

$bad = Telefone::validateValue('(20) 98765-4321');
$bad->valid;          // false
$bad->reason?->value; // 'unknown_uf'
```

```python [Python]
from capibr import telefone

telefone.is_valid("(11) 98765-4321")     # True
telefone.is_valid("+55 11 98765-4321")   # True
telefone.is_valid("0 21 11 98765-4321")  # True (com o código da prestadora)
telefone.is_valid("0800 123 4567")       # True
telefone.is_valid("190")                 # True
telefone.is_valid("(11) 18765-4321")     # False

ok = telefone.validate("(11) 98765-4321")
ok.valid       # True
ok.normalized  # '11987654321'
ok.meta.uf     # 'SP'
ok.meta.type   # 'mobile'

bad = telefone.validate("(20) 98765-4321")
bad.valid   # False
bad.reason  # ReasonCode.UNKNOWN_UF
```

```java [Java]
import io.github.capibr.telefone.Telefone;

Telefone.isValid("(11) 98765-4321");    // true
Telefone.isValid("+55 11 98765-4321");  // true
Telefone.isValid("0 21 11 98765-4321"); // true (com o código da prestadora)
Telefone.isValid("0800 123 4567");      // true
Telefone.isValid("190");                // true
Telefone.isValid("(11) 18765-4321");    // false

var ok = Telefone.validate("(11) 98765-4321");
ok.valid();       // true
ok.normalized();  // "11987654321"
ok.meta().uf();   // "SP"
ok.meta().type(); // "mobile"

var bad = Telefone.validate("(20) 98765-4321");
bad.valid();  // false
bad.reason(); // ReasonCode.UNKNOWN_UF
```

:::

### Os tipos (`meta.type`)

| `type`           | Formato (depois de tirar o resto)                                             | Exemplo           |
| ---------------- | ----------------------------------------------------------------------------- | ----------------- |
| `landline`       | DDD + 8 dígitos, o primeiro de 2 a 6                                          | `(11) 2345-6789`  |
| `mobile`         | DDD + 9 dígitos, o primeiro 7, 8 ou 9                                         | `(11) 98765-4321` |
| `satellite`      | DDD + 9 dígitos começando com 700 (Serviço Móvel Global por Satélite)         | `(85) 70012-3456` |
| `shared_cost`    | 0300 ou 0303 + 7 dígitos                                                      | `0300 789 0000`   |
| `donation`       | 0500 + 7 dígitos                                                              | `0500 555 1234`   |
| `toll_free`      | 0800 + 7 dígitos                                                              | `0800 123 4567`   |
| `premium_rate`   | 0900 + 7 dígitos                                                              | `0900 999 8888`   |
| `emergency`      | um código da lista de emergência da Anatel (190, 192, 193, 112, 911 e outros) | `190`             |
| `public_utility` | um código da lista de utilidade pública da Anatel (156, 102, 1331 e outros)   | `156`             |

Os intervalos de fixo (2 a 6) e de celular (7 a 9) são os que o regulamento destina; hoje os
celulares começam com 9 e os fixos com 2 a 5, e é isso que `generate()` produz.

### Motivos de um telefone inválido

Na ordem em que são conferidos (as listas vêm antes):

| Entrada             | `reason`         | Por quê                                               |
| ------------------- | ---------------- | ----------------------------------------------------- |
| `'+1 202 555 0100'` | `invalid_format` | Código de país que não é o do Brasil.                 |
| `'(11) 1234-5678'`  | `invalid_format` | Fixo que começa com 1: o fixo começa com 2 a 6.       |
| `'(11) 18765-4321'` | `invalid_format` | Nove dígitos que não começam com 7, 8 ou 9.           |
| `'120'`             | `invalid_format` | Código curto que não está na lista da Anatel.         |
| `'98765-4321'`      | `wrong_length`   | Sem o DDD, o número não tem o tamanho de nenhum tipo. |
| `'(20) 98765-4321'` | `unknown_uf`     | `20` não é um DDD em vigor.                           |
| na `denyList`       | `denied`         | Bloqueado por quem chamou.                            |

Esses casos (menos o último) estão em
[`telefone.json`](https://github.com/capibr/br/blob/main/spec/telefone.json), com 227 casos ao todo,
e as quatro linguagens (TypeScript, PHP, Python e Java) precisam dar exatamente essas respostas.

## Tipo, DDD e estado com `info()`

`info()` devolve o tipo, o DDD e o estado de um número válido, ou `null`. Os números sem DDD (0800,
códigos curtos) vêm com `ddd` e `uf` iguais a `null`.

::: code-group

```ts [TypeScript]
import { info } from '@capibr/telefone';

info('(61) 3333-4444'); // { type: 'landline', ddd: '61', uf: 'DF' }
info('(85) 70012-3456'); // { type: 'satellite', ddd: '85', uf: 'CE' }
info('0800 123 4567'); // { type: 'toll_free', ddd: null, uf: null }
info('190'); // { type: 'emergency', ddd: null, uf: null }
info('(20) 98765-4321'); // null
```

```php [PHP]
use Capibr\Telefone\Telefone;

$info = Telefone::infoValue('(61) 3333-4444');
$info->type; // 'landline'
$info->ddd;  // '61'
$info->uf;   // 'DF'

Telefone::infoValue('0800 123 4567')->type; // 'toll_free'
Telefone::infoValue('(20) 98765-4321');     // null
```

```python [Python]
from capibr import telefone

telefone.info("(61) 3333-4444")   # TelefoneInfo(type='landline', ddd='61', uf='DF')
telefone.info("(85) 70012-3456")  # TelefoneInfo(type='satellite', ddd='85', uf='CE')
telefone.info("0800 123 4567")    # TelefoneInfo(type='toll_free', ddd=None, uf=None)
telefone.info("190")              # TelefoneInfo(type='emergency', ddd=None, uf=None)
telefone.info("(20) 98765-4321")  # None
```

```java [Java]
import io.github.capibr.telefone.Telefone;

Telefone.info("(61) 3333-4444");  // Optional[TelefoneInfo[type=landline, ddd=61, uf=DF]]
Telefone.info("(85) 70012-3456"); // Optional[TelefoneInfo[type=satellite, ddd=85, uf=CE]]
Telefone.info("0800 123 4567");   // Optional[TelefoneInfo[type=toll_free, ddd=null, uf=null]]
Telefone.info("190");             // Optional[TelefoneInfo[type=emergency, ddd=null, uf=null]]
Telefone.info("(20) 98765-4321"); // Optional.empty
```

:::

## Formatar e normalizar

`format()` escreve o número na forma nacional; o que não cabe na máscara volta sem separadores.
`formatE164()` escreve `+55` e o número, para os que têm DDD; os outros voltam sem separadores.
`strip()` devolve a forma nacional sem separadores, sem `+55`, sem o prefixo `0` e sem o código da
prestadora.

::: code-group

```ts [TypeScript]
import { format, formatE164, strip } from '@capibr/telefone';

format('11987654321'); // '(11) 98765-4321'
format('1123456789'); // '(11) 2345-6789'
format('08001234567'); // '0800 123 4567'
format('190'); // '190'

formatE164('(11) 98765-4321'); // '+5511987654321'
formatE164('0800 123 4567'); // '08001234567'

strip('+55 (11) 98765-4321'); // '11987654321'
strip('0 21 11 98765-4321'); // '11987654321'
```

```php [PHP]
use Capibr\Telefone\Telefone;

Telefone::formatValue('11987654321');         // '(11) 98765-4321'
Telefone::formatValue('08001234567');         // '0800 123 4567'
Telefone::formatE164Value('(11) 98765-4321'); // '+5511987654321'
Telefone::stripValue('+55 (11) 98765-4321');  // '11987654321'
```

```python [Python]
from capibr import telefone

telefone.format("11987654321")  # '(11) 98765-4321'
telefone.format("1123456789")   # '(11) 2345-6789'
telefone.format("08001234567")  # '0800 123 4567'
telefone.format("190")          # '190'

telefone.format_e164("(11) 98765-4321")  # '+5511987654321'
telefone.format_e164("0800 123 4567")    # '08001234567'

telefone.strip("+55 (11) 98765-4321")  # '11987654321'
telefone.strip("0 21 11 98765-4321")   # '11987654321'
```

```java [Java]
import io.github.capibr.telefone.Telefone;

Telefone.format("11987654321"); // "(11) 98765-4321"
Telefone.format("1123456789");  // "(11) 2345-6789"
Telefone.format("08001234567"); // "0800 123 4567"
Telefone.format("190");         // "190"

Telefone.formatE164("(11) 98765-4321"); // "+5511987654321"
Telefone.formatE164("0800 123 4567");   // "08001234567"

Telefone.strip("+55 (11) 98765-4321"); // "11987654321"
Telefone.strip("0 21 11 98765-4321");  // "11987654321"
```

:::

## Gerar números para teste

`generate()` cria um número válido do tipo pedido, celular por padrão, de um DDD sorteado entre
os 67 em vigor. Passe o DDD para fixar a região (ele é ignorado nos tipos sem DDD) e `formatted`
para a máscara. Um DDD que não está em vigor lança `ValidationException` (motivo `unknown_uf`) e
um tipo desconhecido lança `RangeError` no TypeScript, `InvalidArgumentException` no PHP e
`ValueError` no Python; no Java o tipo é o enum `TelefoneType`.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/telefone';

generate(); // por exemplo '12928652149' (celular, DDD sorteado)
generate('landline', '11'); // por exemplo '1129053742'
generate('toll_free', null, true); // por exemplo '0800 532 7961'
generate('emergency'); // por exemplo '194'
generate('mobile', '52'); // ValidationException: telefone: unknown_uf
```

```php [PHP]
use Capibr\Telefone\Telefone;

Telefone::generate();                         // por exemplo '12928652149'
Telefone::generate('landline', '11');         // por exemplo '1128826920'
Telefone::generate('toll_free', null, true);  // por exemplo '0800 867 3927'
```

```python [Python]
from capibr import telefone

telefone.generate()  # por exemplo '12928652149' (celular, DDD sorteado)
telefone.generate("landline", "11")                   # por exemplo '1129053742'
telefone.generate("toll_free", None, formatted=True)  # por exemplo '0800 532 7961'
telefone.generate("emergency")                        # por exemplo '194'
telefone.generate("mobile", "52")                     # ValidationError: telefone: unknown_uf
```

```java [Java]
import io.github.capibr.telefone.Telefone;
import io.github.capibr.telefone.TelefoneType;

Telefone.generate(); // por exemplo "12928652149" (celular, DDD sorteado)
Telefone.generate(TelefoneType.LANDLINE, "11", false); // por exemplo "1129053742"
Telefone.generate(TelefoneType.TOLL_FREE, true);       // por exemplo "0800 532 7961"
Telefone.generate(TelefoneType.EMERGENCY);             // por exemplo "194"
Telefone.generate(TelefoneType.MOBILE, "52", false);   // ValidationException: telefone: unknown_uf
```

:::

::: warning Só para testes
Os números gerados são aleatórios e podem coincidir com o de uma pessoa real. Use-os em testes e
dados de exemplo, nunca para ligar ou mandar mensagem.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. As listas comparam na forma nacional, sem
separadores, sem `+55` e sem o `0` do prefixo. A lista de permissão vence tudo e devolve
`meta: null`. A classe também tem `info()` e `formatE164()`.

::: code-group

```ts [TypeScript]
import { Telefone } from '@capibr/telefone';

new Telefone('+55 11 98765-4321').denyList(['11987654321']).validate().reason; // 'denied'
new Telefone('(20) 98765-4321').allowList(['20987654321']).isValid(); // true
```

```php [PHP]
use Capibr\Telefone\Telefone;

(new Telefone('+55 11 98765-4321'))->denyList(['11987654321'])->validate()->reason;
// ReasonCode::Denied
(new Telefone('(20) 98765-4321'))->allowList(['20987654321'])->isValid(); // true
```

```python [Python]
from capibr.telefone import Telefone

Telefone("+55 11 98765-4321").deny_list(["11987654321"]).validate().reason  # ReasonCode.DENIED
Telefone("(20) 98765-4321").allow_list(["20987654321"]).is_valid()          # True
```

```java [Java]
import io.github.capibr.telefone.Telefone;

new Telefone("+55 11 98765-4321").denyList("11987654321").validate().reason(); // ReasonCode.DENIED
new Telefone("(20) 98765-4321").allowList("20987654321").isValid();            // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando o número é válido e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { Telefone, ValidationException } from '@capibr/telefone';

try {
    new Telefone('(20) 98765-4321').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'unknown_uf'
        e.message; // 'telefone: unknown_uf'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\Telefone\Telefone;

try {
    (new Telefone('(20) 98765-4321'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::UnknownUf
    $e->getMessage(); // 'telefone: unknown_uf'
}
```

```python [Python]
from capibr.telefone import Telefone, ValidationError

try:
    Telefone("(20) 98765-4321").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.UNKNOWN_UF
    str(e)    # 'telefone: unknown_uf'
```

```java [Java]
import io.github.capibr.telefone.Telefone;
import io.github.capibr.core.ValidationException;

try {
    new Telefone("(20) 98765-4321").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.UNKNOWN_UF
    e.getMessage(); // "telefone: unknown_uf"
}
```

:::

No TypeScript, `@capibr/telefone` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`. No Python, `capibr.telefone` reexporta `ReasonCode`, `ValidationError` (também como
`ValidationException`), `ValidationResult` e `DocumentMeta`. No Java eles ficam no pacote
`io.github.capibr.core`, que o módulo `io.github.capibr.telefone` já traz.

## Fontes

- Anatel,
  [Resolução nº 749, de 15 de março de 2022](https://informacoes.anatel.gov.br/legislacao/resolucoes/2022/1641-resolucao-749)
  (Regulamento de Numeração dos Serviços de Telecomunicações): art. 10 (prefixo nacional `0`,
  internacional `00`, código de prestadora de dois dígitos), art. 11 (8 dígitos, de 2 a 6: fixo),
  art. 12 (9 dígitos, 7, 8 ou 9: celular; 700: satélite), arts. 13 e 14 (códigos de utilidade
  pública), art. 16 (código de prestadora com dígitos de 1 a 9) e art. 18 (códigos não
  geográficos 300, 303, 500, 800 e 900).
- Anatel,
  [Serviços de Utilidade Pública e de Emergência](https://www.gov.br/anatel/pt-br/regulado/numeracao/codigos-nacionais/servicos-de-utilidade-publica-e-de-emergencia):
  a lista de códigos de emergência e de utilidade pública.
- Os DDDs vêm do [`ddd`](/bibliotecas/ddd), que cita as próprias fontes.
