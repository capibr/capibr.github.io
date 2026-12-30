---
description: Como calcular dias úteis no Brasil com feriados nacionais, estaduais e pontos facultativos, somar prazos e contar dias úteis entre duas datas em TypeScript, PHP, Python e Java.
---

# Dias úteis: como calcular com os feriados do Brasil

Contar só de segunda a sexta erra todo prazo que passa por um feriado. E o feriado muda com o ano
(Carnaval, Sexta-feira Santa e Corpus Christi dependem da Páscoa) e com o estado (9 de julho em SP,
por exemplo).

::: tip Teste sem instalar
Some ou conte dias úteis nas [ferramentas online](/ferramentas/), com ou sem o estado e os pontos
facultativos. Nada do que você digita sai da página.
:::

## As três decisões de todo cálculo

- **Feriados de qual lugar:** os nacionais sempre; os do estado, quando o prazo depende dele.
- **Pontos facultativos:** a segunda e a terça de Carnaval e Corpus Christi não são feriados
  nacionais. Cada empresa decide se trabalha nesses dias.
- **O que conta como primeiro dia:** na Capibr, somar `n` dias úteis não conta a data de partida,
  e contar de uma data a outra não conta a primeira e conta a última.

## Com a Capibr

O pacote [`business-days`](/bibliotecas/business-days) usa os feriados do pacote
[`holidays`](/bibliotecas/holidays), de 1950 em diante.

::: code-group

```ts [TypeScript]
import { addBusinessDays, businessDaysBetween, isBusinessDay } from '@capibr/business-days';

isBusinessDay('2026-12-25'); // false (Natal)
isBusinessDay('2026-02-16', { optional: true }); // false (Carnaval como dia parado)
addBusinessDays('2026-12-31', 1); // '2027-01-04' (1º de janeiro é feriado)
businessDaysBetween('2026-01-01', '2026-12-31', { uf: 'SP' }); // 251
```

```php [PHP]
use Capibr\BusinessDays\BusinessDays;

BusinessDays::isBusinessDay('2026-12-25');                 // false (Natal)
BusinessDays::isBusinessDay('2026-02-16', optional: true); // false
BusinessDays::addBusinessDays('2026-12-31', 1);            // '2027-01-04'
BusinessDays::businessDaysBetween('2026-01-01', '2026-12-31', 'SP'); // 251
```

```python [Python]
from capibr import business_days

business_days.is_business_day("2026-12-25")  # False (Natal)
business_days.add_business_days("2026-07-08", 1, uf="SP")  # datetime.date(2026, 7, 10)
business_days.business_days_between("2026-01-01", "2026-12-31")  # 252
```

```java [Java]
import io.github.capibr.businessdays.BusinessDayOptions;
import io.github.capibr.businessdays.BusinessDays;

BusinessDays.isBusinessDay("2026-12-25");      // false (Natal)
BusinessDays.addBusinessDays("2026-07-08", 1, BusinessDayOptions.defaults().withUf("SP"));
// LocalDate 2026-07-10
BusinessDays.businessDaysBetween("2026-01-01", "2026-12-31"); // 252
```

:::

Feriados municipais não entram, e o pacote não decide prazos processuais nem bancários: cada
tribunal e o Banco Central têm calendários próprios. Para instalar, veja [Começar](/guia/comecar).
