---
description: '@capibr/fake-data, capibr/fake-data, capibr-fake-data e io.github.capibr:capibr-fake-data: dados de teste coerentes do Brasil (pessoa, empresa, veículo e cartão), com documentos válidos, UF consistente e o mesmo resultado por semente em TypeScript, PHP, Python e Java.'
---

# fake-data <Badge type="warning" text="Pré-lançamento" />

<LibHeader name="fake-data" />

Dados de teste coerentes do Brasil: pessoa, empresa, veículo e cartão, com documentos que passam
na validação dos próprios pacotes Capibr e que combinam entre si (o título de eleitor, o CEP, o
DDD e a Inscrição Estadual são da mesma UF). Com uma semente, a mesma chamada devolve os mesmos
dados, em TypeScript, PHP, Python e Java. Funciona offline.

::: danger Dados falsos, só para testes
Tudo o que o gerador devolve é inventado e serve só para testes, exemplos e desenvolvimento. Um
número gerado pode coincidir com o de uma pessoa ou empresa real: não use os dados em cadastros
reais nem para se passar por ninguém.
:::

| Linguagem               | Pacote                                                                                                         | Requisito   | Código-fonte                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | [`@capibr/fake-data`](https://www.npmjs.com/package/@capibr/fake-data)                                         | Node.js 22  | [packages/js/fake-data](https://github.com/capibr/br/tree/main/packages/js/fake-data)         |
| PHP                     | [`capibr/fake-data`](https://packagist.org/packages/capibr/fake-data)                                          | PHP 8.3     | [packages/php/fake-data](https://github.com/capibr/br/tree/main/packages/php/fake-data)       |
| Python                  | [`capibr-fake-data`](https://pypi.org/project/capibr-fake-data/)                                               | Python 3.10 | [packages/python/fake-data](https://github.com/capibr/br/tree/main/packages/python/fake-data) |
| Java                    | [`io.github.capibr:capibr-fake-data`](https://central.sonatype.com/artifact/io.github.capibr/capibr-fake-data) | Java 17     | [packages/java/fake-data](https://github.com/capibr/br/tree/main/packages/java/fake-data)     |

Os links do npm, do Packagist, do PyPI e do Maven Central passam a funcionar quando a primeira
versão for publicada. Para testar agora, use o [gerador online](/ferramentas/#fake-data), que roda
este mesmo código.

## Instalação

::: code-group

```sh [npm]
npm install @capibr/fake-data
```

```sh [composer]
composer require capibr/fake-data
```

```sh [pip]
pip install capibr-fake-data
```

```xml [Maven]
<dependency>
    <groupId>io.github.capibr</groupId>
    <artifactId>capibr-fake-data</artifactId>
    <version>0.1.0</version>
</dependency>
```

```kotlin [Gradle]
implementation("io.github.capibr:capibr-fake-data:0.1.0")
```

:::

O gerador depende do [core](/bibliotecas/core) e dos pacotes dos documentos que gera:
[cpf](/bibliotecas/cpf), [cnpj](/bibliotecas/cnpj), [ie](/bibliotecas/ie), [rg](/bibliotecas/rg),
[cnh](/bibliotecas/cnh), [titulo-eleitor](/bibliotecas/titulo-eleitor), [pis](/bibliotecas/pis),
[cns](/bibliotecas/cns), [cep](/bibliotecas/cep), [ddd](/bibliotecas/ddd),
[phone](/bibliotecas/phone), [pix](/bibliotecas/pix), [license-plate](/bibliotecas/license-plate),
[renavam](/bibliotecas/renavam) e [payment-card](/bibliotecas/payment-card). Nenhum deles tem
dependência de fora do Capibr.

## API em um relance

| O que                           | TypeScript             | PHP                              | Python                               | Java                                       | Devolve                                                     |
| ------------------------------- | ---------------------- | -------------------------------- | ------------------------------------ | ------------------------------------------ | ----------------------------------------------------------- |
| Uma pessoa                      | `person(options)`      | `FakeData::person(...)`          | `fake_data.person(seed=, uf=, ...)`  | `FakeData.person(PersonOptions)`           | nome, nascimento, CPF, RG, CNH, título, PIS, CNS e contatos |
| Uma empresa                     | `company(options)`     | `FakeData::company(...)`         | `fake_data.company(seed=, uf=, ...)` | `FakeData.company(CompanyOptions)`         | razão social, nome fantasia, CNPJ, IE, abertura e contatos  |
| Um veículo                      | `vehicle(options)`     | `FakeData::vehicle(...)`         | `fake_data.vehicle(seed=, ...)`      | `FakeData.vehicle(VehicleOptions)`         | placa, RENAVAM e ano do modelo                              |
| Um cartão de teste              | `paymentCard(options)` | `FakeData::paymentCard(...)`     | `fake_data.payment_card(seed=, ...)` | `FakeData.paymentCard(PaymentCardOptions)` | número de uma bandeira e validade                           |
| Vários registros de uma semente | `withSeed(seed, fn)`   | `FakeData::withSeed($seed, $fn)` | `fake_data.with_seed(seed, fn)`      | `FakeData.withSeed(seed, fn)`              | o que `fn` devolver                                         |

No TypeScript as opções vão num objeto; no PHP e no Python, como argumentos nomeados (no Python em
`snake_case`: `reference_date`, `min_age`, `old_plate`); no Java, num record de opções
(`PersonOptions.defaults().withSeed(42)`). Os registros do TypeScript são objetos simples; os do
PHP são objetos somente leitura com propriedades públicas e um `toArray()`, os do Python são
`dataclass` com `to_dict()` e os do Java são records com `toMap()`, e esses três devolvem os
mesmos campos, na mesma ordem, do objeto TypeScript.

## Pessoa

`person()` devolve nome, sexo, data de nascimento e idade, CPF, RG, CNH, título de eleitor, PIS,
CNS, UF, CEP, telefone fixo e celular, e-mail e, se você pedir, uma chave Pix montada com os
dados da própria pessoa.

::: code-group

```ts [TypeScript]
import { person } from '@capibr/fake-data';

person({ seed: 42, uf: 'MT', pix: 'email', formatted: true, referenceDate: '2026-12-23' });
// {
//   name: 'Rodrigo Teixeira Marques',
//   sex: 'M',
//   birthDate: '1997-07-04',
//   age: 29,
//   cpf: '268.428.731-77',
//   rg: '566048050',
//   cnh: '20175018450',
//   tituloEleitor: '481722521813',  // 18, o código de MT, nas posições 9 e 10
//   pis: '807.92715.81-9',
//   cns: '959 4535 3724 8699',
//   uf: 'MT',
//   cep: '78801-452',               // dentro da faixa de CEP de MT
//   phone: '(65) 4379-0481',        // DDD de MT
//   mobile: '(65) 99176-2416',
//   email: 'rodrigo.marques40@example.com',
//   pix: { type: 'email', key: 'rodrigo.marques40@example.com' },
// }
```

```php [PHP]
use Capibr\FakeData\FakeData;

$person = FakeData::person(uf: 'MT', pix: 'email', seed: 42, formatted: true, referenceDate: '2026-12-23');
$person->name;          // 'Rodrigo Teixeira Marques'
$person->birthDate;     // '1997-07-04'
$person->age;           // 29
$person->cpf;           // '268.428.731-77'
$person->tituloEleitor; // '481722521813'
$person->cep;           // '78801-452'
$person->mobile;        // '(65) 99176-2416'
$person->pix?->key;     // 'rodrigo.marques40@example.com'
$person->toArray();     // os mesmos campos do objeto TypeScript
```

```python [Python]
from capibr import fake_data

p = fake_data.person(seed=42, uf="MT", pix="email", formatted=True, reference_date="2026-12-23")
p.name            # 'Rodrigo Teixeira Marques'
p.sex             # 'M'
p.birth_date      # datetime.date(1997, 7, 4)
p.age             # 29
p.cpf             # '268.428.731-77'
p.titulo_eleitor  # '481722521813' (18, o código de MT, nas posições 9 e 10)
p.cep             # '78801-452' (dentro da faixa de CEP de MT)
p.mobile          # '(65) 99176-2416'
p.pix.key         # 'rodrigo.marques40@example.com'

p.to_dict()  # o mesmo objeto do TypeScript, com as mesmas chaves e os mesmos valores
```

```java [Java]
import io.github.capibr.fakedata.FakeData;
import io.github.capibr.fakedata.Person;
import io.github.capibr.fakedata.PersonOptions;
import io.github.capibr.fakedata.PersonPixType;

Person p = FakeData.person(PersonOptions.defaults()
        .withSeed(42).withUf("MT").withPix(PersonPixType.EMAIL)
        .withFormatted(true).withReferenceDate("2026-12-23"));
p.name();          // "Rodrigo Teixeira Marques"
p.sex();           // Sex.M
p.birthDate();     // 1997-07-04 (LocalDate)
p.age();           // 29
p.cpf();           // "268.428.731-77"
p.tituloEleitor(); // "481722521813" (18, o código de MT, nas posições 9 e 10)
p.cep();           // "78801-452" (dentro da faixa de CEP de MT)
p.mobile();        // "(65) 99176-2416"
p.pix().key();     // "rodrigo.marques40@example.com"

p.toMap(); // o mesmo objeto do TypeScript, com as mesmas chaves e os mesmos valores
```

:::

## Empresa

`company()` devolve razão social, nome fantasia, CNPJ (numérico ou alfanumérico), Inscrição
Estadual válida para a UF, data de abertura, CEP, telefone fixo e e-mail.

::: code-group

```ts [TypeScript]
import { company } from '@capibr/fake-data';

company({ seed: 42, uf: 'SP', formatted: true, referenceDate: '2026-12-23' });
// {
//   legalName: 'Moreira Comércio de Calçados Ltda EPP',
//   tradeName: 'Calçados Moreira',
//   cnpj: '61.526.842/8731-70',
//   ie: '416326837318',             // IE válida para SP
//   uf: 'SP',
//   openingDate: '2012-02-23',
//   cep: '01181-768',
//   phone: '(19) 2641-0772',
//   email: 'contato@calcados-moreira.example.com',
// }

company({ seed: 42, uf: 'SP', alphanumeric: true, referenceDate: '2026-12-23' }).cnpj;
// 'O6I9MVH8VQB791', um CNPJ alfanumérico
```

```php [PHP]
use Capibr\FakeData\FakeData;

$company = FakeData::company(uf: 'SP', seed: 42, formatted: true, referenceDate: '2026-12-23');
$company->legalName; // 'Moreira Comércio de Calçados Ltda EPP'
$company->cnpj;      // '61.526.842/8731-70'

FakeData::company(uf: 'SP', seed: 42, alphanumeric: true, referenceDate: '2026-12-23')->cnpj;
// 'O6I9MVH8VQB791'
```

```python [Python]
from capibr import fake_data

e = fake_data.company(seed=42, uf="SP", formatted=True, reference_date="2026-12-23")
e.legal_name  # 'Moreira Comércio de Calçados Ltda EPP'
e.trade_name  # 'Calçados Moreira'
e.cnpj        # '61.526.842/8731-70'
e.ie          # '416326837318' (IE válida para SP)
e.email       # 'contato@calcados-moreira.example.com'

fake_data.company(seed=42, uf="SP", alphanumeric=True, reference_date="2026-12-23").cnpj
# 'O6I9MVH8VQB791', um CNPJ alfanumérico
```

```java [Java]
import io.github.capibr.fakedata.Company;
import io.github.capibr.fakedata.CompanyOptions;
import io.github.capibr.fakedata.FakeData;

Company e = FakeData.company(CompanyOptions.defaults()
        .withSeed(42).withUf("SP").withFormatted(true).withReferenceDate("2026-12-23"));
e.legalName(); // "Moreira Comércio de Calçados Ltda EPP"
e.tradeName(); // "Calçados Moreira"
e.cnpj();      // "61.526.842/8731-70"
e.ie();        // "416326837318" (IE válida para SP)
e.email();     // "contato@calcados-moreira.example.com"

FakeData.company(CompanyOptions.defaults()
        .withSeed(42).withUf("SP").withAlphanumeric(true).withReferenceDate("2026-12-23")).cnpj();
// "O6I9MVH8VQB791", um CNPJ alfanumérico
```

:::

## Veículo e cartão

`vehicle()` devolve uma placa (Mercosul ou antiga), um RENAVAM e o ano do modelo. `paymentCard()`
devolve um número de cartão de uma bandeira e uma validade.

::: code-group

```ts [TypeScript]
import { paymentCard, vehicle } from '@capibr/fake-data';

vehicle({ seed: 42, referenceDate: '2026-12-23' });
// { licensePlate: 'PLW6E52', renavam: '68428731561', modelYear: 2019 }

vehicle({ seed: 42, oldPlate: true, formatted: true, referenceDate: '2026-12-23' }).licensePlate;
// 'PLW-6152', no padrão antigo

paymentCard({ seed: 42, brand: 'mastercard', formatted: true, referenceDate: '2026-12-23' });
// { number: '5348 6152 6842 8732', brand: 'mastercard', expiry: '03/31' }
```

```php [PHP]
use Capibr\FakeData\FakeData;

FakeData::vehicle(seed: 42, referenceDate: '2026-12-23')->licensePlate; // 'PLW6E52'

FakeData::paymentCard(brand: 'mastercard', seed: 42, formatted: true, referenceDate: '2026-12-23')->number;
// '5348 6152 6842 8732'
```

```python [Python]
from capibr import fake_data

fake_data.vehicle(seed=42, reference_date="2026-12-23")
# Vehicle(license_plate='PLW6E52', renavam='68428731561', model_year=2019)

fake_data.vehicle(seed=42, old_plate=True, formatted=True, reference_date="2026-12-23").license_plate
# 'PLW-6152', no padrão antigo

fake_data.payment_card(seed=42, brand="mastercard", formatted=True, reference_date="2026-12-23")
# TestPaymentCard(number='5348 6152 6842 8732', brand='mastercard', expiry='03/31')
```

```java [Java]
import io.github.capibr.paymentcard.CardBrand;
import io.github.capibr.fakedata.PaymentCardOptions;
import io.github.capibr.fakedata.FakeData;
import io.github.capibr.fakedata.VehicleOptions;

FakeData.vehicle(VehicleOptions.defaults().withSeed(42).withReferenceDate("2026-12-23"));
// Vehicle[licensePlate=PLW6E52, renavam=68428731561, modelYear=2019]

FakeData.vehicle(VehicleOptions.defaults()
        .withSeed(42).withOldPlate(true).withFormatted(true).withReferenceDate("2026-12-23")).licensePlate();
// "PLW-6152", no padrão antigo

FakeData.paymentCard(PaymentCardOptions.defaults()
        .withSeed(42).withBrand(CardBrand.MASTERCARD).withFormatted(true).withReferenceDate("2026-12-23"));
// TestPaymentCard[number=5348 6152 6842 8732, brand=mastercard, expiry=03/31]
```

:::

::: warning O cartão não paga nada
O número do `paymentCard()` é de uma bandeira e passa no algoritmo de Luhn, mas nenhum emissor o
criou. Use-o só onde um teste precisa de um número bem formado. Não há nome do titular nem código de
segurança.
:::

## Mesma semente, mesmos dados

Sem `seed`, cada chamada sorteia dados novos. Com `seed`, o resultado não muda entre execuções nem
entre linguagens: a mesma chamada com as mesmas opções devolve o mesmo registro em TypeScript, PHP,
Python e Java. Como idade, abertura, ano do modelo e validade contam a partir de hoje (UTC), passe também
`referenceDate` para que o registro não mude com o passar dos dias.

Para gerar vários registros a partir de uma semente só, use `withSeed()`:

::: code-group

```ts [TypeScript]
import { company, person, withSeed } from '@capibr/fake-data';

const [customer, otherCustomer, supplier] = withSeed(7, () => [
    person({ referenceDate: '2026-12-23' }),
    person({ referenceDate: '2026-12-23' }),
    company({ referenceDate: '2026-12-23' }),
]);
customer.name; // 'Viviane Machado Rocha'
otherCustomer.name; // 'Gabriela Lima Gonçalves'
supplier.legalName; // 'Ribeiro Serviços Médicos S.A.'
```

```php [PHP]
use Capibr\FakeData\FakeData;

[$customer, $otherCustomer, $supplier] = FakeData::withSeed(7, fn () => [
    FakeData::person(referenceDate: '2026-12-23'),
    FakeData::person(referenceDate: '2026-12-23'),
    FakeData::company(referenceDate: '2026-12-23'),
]);
$customer->name;       // 'Viviane Machado Rocha'
$otherCustomer->name;  // 'Gabriela Lima Gonçalves'
$supplier->legalName;  // 'Ribeiro Serviços Médicos S.A.'
```

```python [Python]
from capibr import fake_data

customer, other_customer, supplier = fake_data.with_seed(7, lambda: (
    fake_data.person(reference_date="2026-12-23"),
    fake_data.person(reference_date="2026-12-23"),
    fake_data.company(reference_date="2026-12-23"),
))
customer.name        # 'Viviane Machado Rocha'
other_customer.name  # 'Gabriela Lima Gonçalves'
supplier.legal_name  # 'Ribeiro Serviços Médicos S.A.'
```

```java [Java]
import io.github.capibr.fakedata.Company;
import io.github.capibr.fakedata.CompanyOptions;
import io.github.capibr.fakedata.FakeData;
import io.github.capibr.fakedata.Person;
import io.github.capibr.fakedata.PersonOptions;
import java.util.List;

List<Object> records = FakeData.withSeed(7, () -> List.of(
        FakeData.person(PersonOptions.defaults().withReferenceDate("2026-12-23")),
        FakeData.person(PersonOptions.defaults().withReferenceDate("2026-12-23")),
        FakeData.company(CompanyOptions.defaults().withReferenceDate("2026-12-23"))));
((Person) records.get(0)).name();       // "Viviane Machado Rocha"
((Person) records.get(1)).name();       // "Gabriela Lima Gonçalves"
((Company) records.get(2)).legalName(); // "Ribeiro Serviços Médicos S.A."
```

:::

Dentro de `withSeed()` todo sorteio dos geradores Capibr segue a sequência da semente, inclusive o
`generate()` dos outros pacotes: `withSeed(1, () => generate())`, com o `generate` do
[cpf](/bibliotecas/cpf), dá sempre `'60599267461'`, nas quatro linguagens. No TypeScript isso
funciona trocando `Math.random` enquanto a função roda (ela precisa ser síncrona); no PHP,
trocando a fonte de números de `Capibr\Core\Support\Random`; no Python, a de `capibr.core`
(`use_source()`); no Java, a de `RandomSource`. Em todos os casos a original volta no fim, mesmo
se a função lançar exceção.

A sequência é a Mulberry32, que não é criptográfica: serve para dados de teste, não para segredos.

## O que combina com o quê

- **UF**: o título de eleitor traz o código da UF nas posições 9 e 10; o CEP fica dentro das
  faixas que os Correios atribuem à UF; o fixo e o celular usam um DDD cuja UF é a pedida (o 61 é
  do DF, embora alcance municípios de Goiás); a IE da empresa é válida para a UF.
- **Idade**: `age` é a idade completa em `referenceDate`, e `birthDate` cai num dia qualquer dessa
  faixa (29 de fevereiro incluído).
- **E-mail**: vem do nome, sem acentos, num domínio reservado para documentação e testes
  (`example.com`, `example.net` e `example.org`, RFC 2606), que nunca entrega mensagem a ninguém.
  O da empresa usa um subdomínio de `example.com`.
- **Pix**: com `pix`, a chave sai dos dados da própria pessoa: o CPF sem máscara, o e-mail, o
  celular com `+55` ou uma chave aleatória (EVP).

Cada documento passa no `isValid()` do seu pacote, e os testes conferem isso para centenas de
sementes. O RG tem só o formato de um RG (9 dígitos), porque nenhum estado publica a regra do
dígito verificador; o CEP está na faixa da UF, mas não é conferido no cadastro de logradouros.

## Opções

Todas são opcionais.

| Opção           | Geradores           | Padrão       | O que faz                                                                                                   |
| --------------- | ------------------- | ------------ | ----------------------------------------------------------------------------------------------------------- |
| `seed`          | todos               | sorteio novo | Inteiro de -(2^53 - 1) a 2^53 - 1: mesma semente, mesmos dados, nas quatro linguagens                       |
| `formatted`     | todos               | `false`      | Documentos com máscara saem mascarados (CPF, CNPJ, PIS, CNS, CEP, telefones, placa e cartão)                |
| `referenceDate` | todos               | hoje (UTC)   | Dia (`YYYY-MM-DD`, de 1900 em diante) de onde contam idade, abertura, ano e validade                        |
| `uf`            | `person`, `company` | sorteada     | Sigla da UF, pela [regra de UF](/bibliotecas/core#a-regra-de-uf) (uma sigla que não é de estado lança erro) |
| `sex`           | `person`            | sorteado     | `'F'` ou `'M'`                                                                                              |
| `minAge`        | `person`            | `18`         | Idade mínima, de 18 a 100                                                                                   |
| `maxAge`        | `person`            | `80`         | Idade máxima, de 18 a 100 e não menor que `minAge`                                                          |
| `pix`           | `person`            | sem chave    | `'cpf'`, `'email'`, `'phone'` ou `'evp'`                                                                    |
| `alphanumeric`  | `company`           | `false`      | CNPJ alfanumérico                                                                                           |
| `oldPlate`      | `vehicle`           | `false`      | Placa no padrão antigo (ABC1234) em vez do Mercosul (ABC1D23)                                               |
| `brand`         | `paymentCard`       | `'visa'`     | `'visa'`, `'mastercard'`, `'amex'`, `'elo'` ou `'hipercard'`                                                |

Uma UF que não existe lança `ValidationException` com o motivo `unknown_uf`. As outras opções fora
do intervalo lançam `RangeError` no TypeScript, `InvalidArgumentException` no PHP, `ValueError` no
Python e `IllegalArgumentException` no Java.

O RG, a CNH, o título de eleitor, o RENAVAM e a IE não têm máscara oficial e saem sempre só com
dígitos. A data de nascimento e a de abertura saem sempre em `YYYY-MM-DD`; a validade do cartão, em
`MM/AA`. O ano do modelo vai de 20 anos antes do ano de referência até o ano seguinte; a abertura
da empresa, de 30 dias a uns 40 anos antes da data de referência; a validade do cartão, de 1 a 8
anos depois.

Os casos de [`fake-data.json`](https://github.com/capibr/br/blob/main/spec/fake-data.json) fixam as
listas, os primeiros números da sequência, 110 registros gerados com semente, as sequências de
`withSeed()` e as opções recusadas, e as quatro linguagens (TypeScript, PHP, Python e Java)
precisam dar exatamente essas respostas, byte a byte.

## Fontes

- **Nomes e listas**: os nomes, sobrenomes, ramos de atividade e terminações da razão social vêm
  de listas curtas escritas para este pacote, com nomes comuns no Brasil separados por sexo. São
  ilustrativos: não são estatística, não seguem a frequência real dos nomes e não vêm de nenhuma
  base de terceiros. Os veículos não têm marca nem modelo.
- **Documentos**: todos os números (CPF, CNPJ, IE, RG, CNH, título de eleitor, PIS, CNS, CEP,
  telefones, chave Pix, placa, RENAVAM e cartão) saem do `generate()` dos pacotes Capibr de cada
  documento e passam no validador do próprio pacote. As regras e as fontes oficiais de cada um
  estão na página do pacote.
- **Faixas de CEP por UF**: as faixas que os Correios atribuem a cada estado (os cinco primeiros
  dígitos), em `src/tables.ts`.
- **Código da UF no título de eleitor**: Resolução TSE nº 23.659/2021, art. 36 (01 SP a 27 TO; o
  28, ZZ, é do eleitor no exterior e não é usado aqui).
- **Domínios de e-mail**: RFC 2606, seção 3 (`example.com`, `example.net`, `example.org`).
