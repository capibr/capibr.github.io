---
description: '@capibr/payment-card, capibr/payment-card, capibr-payment-card e io.github.capibr:capibr-payment-card: validação de número de cartão de pagamento (Luhn), com a bandeira (Visa, Mastercard, Amex, Elo e Hipercard), e geração de números de teste em TypeScript, PHP, Python e Java.'
---

# payment-card <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="payment-card" />

Validação do número de cartão de pagamento (o PAN, de crédito, débito ou pré-pago) e geração de
números de teste. Funciona offline: confere o tamanho (de 8 a 19 dígitos, como na ISO/IEC 7812),
recusa um dígito repetido e confere o dígito verificador pelo algoritmo de Luhn. A bandeira vem
em `meta.brand`, com atenção às brasileiras Elo e Hipercard.

| Linguagem               | Pacote                                                                                                               | Requisito   | Código-fonte                                                                                        |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/payment-card`](https://www.npmjs.com/package/@capibr/payment-card)                                         | Node.js 22  | [packages/js/payment-card](https://github.com/capibr/br/tree/main/packages/js/payment-card)         |
| PHP                     | [`capibr/payment-card`](https://packagist.org/packages/capibr/payment-card)                                          | PHP 8.3     | [packages/php/payment-card](https://github.com/capibr/br/tree/main/packages/php/payment-card)       |
| Python                  | [`capibr-payment-card`](https://pypi.org/project/capibr-payment-card/)                                               | Python 3.10 | [packages/python/payment-card](https://github.com/capibr/br/tree/main/packages/python/payment-card) |
| Java                    | [`io.github.capibr:capibr-payment-card`](https://central.sonatype.com/artifact/io.github.capibr/capibr-payment-card) | Java 17     | [packages/java/payment-card](https://github.com/capibr/br/tree/main/packages/java/payment-card)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o gerador
online](/ferramentas/#payment-card), que rodam este mesmo código.

::: warning Validar não é autorizar
A validação prova que o número está bem formado, não que o cartão existe, está ativo ou tem
limite: isso só a adquirente ou o emissor dizem, na autorização. A bandeira em `meta.brand` é uma
estimativa pelo começo do número e pode ficar desatualizada quando os emissores mudam as faixas.
Nunca guarde o número completo do cartão sem seguir o PCI DSS.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/payment-card
```

```sh [composer]
composer require capibr/payment-card
```

```sh [pip]
pip install capibr-payment-card
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-payment-card</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-payment-card:0.1.0")
```

:::

## API em um relance

| O que                    | TypeScript                     | PHP                                         | Python                                      | Java                                         | Devolve                                                                                          |
| ------------------------ | ------------------------------ | ------------------------------------------- | ------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes     | `validate(v)`                  | `PaymentCard::validateValue($v)`            | `payment_card.validate(v)`                  | `PaymentCard.validate(v)`                    | `ValidationResult`, com a bandeira em `meta.brand`                                               |
| Validar com sim ou não   | `isValid(v)`                   | `PaymentCard::isValidValue($v)`             | `payment_card.is_valid(v)`                  | `PaymentCard.isValid(v)`                     | `boolean`                                                                                        |
| Agrupar como no cartão   | `format(v)`                    | `PaymentCard::formatValue($v)`              | `payment_card.format(v)`                    | `PaymentCard.format(v)`                      | `'4111 1111 1111 1111'`, ou `4-6-5` no Amex                                                      |
| Tirar a máscara          | `strip(v)`                     | `PaymentCard::stripValue($v)`               | `payment_card.strip(v)`                     | `PaymentCard.strip(v)`                       | só os dígitos                                                                                    |
| Gerar um número de teste | `generate(brand?, formatted?)` | `PaymentCard::generate($brand, $formatted)` | `payment_card.generate(brand, formatted=f)` | `PaymentCard.generate(CardBrand, formatted)` | um número da bandeira pedida (Visa por padrão)                                                   |
| Listas e exceção         | `new PaymentCard(v)`           | `new PaymentCard($v)`                       | `PaymentCard(v)`                            | `new PaymentCard(v)`                         | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

O TypeScript também exporta o tipo `CardBrand`: `'visa' | 'mastercard' | 'amex' | 'elo' |
'hipercard'`.

## Validar e descobrir a bandeira

`validate()` devolve o resultado completo, com a bandeira em `meta.brand`; `isValid()` só o sim
ou não. A entrada pode vir com espaços, traços ou pontos.

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/payment-card';

isValid('4111 1111 1111 1111'); // true
isValid('4111 1111 1111 1112'); // false

validate('4111 1111 1111 1111');
// {
//   valid: true,
//   reason: null,
//   normalized: '4111111111111111',
//   meta: { uf: null, type: null, brand: 'visa', keyType: null,
//           isHeadOffice: null, isAlphanumeric: null, pattern: null }
// }

validate('6362970000457013').meta?.brand; // 'elo'
validate('6062825624254001').meta?.brand; // 'hipercard'
validate('6011111111111117').meta?.brand; // null (Discover: válido, bandeira não identificada)

validate('4111 1111 1111 1112');
// { valid: false, reason: 'bad_check_digit', normalized: '4111111111111112', meta: null }
```

```php [PHP]
use Capibr\PaymentCard\PaymentCard;

PaymentCard::isValidValue('4111 1111 1111 1111'); // true
PaymentCard::isValidValue('4111 1111 1111 1112'); // false

$ok = PaymentCard::validateValue('4111 1111 1111 1111');
$ok->normalized;   // '4111111111111111'
$ok->meta?->brand; // 'visa'

PaymentCard::validateValue('6362970000457013')->meta?->brand; // 'elo'
PaymentCard::validateValue('6011111111111117')->meta?->brand; // null

$bad = PaymentCard::validateValue('4111 1111 1111 1112');
$bad->valid;          // false
$bad->reason?->value; // 'bad_check_digit'
```

```python [Python]
from capibr import payment_card

payment_card.is_valid("4111 1111 1111 1111")  # True
payment_card.is_valid("4111 1111 1111 1112")  # False

ok = payment_card.validate("4111 1111 1111 1111")
ok.valid       # True
ok.normalized  # '4111111111111111'
ok.meta.brand  # 'visa'

payment_card.validate("6362970000457013").meta.brand  # 'elo'
payment_card.validate("6062825624254001").meta.brand  # 'hipercard'
payment_card.validate("6011111111111117").meta.brand  # None (Discover: válido, bandeira não identificada)

bad = payment_card.validate("4111 1111 1111 1112")
bad.valid   # False
bad.reason  # ReasonCode.BAD_CHECK_DIGIT
```

```java [Java]
import io.github.capibr.paymentcard.PaymentCard;

PaymentCard.isValid("4111 1111 1111 1111"); // true
PaymentCard.isValid("4111 1111 1111 1112"); // false

var ok = PaymentCard.validate("4111 1111 1111 1111");
ok.valid();        // true
ok.normalized();   // "4111111111111111"
ok.meta().brand(); // "visa"

PaymentCard.validate("6362970000457013").meta().brand(); // "elo"
PaymentCard.validate("6062825624254001").meta().brand(); // "hipercard"
PaymentCard.validate("6011111111111117").meta().brand(); // null (Discover: válido, bandeira não identificada)

var bad = PaymentCard.validate("4111 1111 1111 1112");
bad.valid();  // false
bad.reason(); // ReasonCode.BAD_CHECK_DIGIT
```

:::

## Bandeiras detectadas (`meta.brand`)

A bandeira vem do começo do número (o BIN), testado nesta ordem. Elo e Hipercard vêm antes
porque alguns dos seus BINs começam com 4, 5 ou 6 e seriam lidos como Visa ou Mastercard.

| `meta.brand` | Começo do número                                                                                                        | Exemplo de teste   |
| ------------ | ----------------------------------------------------------------------------------------------------------------------- | ------------------ |
| `elo`        | BINs e faixas da Elo, como `401178`, `504175`, `506699` a `506778`, `509`, `636368`, `636297` e faixas de `650` a `655` | `6362970000457013` |
| `hipercard`  | `384100`, `384140`, `384160`, `606282`, `637095`, `637568`, `637599`, `637609` e `637612`                               | `6062825624254001` |
| `amex`       | `34` ou `37`                                                                                                            | `378282246310005`  |
| `visa`       | `4`                                                                                                                     | `4111111111111111` |
| `mastercard` | De `51` a `55` e de `2221` a `2720`                                                                                     | `5555555555554444` |
| `null`       | Nenhuma das anteriores: Diners, Discover, JCB e outras. O número pode ser válido mesmo assim.                           | `6011111111111117` |

Não use `meta.brand` para decidir uma cobrança: quem sabe a bandeira de verdade é a adquirente.

### Motivos de um número inválido

| Entrada                  | `reason`          | Por quê                                                               |
| ------------------------ | ----------------- | --------------------------------------------------------------------- |
| `'1234567'`              | `wrong_length`    | Tem 7 dígitos; o mínimo é 8.                                          |
| `'12345678901234567890'` | `wrong_length`    | Tem 20; o máximo é 19.                                                |
| `'0000 0000 0000 0000'`  | `known_invalid`   | Um dígito repetido passa no Luhn, mas nunca é um cartão.              |
| `'4111 1111 1111 1112'`  | `bad_check_digit` | Não passa no Luhn: o último dígito deveria ser 1.                     |
| `'378282246310006'`      | `bad_check_digit` | Idem, num Amex.                                                       |
| na `denyList`            | `denied`          | Bloqueado por quem chamou.                                            |
| `null`, número ou objeto | `invalid_format`  | Não é texto (JavaScript sem tipos, `None` no Python, `null` no Java). |

Esses casos (menos os dois últimos) estão em
[`payment-card.json`](https://github.com/capibr/br/blob/main/spec/payment-card.json) e as quatro
linguagens precisam dar exatamente essas respostas.

## Formatar e tirar a máscara

`format()` agrupa os dígitos como no cartão impresso: `4-6-5` para American Express (15 dígitos,
começando com `34` ou `37`), `4-6-4` para Diners Club (14 dígitos, `30`, `36` ou `38`) e grupos
de quatro para os demais de 12 a 19 dígitos. Com menos de 12 ou mais de 19 dígitos, devolve só
os dígitos. `strip()` remove tudo o que não é dígito.

::: code-group

```ts [TypeScript]
import { format, strip } from '@capibr/payment-card';

format('4111111111111111'); // '4111 1111 1111 1111'
format('378282246310005'); // '3782 822463 10005' (Amex)
format('30569309025904'); // '3056 930902 5904' (Diners)
format('12345674'); // '12345674' (curto demais para agrupar)

strip('4111-1111-1111-1111'); // '4111111111111111'
```

```php [PHP]
use Capibr\PaymentCard\PaymentCard;

PaymentCard::formatValue('4111111111111111'); // '4111 1111 1111 1111'
PaymentCard::formatValue('378282246310005');  // '3782 822463 10005' (Amex)
PaymentCard::formatValue('30569309025904');   // '3056 930902 5904' (Diners)
PaymentCard::formatValue('12345674');         // '12345674' (curto demais para agrupar)

PaymentCard::stripValue('4111-1111-1111-1111'); // '4111111111111111'
```

```python [Python]
from capibr import payment_card

payment_card.format("4111111111111111")  # '4111 1111 1111 1111'
payment_card.format("378282246310005")   # '3782 822463 10005' (Amex)
payment_card.format("30569309025904")    # '3056 930902 5904' (Diners)
payment_card.format("12345674")          # '12345674' (curto demais para agrupar)

payment_card.strip("4111-1111-1111-1111")  # '4111111111111111'
```

```java [Java]
import io.github.capibr.paymentcard.PaymentCard;

PaymentCard.format("4111111111111111"); // "4111 1111 1111 1111"
PaymentCard.format("378282246310005");  // "3782 822463 10005" (Amex)
PaymentCard.format("30569309025904");   // "3056 930902 5904" (Diners)
PaymentCard.format("12345674");         // "12345674" (curto demais para agrupar)

PaymentCard.strip("4111-1111-1111-1111"); // "4111111111111111"
```

:::

## Gerar números de teste

`generate(brand, formatted)` cria um número da bandeira pedida (`visa`, `mastercard`, `amex`,
`elo` ou `hipercard`; Visa por padrão) que passa no Luhn e é reconhecido como dessa bandeira. Com
`formatted` igual a `true`, vem agrupado. Uma bandeira desconhecida lança `RangeError` no
TypeScript, `InvalidArgumentException` no PHP e `ValueError` no Python; no Java a bandeira é o
enum `CardBrand`.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/payment-card';

generate(); // por exemplo '4838969931749036' (Visa)
generate('elo'); // por exemplo '5041752002536692'
generate('amex', true); // por exemplo '3705 560414 57501'
generate('diners'); // RangeError: Unknown card brand: diners
```

```php [PHP]
use Capibr\PaymentCard\PaymentCard;

PaymentCard::generate();             // por exemplo '4838969931749036' (Visa)
PaymentCard::generate('elo');        // por exemplo '5041752002536692'
PaymentCard::generate('amex', true); // por exemplo '3705 560414 57501'
PaymentCard::generate('diners');     // InvalidArgumentException: Unknown card brand: diners
```

```python [Python]
from capibr import payment_card

payment_card.generate()                        # por exemplo '4838969931749036' (Visa)
payment_card.generate("elo")                   # por exemplo '5041752002536692'
payment_card.generate("amex", formatted=True)  # por exemplo '3705 560414 57501'
payment_card.generate("diners")                # ValueError: Unknown card brand: diners
```

```java [Java]
import io.github.capibr.paymentcard.CardBrand;
import io.github.capibr.paymentcard.PaymentCard;

PaymentCard.generate();                     // por exemplo "4838969931749036" (Visa)
PaymentCard.generate(CardBrand.ELO);        // por exemplo "5041752002536692"
PaymentCard.generate(CardBrand.AMEX, true); // por exemplo "3705 560414 57501"
// a bandeira é um enum, então uma bandeira que não existe nem compila
```

:::

::: danger Só números de teste
Os números gerados passam no Luhn e têm o BIN da bandeira, mas **não são cartões reais**: não têm
titular, validade nem código de segurança, e nenhuma adquirente vai aprovar uma compra com eles.
Use-os só para testar formulários e validações. Para testar pagamentos de ponta a ponta, use os
cartões de teste do ambiente de homologação da sua adquirente ou do seu gateway.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. A comparação usa só os dígitos. A lista de
permissão vence tudo, até o Luhn, e devolve `meta: null`.

::: code-group

```ts [TypeScript]
import { PaymentCard } from '@capibr/payment-card';

new PaymentCard('4111111111111111').denyList(['4111 1111 1111 1111']).validate().reason; // 'denied'

new PaymentCard('0000 0000 0000 0000').allowList(['0000000000000000']).isValid(); // true
```

```php [PHP]
use Capibr\PaymentCard\PaymentCard;

(new PaymentCard('4111111111111111'))->denyList(['4111 1111 1111 1111'])->validate()->reason;
// ReasonCode::Denied

(new PaymentCard('0000 0000 0000 0000'))->allowList(['0000000000000000'])->isValid(); // true
```

```python [Python]
from capibr.payment_card import PaymentCard

PaymentCard("4111111111111111").deny_list(["4111 1111 1111 1111"]).validate().reason  # ReasonCode.DENIED

PaymentCard("0000 0000 0000 0000").allow_list(["0000000000000000"]).is_valid()  # True
```

```java [Java]
import io.github.capibr.paymentcard.PaymentCard;

new PaymentCard("4111111111111111").denyList("4111 1111 1111 1111").validate().reason(); // ReasonCode.DENIED

new PaymentCard("0000 0000 0000 0000").allowList("0000000000000000").isValid(); // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando o número é válido e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { PaymentCard, ValidationException } from '@capibr/payment-card';

try {
    new PaymentCard('0000 0000 0000 0000').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'known_invalid'
        e.message; // 'payment-card: known_invalid'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\PaymentCard\PaymentCard;

try {
    (new PaymentCard('0000 0000 0000 0000'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::KnownInvalid
    $e->getMessage(); // 'payment-card: known_invalid'
}
```

```python [Python]
from capibr.payment_card import PaymentCard, ValidationError

try:
    PaymentCard("0000 0000 0000 0000").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.KNOWN_INVALID
    str(e)    # 'payment-card: known_invalid'
```

```java [Java]
import io.github.capibr.paymentcard.PaymentCard;
import io.github.capibr.core.ValidationException;

try {
    new PaymentCard("0000 0000 0000 0000").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.KNOWN_INVALID
    e.getMessage(); // "payment-card: known_invalid"
}
```

:::

No TypeScript, `@capibr/payment-card` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`. No Python, `capibr.payment_card` reexporta `ReasonCode`, `ValidationError` (também
como `ValidationException`), `ValidationResult` e `DocumentMeta`. No Java eles ficam no pacote
`io.github.capibr.core`, que o módulo `io.github.capibr.paymentcard` já traz.

## Como o Luhn funciona

1. Da direita para a esquerda, dobre um dígito sim, outro não, começando pelo segundo (o último
   dígito, o verificador, não é dobrado).
2. Quando o dobro passa de 9, subtraia 9 (por exemplo, 7 vira 14 e depois 5).
3. Some tudo. O número é válido quando a soma termina em 0 (é divisível por 10).

Para `4111 1111 1111 1111`: os oito dígitos dobrados viram 8 + 2 × 7 = 22, os outros oito somam
8, e 22 + 8 = 30, que termina em 0.
