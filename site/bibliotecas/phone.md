---
description: '@capibr/phone, capibr/phone, capibr-phone e io.github.capibr:capibr-phone: validação, formatação e geração de telefones do Brasil (fixo, celular, satélite, 0800 e afins e códigos de emergência) em TypeScript, PHP, Python e Java, pelas regras de numeração da Anatel.'
---

# phone <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="phone" />

Validação, formatação e geração de números de telefone do Brasil, pelas regras de numeração da
Anatel: fixo, celular, satélite, os números não geográficos (0300, 0303, 0500, 0800 e 0900) e os
códigos de serviços de utilidade pública e de emergência (190, 192, 193 e outros). Funciona
offline: o DDD é conferido na tabela de códigos em vigor do [`ddd`](/bibliotecas/ddd), e o tipo
do número vem em `meta.type`.

| Linguagem               | Pacote                                                                                                 | Requisito   | Código-fonte                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------ | ----------- | ------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/phone`](https://www.npmjs.com/package/@capibr/phone)                                         | Node.js 22  | [packages/js/phone](https://github.com/capibr/br/tree/main/packages/js/phone)         |
| PHP                     | [`capibr/phone`](https://packagist.org/packages/capibr/phone)                                          | PHP 8.3     | [packages/php/phone](https://github.com/capibr/br/tree/main/packages/php/phone)       |
| Python                  | [`capibr-phone`](https://pypi.org/project/capibr-phone/)                                               | Python 3.10 | [packages/python/phone](https://github.com/capibr/br/tree/main/packages/python/phone) |
| Java                    | [`io.github.capibr:capibr-phone`](https://central.sonatype.com/artifact/io.github.capibr/capibr-phone) | Java 17     | [packages/java/phone](https://github.com/capibr/br/tree/main/packages/java/phone)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o gerador
online](/ferramentas/#phone), que rodam este mesmo código.

::: info Só a forma
A validação confere se o número segue o plano de numeração, não se ele existe, está ativo ou de
qual operadora é (com a portabilidade, o número não diz mais a operadora). Para isso, só uma
ligação ou um SMS de confirmação.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/phone
```

```sh [composer]
composer require capibr/phone
```

```sh [pip]
pip install capibr-phone
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-phone</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-phone:0.1.0")
```

:::

## API em um relance

| O que                  | TypeScript                       | PHP                                        | Python                                  | Java                                        | Devolve                                                                                          |
| ---------------------- | -------------------------------- | ------------------------------------------ | --------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`                    | `Phone::validateValue($v)`                 | `phone.validate(v)`                     | `Phone.validate(v)`                         | `ValidationResult`, com `meta.type` e `meta.uf`                                                  |
| Validar com sim ou não | `isValid(v)`                     | `Phone::isValidValue($v)`                  | `phone.is_valid(v)`                     | `Phone.isValid(v)`                          | `boolean`                                                                                        |
| Tipo, DDD e estado     | `info(v)`                        | `Phone::infoValue($v)`                     | `phone.info(v)`                         | `Phone.info(v)`                             | `{ type, ddd, uf }` de um número válido, ou `null`                                               |
| Formatar               | `format(v)`                      | `Phone::formatValue($v)`                   | `phone.format(v)`                       | `Phone.format(v)`                           | a forma nacional, como `(11) 98765-4321` e `0800 123 4567`                                       |
| Formato internacional  | `formatE164(v)`                  | `Phone::formatE164Value($v)`               | `phone.format_e164(v)`                  | `Phone.formatE164(v)`                       | `+55` e o número, para os que têm DDD                                                            |
| Normalizar             | `strip(v)`                       | `Phone::stripValue($v)`                    | `phone.strip(v)`                        | `Phone.strip(v)`                            | a forma nacional sem separadores, sem `+55` e sem o prefixo `0`                                  |
| Gerar um número        | `generate(type, ddd, formatted)` | `Phone::generate($type, $ddd, $formatted)` | `phone.generate(type, ddd, formatted=)` | `Phone.generate(PhoneType, ddd, formatted)` | um número válido do tipo pedido, celular por padrão                                              |
| Listas e exceção       | `new Phone(v)`                   | `new Phone($v)`                            | `Phone(v)`                              | `new Phone(v)`                              | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar

`validate()` devolve o resultado completo, com o tipo do número em `meta.type` e o estado do DDD
em `meta.uf`; `isValid()` só o sim ou não. A entrada pode ter espaços, pontos, hífens e
parênteses, o código do país (`+55`, ou `55` na frente de 10 ou 11 dígitos), o prefixo nacional
`0` e o código de seleção de prestadora (`0` mais dois dígitos de 1 a 9 na frente de 10 ou 11
dígitos). Qualquer outro caractere torna o número `invalid_format`.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/phone';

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
//           isHeadOffice: null, isAlphanumeric: null, pattern: null }
// }

validate('(20) 98765-4321');
// { valid: false, reason: 'unknown_uf', normalized: '20987654321', meta: null }
```

```php [PHP]
use Capibr\Phone\Phone;

Phone::isValidValue('(11) 98765-4321');    // true
Phone::isValidValue('0 21 11 98765-4321'); // true
Phone::isValidValue('0800 123 4567');      // true

$ok = Phone::validateValue('(11) 98765-4321');
$ok->normalized;  // '11987654321'
$ok->meta?->type; // 'mobile'
$ok->meta?->uf;   // 'SP'

$bad = Phone::validateValue('(20) 98765-4321');
$bad->valid;          // false
$bad->reason?->value; // 'unknown_uf'
```

```python [Python]
from capibr import phone

phone.is_valid("(11) 98765-4321")     # True
phone.is_valid("+55 11 98765-4321")   # True
phone.is_valid("0 21 11 98765-4321")  # True (com o código da prestadora)
phone.is_valid("0800 123 4567")       # True
phone.is_valid("190")                 # True
phone.is_valid("(11) 18765-4321")     # False

ok = phone.validate("(11) 98765-4321")
ok.valid       # True
ok.normalized  # '11987654321'
ok.meta.uf     # 'SP'
ok.meta.type   # 'mobile'

bad = phone.validate("(20) 98765-4321")
bad.valid   # False
bad.reason  # ReasonCode.UNKNOWN_UF
```

```java [Java]
import io.github.capibr.phone.Phone;

Phone.isValid("(11) 98765-4321");    // true
Phone.isValid("+55 11 98765-4321");  // true
Phone.isValid("0 21 11 98765-4321"); // true (com o código da prestadora)
Phone.isValid("0800 123 4567");      // true
Phone.isValid("190");                // true
Phone.isValid("(11) 18765-4321");    // false

var ok = Phone.validate("(11) 98765-4321");
ok.valid();       // true
ok.normalized();  // "11987654321"
ok.meta().uf();   // "SP"
ok.meta().type(); // "mobile"

var bad = Phone.validate("(20) 98765-4321");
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
[`phone.json`](https://github.com/capibr/br/blob/main/spec/phone.json), com 227 casos ao todo,
e as quatro linguagens (TypeScript, PHP, Python e Java) precisam dar exatamente essas respostas.

## Tipo, DDD e estado com `info()`

`info()` devolve o tipo, o DDD e o estado de um número válido, ou `null`. Os números sem DDD (0800,
códigos curtos) vêm com `ddd` e `uf` iguais a `null`.

::: code-group

```ts [TypeScript]
import { info } from '@capibr/phone';

info('(61) 3333-4444'); // { type: 'landline', ddd: '61', uf: 'DF' }
info('(85) 70012-3456'); // { type: 'satellite', ddd: '85', uf: 'CE' }
info('0800 123 4567'); // { type: 'toll_free', ddd: null, uf: null }
info('190'); // { type: 'emergency', ddd: null, uf: null }
info('(20) 98765-4321'); // null
```

```php [PHP]
use Capibr\Phone\Phone;

$info = Phone::infoValue('(61) 3333-4444');
$info->type; // 'landline'
$info->ddd;  // '61'
$info->uf;   // 'DF'

Phone::infoValue('0800 123 4567')->type; // 'toll_free'
Phone::infoValue('(20) 98765-4321');     // null
```

```python [Python]
from capibr import phone

phone.info("(61) 3333-4444")   # PhoneInfo(type='landline', ddd='61', uf='DF')
phone.info("(85) 70012-3456")  # PhoneInfo(type='satellite', ddd='85', uf='CE')
phone.info("0800 123 4567")    # PhoneInfo(type='toll_free', ddd=None, uf=None)
phone.info("190")              # PhoneInfo(type='emergency', ddd=None, uf=None)
phone.info("(20) 98765-4321")  # None
```

```java [Java]
import io.github.capibr.phone.Phone;

Phone.info("(61) 3333-4444");  // Optional[PhoneInfo[type=landline, ddd=61, uf=DF]]
Phone.info("(85) 70012-3456"); // Optional[PhoneInfo[type=satellite, ddd=85, uf=CE]]
Phone.info("0800 123 4567");   // Optional[PhoneInfo[type=toll_free, ddd=null, uf=null]]
Phone.info("190");             // Optional[PhoneInfo[type=emergency, ddd=null, uf=null]]
Phone.info("(20) 98765-4321"); // Optional.empty
```

:::

## Formatar e normalizar

`format()` escreve o número na forma nacional; o que não cabe na máscara volta sem separadores.
`formatE164()` escreve `+55` e o número, para os que têm DDD; os outros voltam sem separadores.
`strip()` devolve a forma nacional sem separadores, sem `+55`, sem o prefixo `0` e sem o código da
prestadora.

::: code-group

```ts [TypeScript]
import { format, formatE164, strip } from '@capibr/phone';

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
use Capibr\Phone\Phone;

Phone::formatValue('11987654321');         // '(11) 98765-4321'
Phone::formatValue('08001234567');         // '0800 123 4567'
Phone::formatE164Value('(11) 98765-4321'); // '+5511987654321'
Phone::stripValue('+55 (11) 98765-4321');  // '11987654321'
```

```python [Python]
from capibr import phone

phone.format("11987654321")  # '(11) 98765-4321'
phone.format("1123456789")   # '(11) 2345-6789'
phone.format("08001234567")  # '0800 123 4567'
phone.format("190")          # '190'

phone.format_e164("(11) 98765-4321")  # '+5511987654321'
phone.format_e164("0800 123 4567")    # '08001234567'

phone.strip("+55 (11) 98765-4321")  # '11987654321'
phone.strip("0 21 11 98765-4321")   # '11987654321'
```

```java [Java]
import io.github.capibr.phone.Phone;

Phone.format("11987654321"); // "(11) 98765-4321"
Phone.format("1123456789");  // "(11) 2345-6789"
Phone.format("08001234567"); // "0800 123 4567"
Phone.format("190");         // "190"

Phone.formatE164("(11) 98765-4321"); // "+5511987654321"
Phone.formatE164("0800 123 4567");   // "08001234567"

Phone.strip("+55 (11) 98765-4321"); // "11987654321"
Phone.strip("0 21 11 98765-4321");  // "11987654321"
```

:::

## Gerar números para teste

`generate()` cria um número válido do tipo pedido, celular por padrão, de um DDD sorteado entre
os 67 em vigor. Passe o DDD para fixar a região (ele é ignorado nos tipos sem DDD) e `formatted`
para a máscara. Um DDD que não está em vigor lança `ValidationException` (motivo `unknown_uf`) e
um tipo desconhecido lança `RangeError` no TypeScript, `InvalidArgumentException` no PHP e
`ValueError` no Python; no Java o tipo é o enum `PhoneType`.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/phone';

generate(); // por exemplo '12928652149' (celular, DDD sorteado)
generate('landline', '11'); // por exemplo '1129053742'
generate('toll_free', null, true); // por exemplo '0800 532 7961'
generate('emergency'); // por exemplo '194'
generate('mobile', '52'); // ValidationException: phone: unknown_uf
```

```php [PHP]
use Capibr\Phone\Phone;

Phone::generate();                         // por exemplo '12928652149'
Phone::generate('landline', '11');         // por exemplo '1128826920'
Phone::generate('toll_free', null, true);  // por exemplo '0800 867 3927'
```

```python [Python]
from capibr import phone

phone.generate()  # por exemplo '12928652149' (celular, DDD sorteado)
phone.generate("landline", "11")                   # por exemplo '1129053742'
phone.generate("toll_free", None, formatted=True)  # por exemplo '0800 532 7961'
phone.generate("emergency")                        # por exemplo '194'
phone.generate("mobile", "52")                     # ValidationError: phone: unknown_uf
```

```java [Java]
import io.github.capibr.phone.Phone;
import io.github.capibr.phone.PhoneType;

Phone.generate(); // por exemplo "12928652149" (celular, DDD sorteado)
Phone.generate(PhoneType.LANDLINE, "11", false); // por exemplo "1129053742"
Phone.generate(PhoneType.TOLL_FREE, true);       // por exemplo "0800 532 7961"
Phone.generate(PhoneType.EMERGENCY);             // por exemplo "194"
Phone.generate(PhoneType.MOBILE, "52", false);   // ValidationException: phone: unknown_uf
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
import { Phone } from '@capibr/phone';

new Phone('+55 11 98765-4321').denyList(['11987654321']).validate().reason; // 'denied'
new Phone('(20) 98765-4321').allowList(['20987654321']).isValid(); // true
```

```php [PHP]
use Capibr\Phone\Phone;

(new Phone('+55 11 98765-4321'))->denyList(['11987654321'])->validate()->reason;
// ReasonCode::Denied
(new Phone('(20) 98765-4321'))->allowList(['20987654321'])->isValid(); // true
```

```python [Python]
from capibr.phone import Phone

Phone("+55 11 98765-4321").deny_list(["11987654321"]).validate().reason  # ReasonCode.DENIED
Phone("(20) 98765-4321").allow_list(["20987654321"]).is_valid()          # True
```

```java [Java]
import io.github.capibr.phone.Phone;

new Phone("+55 11 98765-4321").denyList("11987654321").validate().reason(); // ReasonCode.DENIED
new Phone("(20) 98765-4321").allowList("20987654321").isValid();            // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando o número é válido e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { Phone, ValidationException } from '@capibr/phone';

try {
    new Phone('(20) 98765-4321').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'unknown_uf'
        e.message; // 'phone: unknown_uf'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\Phone\Phone;

try {
    (new Phone('(20) 98765-4321'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::UnknownUf
    $e->getMessage(); // 'phone: unknown_uf'
}
```

```python [Python]
from capibr.phone import Phone, ValidationError

try:
    Phone("(20) 98765-4321").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.UNKNOWN_UF
    str(e)    # 'phone: unknown_uf'
```

```java [Java]
import io.github.capibr.phone.Phone;
import io.github.capibr.core.ValidationException;

try {
    new Phone("(20) 98765-4321").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.UNKNOWN_UF
    e.getMessage(); // "phone: unknown_uf"
}
```

:::

No TypeScript, `@capibr/phone` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`. No Python, `capibr.phone` reexporta `ReasonCode`, `ValidationError` (também como
`ValidationException`), `ValidationResult` e `DocumentMeta`. No Java eles ficam no pacote
`io.github.capibr.core`, que o módulo `io.github.capibr.phone` já traz.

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
