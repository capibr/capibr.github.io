---
description: Como ler, validar e gerar o Pix copia e cola (BR Code) em TypeScript, PHP, Python e Java, com o CRC16, a chave, o valor e o txid.
---

# Pix copia e cola: como ler, validar e gerar

O Pix copia e cola é o texto do BR Code, o mesmo que vai dentro do QR Code do Pix. Quem cobra
gera esse texto, e quem paga cola no aplicativo do banco. Se o seu sistema recebe um código desses
de um cliente ou de um provedor, vale conferir antes de guardar ou repassar.

::: tip Teste sem instalar
Cole um código nas [ferramentas online](/ferramentas/) e veja a chave, o valor, o txid e o CRC.
Nada do que você digita sai da página.
:::

## Como o código é montado

O BR Code segue o padrão EMV de QR Code. Cada campo tem um ID de 2 dígitos, um tamanho de 2 dígitos
e o valor:

| Campo | O que traz                                                             |
| ----- | ---------------------------------------------------------------------- |
| `00`  | A versão do formato, sempre `01`, e sempre o primeiro campo            |
| `26`  | O Pix: o GUI `br.gov.bcb.pix` e a chave (estático) ou a URL (dinâmico) |
| `53`  | A moeda, `986` (real)                                                  |
| `54`  | O valor, quando o código tem valor fixo                                |
| `59`  | O nome de quem recebe, até 25 caracteres                               |
| `60`  | A cidade de quem recebe, até 15 caracteres                             |
| `62`  | O txid, até 25 letras e dígitos, ou `***` quando não há                |
| `63`  | O CRC, sempre o último campo                                           |

## O erro mais comum: o CRC

Os últimos 4 caracteres são o CRC16-CCITT-FALSE (polinômio `0x1021`, valor inicial `0xFFFF`),
calculado sobre o código inteiro até `6304`, inclusive. Mudar qualquer caractere do código, até o
nome ou a cidade, sem recalcular o CRC faz o banco recusar o Pix. Os tamanhos também contam
caracteres, não bytes: `SÃO PAULO` tem 9.

## Com a Capibr

O pacote [`pix-copia-e-cola`](/bibliotecas/pix-copia-e-cola) confere a estrutura, os campos
obrigatórios, a chave Pix e o CRC, lê os campos e monta um código novo com o CRC certo.

::: code-group

```ts [TypeScript]
import { build, isValid, parse } from '@capibr/pix-copia-e-cola';

const code = build({
    key: 'pix@bcb.gov.br',
    merchantName: 'Fulano de Tal',
    merchantCity: 'BRASILIA',
    amountInCents: 10050,
    txid: 'abc123',
});

isValid(code); // true
parse(code); // { ..., key: 'pix@bcb.gov.br', keyType: 'email', amount: '100.50', txid: 'abc123', ... }
```

```php [PHP]
use Capibr\PixCopiaECola\PixCopiaECola;

$code = PixCopiaECola::build(
    key: 'pix@bcb.gov.br',
    merchantName: 'Fulano de Tal',
    merchantCity: 'BRASILIA',
    amountInCents: 10050,
    txid: 'abc123',
);

PixCopiaECola::isValidValue($code);    // true
PixCopiaECola::parseValue($code)?->key; // 'pix@bcb.gov.br'
```

```python [Python]
from capibr import pix_copia_e_cola as brcode

code = brcode.build("pix@bcb.gov.br", "Fulano de Tal", "BRASILIA", amount_in_cents=10050, txid="abc123")

brcode.is_valid(code)  # True
info = brcode.parse(code)
info.key, info.amount, info.txid  # ('pix@bcb.gov.br', '100.50', 'abc123')
```

```java [Java]
import io.github.capibr.pixcopiaecola.PixCopiaECola;
import io.github.capibr.pixcopiaecola.PixCopiaEColaOptions;

String code = PixCopiaECola.build(
        PixCopiaEColaOptions.of("pix@bcb.gov.br", "Fulano de Tal", "BRASILIA")
                .withAmountInCents(10050L)
                .withTxid("abc123"));

PixCopiaECola.isValid(code);                  // true
PixCopiaECola.parse(code).orElseThrow().key(); // "pix@bcb.gov.br"
```

:::

A validação lê o próprio código: ela não busca o payload de um código dinâmico nem consulta a chave
no DICT. Para conferir só a chave Pix, use o pacote [`pix`](/bibliotecas/pix).

Para instalar, veja [Começar](/guia/comecar).
