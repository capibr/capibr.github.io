---
description: Como validar a linha digitável e o código de barras do boleto, converter um no outro e ler banco, vencimento e valor, com o fator de vencimento depois de 2025.
---

# Boleto: linha digitável, código de barras e vencimento

O mesmo boleto aparece de dois jeitos: a linha digitável, que a pessoa digita ou cola, e o código
de barras, que a leitora lê. Os dois carregam os mesmos dados em ordens diferentes.

::: tip Teste sem instalar
Cole uma linha digitável nas [ferramentas online](/ferramentas/) e veja o banco, o vencimento e o
valor. Nada do que você digita sai da página.
:::

## Os dois tipos de boleto

| Tipo                 | Código de barras | Linha digitável        | Como reconhecer    |
| -------------------- | ---------------- | ---------------------- | ------------------ |
| Bancário (cobrança)  | 44 dígitos       | 47 dígitos em 5 campos | Começa com o banco |
| Arrecadação (contas) | 44 dígitos       | 48 dígitos em 4 blocos | Começa com `8`     |

No boleto bancário, cada um dos três primeiros campos da linha tem o seu dígito verificador
(módulo 10), o quarto é o dígito verificador geral (módulo 11) e o quinto traz o fator de
vencimento e o valor. No de arrecadação (contas de consumo, tributos e convênios), o terceiro
dígito diz se os dígitos verificadores usam módulo 10 ou 11.

## O fator de vencimento mudou em 2025

O fator de vencimento conta os dias desde 07/10/1997 e chegou a 9999 em 21/02/2025. A partir de
22/02/2025 ele voltou a 1000. Quem ainda soma o fator a 07/10/1997 encontra datas em 1997 e 1998
para boletos novos. A Capibr lê o fator no ciclo novo: `1000` é 22/02/2025 e `9999` é 13/10/2049.

## Com a Capibr

O pacote [`boleto`](/bibliotecas/boleto) confere os dois tipos, converte um formato no outro e lê
banco, vencimento e valor.

::: code-group

```ts [TypeScript]
import { isValid, parse, toBarcode } from '@capibr/boleto';

const line = '03399.02827 03356.661243 57800.201014 8 20460000027371';

isValid(line); // true
toBarcode(line); // '03398204600000273719028203356661245780020101'
parse(line); // { ..., bankCode: '033', dueDate: '2028-01-04', amountInCents: 27371, ... }
```

```php [PHP]
use Capibr\Boleto\Boleto;

$line = '03399.02827 03356.661243 57800.201014 8 20460000027371';

Boleto::isValidValue($line);                 // true
Boleto::toBarcodeValue($line);               // '03398204600000273719028203356661245780020101'
Boleto::parseValue($line)?->amountInCents;   // 27371
```

```python [Python]
from capibr import boleto

line = "03399.02827 03356.661243 57800.201014 8 20460000027371"

boleto.is_valid(line)  # True
boleto.to_barcode(line)  # '03398204600000273719028203356661245780020101'
info = boleto.parse(line)
info.bank_code, info.due_date, info.amount_in_cents  # ('033', datetime.date(2028, 1, 4), 27371)
```

```java [Java]
import io.github.capibr.boleto.Boleto;

String line = "03399.02827 03356.661243 57800.201014 8 20460000027371";

Boleto.isValid(line);                              // true
Boleto.toBarcode(line);                            // Optional[03398204600000273719028203356661245780020101]
Boleto.parse(line).orElseThrow().amountInCents();  // 27371L
```

:::

O pacote lê o número em si: ele não consulta se o boleto foi pago nem se está registrado. Para
instalar, veja [Começar](/guia/comecar).
