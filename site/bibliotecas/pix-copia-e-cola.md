---
description: '@capibr/pix-copia-e-cola, capibr/pix-copia-e-cola, capibr-pix-copia-e-cola e io.github.capibr:capibr-pix-copia-e-cola: leitura, validação e geração do Pix copia e cola (BR Code) em TypeScript, PHP, Python e Java, com a chave, o valor, o recebedor e o CRC conferidos.'
---

# pix-copia-e-cola <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="pix-copia-e-cola" />

Leitura, validação e geração do **Pix copia e cola**: o texto do BR Code (o mesmo do QR Code do
Pix) que a pessoa cola no aplicativo do banco. Funciona offline: confere a estrutura de campos
(ID, tamanho e valor), os campos obrigatórios, o campo do Pix (`br.gov.bcb.pix` com chave ou URL),
o tamanho e o conteúdo de cada campo conhecido, a chave Pix (pelo [`pix`](/bibliotecas/pix)) e o
CRC, e devolve os campos já separados. Também monta um BR Code estático a partir da chave, do
nome, da cidade, do valor e do txid.

| Linguagem               | Pacote                                                                                                                       | Requisito   | Código-fonte                                                                                                |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/pix-copia-e-cola`](https://www.npmjs.com/package/@capibr/pix-copia-e-cola)                                         | Node.js 22  | [packages/js/pix-copia-e-cola](https://github.com/capibr/br/tree/main/packages/js/pix-copia-e-cola)         |
| PHP                     | [`capibr/pix-copia-e-cola`](https://packagist.org/packages/capibr/pix-copia-e-cola)                                          | PHP 8.3     | [packages/php/pix-copia-e-cola](https://github.com/capibr/br/tree/main/packages/php/pix-copia-e-cola)       |
| Python                  | [`capibr-pix-copia-e-cola`](https://pypi.org/project/capibr-pix-copia-e-cola/)                                               | Python 3.10 | [packages/python/pix-copia-e-cola](https://github.com/capibr/br/tree/main/packages/python/pix-copia-e-cola) |
| Java                    | [`io.github.capibr:capibr-pix-copia-e-cola`](https://central.sonatype.com/artifact/io.github.capibr/capibr-pix-copia-e-cola) | Java 17     | [packages/java/pix-copia-e-cola](https://github.com/capibr/br/tree/main/packages/java/pix-copia-e-cola)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [validador e o montador
online](/ferramentas/#pix-copia-e-cola), que rodam este mesmo código.

::: info Só o código, sem consulta
A validação confere o que está escrito no código. Ela não busca o payload de um código dinâmico
(a URL) nem consulta a chave no DICT, então não diz se a cobrança existe ou para quem o dinheiro
vai de verdade. Mostre o recebedor e o valor para quem paga conferir.
:::

## Instalação

::: code-group

```sh [npm]
npm install @capibr/pix-copia-e-cola
```

```sh [composer]
composer require capibr/pix-copia-e-cola
```

```sh [pip]
pip install capibr-pix-copia-e-cola
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-pix-copia-e-cola</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-pix-copia-e-cola:0.1.0")
```

:::

## API em um relance

| O que                  | TypeScript             | PHP                                 | Python                                         | Java                                        | Devolve                                                                                          |
| ---------------------- | ---------------------- | ----------------------------------- | ---------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Validar com detalhes   | `validate(v)`          | `PixCopiaECola::validateValue($v)`  | `pix_copia_e_cola.validate(v)`                 | `PixCopiaECola.validate(v)`                 | `ValidationResult`, com `meta.type` (`static` ou `dynamic`) e `meta.keyType`                     |
| Validar com sim ou não | `isValid(v)`           | `PixCopiaECola::isValidValue($v)`   | `pix_copia_e_cola.is_valid(v)`                 | `PixCopiaECola.isValid(v)`                  | `boolean`                                                                                        |
| Ler os campos          | `parse(v)`             | `PixCopiaECola::parseValue($v)`     | `pix_copia_e_cola.parse(v)`                    | `PixCopiaECola.parse(v)`                    | chave, recebedor, cidade, valor, txid e o resto; `null` quando o código não é válido             |
| Montar um código       | `build(options)`       | `PixCopiaECola::build(...)`         | `pix_copia_e_cola.build(key, name, city, ...)` | `PixCopiaECola.build(PixCopiaEColaOptions)` | um BR Code estático; lança exceção se um campo não cabe                                          |
| Formatar               | `format(v)`            | `PixCopiaECola::formatValue($v)`    | `pix_copia_e_cola.format(v)`                   | `PixCopiaECola.format(v)`                   | o código sem os espaços em volta (o BR Code não tem máscara)                                     |
| Normalizar             | `strip(v)`             | `PixCopiaECola::stripValue($v)`     | `pix_copia_e_cola.strip(v)`                    | `PixCopiaECola.strip(v)`                    | o mesmo que `format()`                                                                           |
| Gerar para teste       | `generate(keyType)`    | `PixCopiaECola::generate($keyType)` | `pix_copia_e_cola.generate(key_type)`          | `PixCopiaECola.generate(PixKeyType)`        | um BR Code estático válido e aleatório, com chave aleatória (EVP) por padrão                     |
| Listas e exceção       | `new PixCopiaECola(v)` | `new PixCopiaECola($v)`             | `PixCopiaECola(v)`                             | `new PixCopiaECola(v)`                      | objeto com a API completa do [core](/bibliotecas/core#a-classe-base-abstractvalidatabledocument) |

## Validar

`validate()` devolve o resultado completo, com o tipo do código e o tipo da chave em `meta`;
`isValid()` só o sim ou não. Os espaços em volta saem antes (espaço, tab, quebra de linha,
retorno de carro, NUL e tab vertical, os mesmos do `trim()` do PHP).

::: code-group

```ts [TypeScript]
import { isValid, validate } from '@capibr/pix-copia-e-cola';

const codigo =
    '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D';

isValid(codigo); // true
isValid(codigo.slice(0, -1) + 'E'); // false (CRC errado)

validate(codigo);
// {
//   valid: true,
//   reason: null,
//   normalized: '00020126580014br.gov.bcb.pix0136123e4567-...63041D3D',
//   meta: { uf: null, type: 'static', brand: null, keyType: 'evp',
//           isMatriz: null, isAlphanumeric: null, pattern: null }
// }

validate(codigo.slice(0, -1) + 'E').reason; // 'bad_check_digit'
```

```php [PHP]
use Capibr\PixCopiaECola\PixCopiaECola;

$codigo = '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D';

PixCopiaECola::isValidValue($codigo); // true

$ok = PixCopiaECola::validateValue($codigo);
$ok->meta?->type;    // 'static'
$ok->meta?->keyType; // 'evp'

$bad = PixCopiaECola::validateValue(substr($codigo, 0, -1) . 'E');
$bad->valid;          // false
$bad->reason?->value; // 'bad_check_digit'
```

```python [Python]
from capibr import pix_copia_e_cola

codigo = (
    "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-426655440000"
    "5204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D"
)

pix_copia_e_cola.is_valid(codigo)             # True
pix_copia_e_cola.is_valid(codigo[:-1] + "E")  # False (CRC errado)

ok = pix_copia_e_cola.validate(codigo)
ok.valid          # True
ok.meta.type      # 'static'
ok.meta.key_type  # 'evp'

pix_copia_e_cola.validate(codigo[:-1] + "E").reason  # ReasonCode.BAD_CHECK_DIGIT
```

```java [Java]
import io.github.capibr.pixcopiaecola.PixCopiaECola;

String codigo = "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-426655440000"
        + "5204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D";

PixCopiaECola.isValid(codigo);                                         // true
PixCopiaECola.isValid(codigo.substring(0, codigo.length() - 1) + "E"); // false (CRC errado)

var ok = PixCopiaECola.validate(codigo);
ok.valid();          // true
ok.meta().type();    // "static"
ok.meta().keyType(); // "evp"

PixCopiaECola.validate(codigo.substring(0, codigo.length() - 1) + "E").reason();
// ReasonCode.BAD_CHECK_DIGIT
```

:::

### O que é conferido

O BR Code segue o padrão EMV de QR Code apresentado pelo recebedor, como o Banco Central o adota
para o Pix. Cada campo é um ID de 2 dígitos, um tamanho de 2 dígitos (de 01 a 99, contado em
caracteres) e o valor. Templates como o 26 e o 62 trazem outros campos dentro do valor.

- O campo `00` vem primeiro, com o valor `01`, e o `63` (CRC) vem por último. Nenhum campo se
  repete. Os campos `52`, `53`, `58`, `59`, `60` e `62` são obrigatórios.
- O campo do Pix é o primeiro template entre `26` e `51` com o GUI `br.gov.bcb.pix` (maiúsculas e
  minúsculas valem). Ele traz a chave (`01`, BR Code estático) ou a URL do payload (`25`, BR Code
  dinâmico), sem `http://` nem `https://`.
- Tamanhos: `00`, `01`, `52`, `53`, `58` e `63` têm tamanho fixo (2, 2, 4, 3, 2 e 4); `54` vai até
  13 caracteres, `59` (nome) até 25, `60` (cidade) até 15, o `fss` (`26-03`) tem 8 dígitos e o
  txid (`62-05`) vai até 25.
- Valores: `01` é `11` ou `12`; `52` tem 4 dígitos; `53` é `986` (real); `54` tem só dígitos e no
  máximo um ponto decimal e não é zero; `58` é `BR`; o txid é `***` (sem identificador) ou letras
  e dígitos; a chave é uma chave Pix válida, sem espaços em volta.
- O CRC é o CRC16-CCITT-FALSE (polinômio `0x1021`, valor inicial `0xFFFF`) sobre os bytes UTF-8 do
  código inteiro até `6304`, inclusive. O CRC escrito em minúsculas também é aceito.

Os tamanhos contam caracteres, como manda o padrão EMV: `SÃO PAULO` tem 9.

### Motivos de um código inválido

Na ordem em que são conferidos (as listas vêm antes):

| `reason`          | Quando                                                                                                                                                                  |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `invalid_format`  | A estrutura não fecha: campo cortado, ID ou tamanho que não são dígitos, `00` que não vem primeiro, `63` que não vem por último, campo repetido ou obrigatório faltando |
| `wrong_length`    | Um campo com tamanho fora do permitido, como o nome (`59`) com 26 caracteres                                                                                            |
| `invalid_format`  | Um valor fora do permitido (moeda que não é `986`, país que não é `BR`), sem chave nem URL, URL com protocolo ou chave Pix inválida                                     |
| `bad_check_digit` | A chave é um CPF ou CNPJ com dígito verificador errado, ou o CRC não bate                                                                                               |
| `denied`          | O valor está na lista de bloqueio de quem chamou                                                                                                                        |

Os 81 casos de
[`pix-copia-e-cola.json`](https://github.com/capibr/br/blob/main/spec/pix-copia-e-cola.json) cobrem
cada uma dessas regras, e as quatro linguagens (TypeScript, PHP, Python e Java) precisam dar
exatamente essas respostas.

## Ler os campos com `parse()`

`parse()` devolve os campos do código, ou `null` quando ele não é válido. Um campo ausente vem
`null`.

::: code-group

```ts [TypeScript]
import { parse } from '@capibr/pix-copia-e-cola';

parse(
    '00020126360014br.gov.bcb.pix01148477327400010352040000530398654071234.565802BR5904Loja6009SAO PAULO62130509PEDIDO12363040563',
);
// {
//   type: 'static', pointOfInitiationMethod: null,
//   key: '84773274000103', keyType: 'cnpj', url: null,
//   infoAdicional: null, fss: null, merchantCategoryCode: '0000',
//   transactionCurrency: '986', amount: '1234.56', countryCode: 'BR',
//   merchantName: 'Loja', merchantCity: 'SAO PAULO', postalCode: null,
//   txid: 'PEDIDO123', crc: '0563'
// }

parse(
    '00020101021226700014br.gov.bcb.pix2548pix.example.com/8b3da2f39a4140d1a91abd93113bd4415204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***630464E4',
);
// {
//   type: 'dynamic', pointOfInitiationMethod: '12', key: null, keyType: null,
//   url: 'pix.example.com/8b3da2f39a4140d1a91abd93113bd441', ...,
//   amount: null, merchantName: 'Fulano de Tal', merchantCity: 'BRASILIA',
//   txid: null, crc: '64E4'
// }
```

```php [PHP]
use Capibr\PixCopiaECola\PixCopiaECola;

$info = PixCopiaECola::parseValue('00020126360014br.gov.bcb.pix01148477327400010352040000530398654071234.565802BR5904Loja6009SAO PAULO62130509PEDIDO12363040563');
$info->key;          // '84773274000103'
$info->keyType;      // 'cnpj'
$info->amount;       // '1234.56'
$info->merchantName; // 'Loja'
$info->txid;         // 'PEDIDO123'
$info->toArray();    // os mesmos campos do TypeScript, num array
```

```python [Python]
from capibr import pix_copia_e_cola

info = pix_copia_e_cola.parse(
    "00020126360014br.gov.bcb.pix01148477327400010352040000530398654071234.565802BR"
    "5904Loja6009SAO PAULO62130509PEDIDO12363040563"
)
info.type           # 'static'
info.key            # '84773274000103'
info.key_type       # 'cnpj'
info.amount         # '1234.56'
info.merchant_name  # 'Loja'
info.merchant_city  # 'SAO PAULO'
info.txid           # 'PEDIDO123'
info.crc            # '0563'

dinamico = pix_copia_e_cola.parse(
    "00020101021226700014br.gov.bcb.pix2548pix.example.com/8b3da2f39a4140d1a91abd93113bd441"
    "5204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***630464E4"
)
dinamico.type  # 'dynamic'
dinamico.url   # 'pix.example.com/8b3da2f39a4140d1a91abd93113bd441'
dinamico.key   # None
```

```java [Java]
import io.github.capibr.pixcopiaecola.PixCopiaECola;
import io.github.capibr.pixcopiaecola.PixCopiaEColaInfo;

PixCopiaEColaInfo info = PixCopiaECola.parse(
        "00020126360014br.gov.bcb.pix01148477327400010352040000530398654071234.565802BR"
                + "5904Loja6009SAO PAULO62130509PEDIDO12363040563").orElseThrow();
info.type();         // BrCodeType.STATIC
info.key();          // "84773274000103"
info.keyType();      // PixKeyType.CNPJ
info.amount();       // "1234.56"
info.merchantName(); // "Loja"
info.merchantCity(); // "SAO PAULO"
info.txid();         // "PEDIDO123"
info.crc();          // "0563"

PixCopiaEColaInfo dinamico = PixCopiaECola.parse(
        "00020101021226700014br.gov.bcb.pix2548pix.example.com/8b3da2f39a4140d1a91abd93113bd441"
                + "5204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***630464E4").orElseThrow();
dinamico.type(); // BrCodeType.DYNAMIC
dinamico.url();  // "pix.example.com/8b3da2f39a4140d1a91abd93113bd441"
dinamico.key();  // null
```

:::

| Campo                     | Campo do BR Code | O que é                                                              |
| ------------------------- | ---------------- | -------------------------------------------------------------------- |
| `type`                    |                  | `static` (com chave) ou `dynamic` (com URL)                          |
| `pointOfInitiationMethod` | `01`             | `12` quando o código paga uma vez só, ou `null`                      |
| `key` e `keyType`         | `26-01`          | a chave Pix e o tipo dela (`cpf`, `cnpj`, `email`, `phone` ou `evp`) |
| `url`                     | `26-25`          | a URL do payload de um código dinâmico, sem o protocolo              |
| `infoAdicional`           | `26-02`          | um texto livre para quem paga                                        |
| `fss`                     | `26-03`          | o ISPB do facilitador de saque (Pix Saque)                           |
| `merchantCategoryCode`    | `52`             | o MCC, `0000` quando não informado                                   |
| `transactionCurrency`     | `53`             | `986`, o real                                                        |
| `amount`                  | `54`             | o valor como está escrito no código (`'1234.56'`)                    |
| `countryCode`             | `58`             | `BR`                                                                 |
| `merchantName`            | `59`             | o nome do recebedor                                                  |
| `merchantCity`            | `60`             | a cidade do recebedor                                                |
| `postalCode`              | `61`             | o CEP do recebedor                                                   |
| `txid`                    | `62-05`          | o identificador da transação, `null` quando falta ou é `***`         |
| `crc`                     | `63`             | o CRC, como está escrito no código                                   |

## Montar um código com `build()`

`build()` monta um BR Code estático. Sem `amountInCents`, quem paga digita o valor no aplicativo. Se
um campo não cabe (nome com mais de 25 caracteres, chave inválida, valor que não é um inteiro
positivo de centavos), ele lança `RangeError` no TypeScript, `InvalidArgumentException` no PHP,
`ValueError` no Python e `IllegalArgumentException` no Java, em vez de devolver um código que não
valida.

::: code-group

```ts [TypeScript]
import { build } from '@capibr/pix-copia-e-cola';

build({
    key: 'pix@bcb.gov.br',
    merchantName: 'Fulano de Tal',
    merchantCity: 'BRASILIA',
    amountInCents: 10050,
    txid: 'abc123',
});
// '00020126360014br.gov.bcb.pix0114pix@bcb.gov.br5204000053039865406100.505802BR5913Fulano de Tal6008BRASILIA62100506abc1236304B0CF'

build({ key: 'pix@bcb.gov.br', merchantName: 'A'.repeat(26), merchantCity: 'BRASILIA' });
// RangeError: Invalid BR Code: wrong_length
```

```php [PHP]
use Capibr\PixCopiaECola\PixCopiaECola;

PixCopiaECola::build(
    key: 'pix@bcb.gov.br',
    merchantName: 'Fulano de Tal',
    merchantCity: 'BRASILIA',
    amountInCents: 10050,
    txid: 'abc123',
);
// '00020126360014br.gov.bcb.pix0114pix@bcb.gov.br5204000053039865406100.505802BR5913Fulano de Tal6008BRASILIA62100506abc1236304B0CF'
```

```python [Python]
from capibr import pix_copia_e_cola

pix_copia_e_cola.build(
    "pix@bcb.gov.br", "Fulano de Tal", "BRASILIA", amount_in_cents=10050, txid="abc123"
)
# '00020126360014br.gov.bcb.pix0114pix@bcb.gov.br5204000053039865406100.505802BR5913Fulano de Tal6008BRASILIA62100506abc1236304B0CF'

pix_copia_e_cola.build("pix@bcb.gov.br", "A" * 26, "BRASILIA")
# ValueError: Invalid BR Code: wrong_length
```

```java [Java]
import io.github.capibr.pixcopiaecola.PixCopiaECola;
import io.github.capibr.pixcopiaecola.PixCopiaEColaOptions;

PixCopiaECola.build(
        PixCopiaEColaOptions.of("pix@bcb.gov.br", "Fulano de Tal", "BRASILIA")
                .withAmountInCents(10050L)
                .withTxid("abc123"));
// "00020126360014br.gov.bcb.pix0114pix@bcb.gov.br5204000053039865406100.505802BR5913Fulano de Tal6008BRASILIA62100506abc1236304B0CF"

PixCopiaECola.build(PixCopiaEColaOptions.of("pix@bcb.gov.br", "A".repeat(26), "BRASILIA"));
// IllegalArgumentException: Invalid BR Code: wrong_length
```

:::

| Opção                  | Obrigatória | O que é                                                                   |
| ---------------------- | ----------- | ------------------------------------------------------------------------- |
| `key`                  | sim         | A chave Pix (CPF, CNPJ, e-mail, telefone em E.164 ou chave aleatória)     |
| `merchantName`         | sim         | O nome do recebedor, de 1 a 25 caracteres                                 |
| `merchantCity`         | sim         | A cidade do recebedor, de 1 a 15 caracteres                               |
| `amountInCents`        | não         | O valor em centavos (inteiro positivo); sem ele, quem paga digita o valor |
| `txid`                 | não         | O identificador da transação: letras e dígitos, até 25; `***` por padrão  |
| `infoAdicional`        | não         | Um texto livre para quem paga (`26-02`)                                   |
| `postalCode`           | não         | O CEP do recebedor (`61`)                                                 |
| `merchantCategoryCode` | não         | O MCC, 4 dígitos; `0000` por padrão                                       |
| `unique`               | não         | `true` escreve o campo `01` como `12`: o código paga uma vez só           |

No PHP as opções são argumentos nomeados de `PixCopiaECola::build()`, com os mesmos nomes. No
Python, `build()` recebe a chave, o nome e a cidade e, por nome, os outros campos em `snake_case`
(`amount_in_cents`, `txid`, `info_adicional`, `postal_code`, `merchant_category_code`, `unique`).
No Java, `build()` recebe um `PixCopiaEColaOptions`: `of(key, merchantName, merchantCity)` com os
obrigatórios e `withAmountInCents()`, `withTxid()` e os outros `with...()` para o resto.

## Gerar códigos para teste

`generate()` monta um BR Code estático válido com uma chave gerada pelo [`pix`](/bibliotecas/pix)
do tipo pedido (chave aleatória por padrão), o recebedor fictício `FULANO DE TAL`, de `BRASILIA`,
um valor e um txid aleatórios.

::: code-group

```ts [TypeScript]
import { generate } from '@capibr/pix-copia-e-cola';

generate(); // um BR Code com chave aleatória (EVP)
generate('cpf'); // o mesmo, com uma chave CPF
generate('email'); // com uma chave e-mail
```

```php [PHP]
use Capibr\PixCopiaECola\PixCopiaECola;

PixCopiaECola::generate();        // um BR Code com chave aleatória (EVP)
PixCopiaECola::generate('cpf');   // o mesmo, com uma chave CPF
PixCopiaECola::generate('email'); // com uma chave e-mail
```

```python [Python]
from capibr import pix_copia_e_cola

pix_copia_e_cola.generate()         # um BR Code com chave aleatória (EVP)
pix_copia_e_cola.generate("cpf")    # o mesmo, com uma chave CPF
pix_copia_e_cola.generate("email")  # com uma chave e-mail
```

```java [Java]
import io.github.capibr.pix.PixKeyType;
import io.github.capibr.pixcopiaecola.PixCopiaECola;

PixCopiaECola.generate();                 // um BR Code com chave aleatória (EVP)
PixCopiaECola.generate(PixKeyType.CPF);   // o mesmo, com uma chave CPF
PixCopiaECola.generate(PixKeyType.EMAIL); // com uma chave e-mail
```

:::

::: warning Só para testes
A chave gerada não está no DICT e o recebedor é fictício: um pagamento com esses códigos não
chega a ninguém. Use-os em testes e dados de exemplo.
:::

## Listas de permissão e bloqueio

Com a classe você ganha `allowList()` e `denyList()`. As listas comparam o código sem os espaços
em volta. A lista de permissão vence tudo, inclusive o CRC, e um valor aceito por ela não traz
`meta`. `parse()` lê o código em si e não consulta as listas.

::: code-group

```ts [TypeScript]
import { PixCopiaECola } from '@capibr/pix-copia-e-cola';

const codigo =
    '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D';

new PixCopiaECola(codigo).denyList([codigo]).validate().reason; // 'denied'
new PixCopiaECola('pix').allowList(['pix']).isValid(); // true
```

```php [PHP]
use Capibr\PixCopiaECola\PixCopiaECola;

$codigo = '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D';

(new PixCopiaECola($codigo))->denyList([$codigo])->validate()->reason; // ReasonCode::Denied
(new PixCopiaECola('pix'))->allowList(['pix'])->isValid(); // true
```

```python [Python]
from capibr.pix_copia_e_cola import PixCopiaECola

codigo = (
    "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-426655440000"
    "5204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D"
)

PixCopiaECola(codigo).deny_list([codigo]).validate().reason  # ReasonCode.DENIED
PixCopiaECola("pix").allow_list(["pix"]).is_valid()          # True
```

```java [Java]
import io.github.capibr.pixcopiaecola.PixCopiaECola;

String codigo = "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-426655440000"
        + "5204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D";

new PixCopiaECola(codigo).denyList(codigo).validate().reason(); // ReasonCode.DENIED
new PixCopiaECola("pix").allowList("pix").isValid();            // true
```

:::

## Validar ou lançar exceção

`validateOrFail()` não devolve nada quando o código é válido e lança `ValidationException` quando
não é.

::: code-group

```ts [TypeScript]
import { PixCopiaECola, ValidationException } from '@capibr/pix-copia-e-cola';

try {
    new PixCopiaECola('pix').validateOrFail();
} catch (e) {
    if (e instanceof ValidationException) {
        e.reason; // 'invalid_format'
        e.message; // 'pix-copia-e-cola: invalid_format'
    }
}
```

```php [PHP]
use Capibr\Core\Exceptions\ValidationException;
use Capibr\PixCopiaECola\PixCopiaECola;

try {
    (new PixCopiaECola('pix'))->validateOrFail();
} catch (ValidationException $e) {
    $e->reason;       // ReasonCode::InvalidFormat
    $e->getMessage(); // 'pix-copia-e-cola: invalid_format'
}
```

```python [Python]
from capibr.pix_copia_e_cola import PixCopiaECola, ValidationError

try:
    PixCopiaECola("pix").validate_or_fail()
except ValidationError as e:
    e.reason  # ReasonCode.INVALID_FORMAT
    str(e)    # 'pix-copia-e-cola: invalid_format'
```

```java [Java]
import io.github.capibr.pixcopiaecola.PixCopiaECola;
import io.github.capibr.core.ValidationException;

try {
    new PixCopiaECola("pix").validateOrFail();
} catch (ValidationException e) {
    e.reason();     // ReasonCode.INVALID_FORMAT
    e.getMessage(); // "pix-copia-e-cola: invalid_format"
}
```

:::

No TypeScript, `@capibr/pix-copia-e-cola` reexporta `ReasonCode`, `ValidationException` e os tipos
`ValidationResult` e `DocumentMeta`, então um import basta. No PHP eles ficam no namespace
`Capibr\Core`. No Python, `capibr.pix_copia_e_cola` reexporta `ReasonCode`, `ValidationError`
(também como `ValidationException`), `ValidationResult` e `DocumentMeta`. No Java eles ficam no
pacote `io.github.capibr.core`, que o módulo `io.github.capibr.pixcopiaecola` já traz.

## Fontes

- Banco Central do Brasil,
  [Manual de Padrões para Iniciação do Pix](https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Regulamento_Pix/II_ManualdePadroesparaIniciacaodoPix.pdf)
  (versão 2.11.0): o campo do Pix (`br.gov.bcb.pix`, faixa `26` a `51`), chave, `infoAdicional`,
  `fss`, URL sem protocolo, txid de até 25 letras e dígitos ou `***`, o CRC com `6304` incluído e
  os exemplos de BR Code estático e dinâmico.
- Banco Central do Brasil,
  [Manual BR Code, versão 2.0.1](https://www.bcb.gov.br/content/estabilidadefinanceira/spb_docs/ManualBRCode.pdf):
  a tabela de campos do BR Code (obrigatórios, tamanhos, `986` e `BR`) e o CRC16 com polinômio
  `1021` e valor inicial `FFFF`.
- EMVCo, EMV QR Code Specification for Payment Systems, Merchant-Presented Mode: formato ID,
  tamanho e valor, tamanho contado em caracteres, `00` primeiro e `63` por último, `01` com `11`
  ou `12`, formato do valor (`54`) e cobertura do CRC.
