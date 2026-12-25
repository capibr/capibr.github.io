---
description: Valide e gere CPF, CNPJ (com o alfanumérico), chave Pix, Pix copia e cola, boleto, agência e conta, chave de NF-e, Inscrição Estadual, CNH, RENAVAM, placa, título de eleitor, RG, certidão, PIS, CNS, cartão de teste, CEP e telefone online, consulte bancos, NCM, CFOP, municípios do IBGE, DDD e feriados, conte dias úteis, escreva valores por extenso e gere pessoas, empresas e veículos falsos para teste, no navegador, com o código das bibliotecas Capibr. Nada do que você digita sai da página.
outline: [2, 3]
---

<script setup lang="ts">
import { onMounted } from 'vue';
import { movedLibraries } from '../.vitepress/moved';

// As âncoras desta página seguem o nome de cada pacote; um link antigo (#feriados, #placa...) vai
// para a âncora nova.
onMounted(() => {
    const target = movedLibraries[decodeURIComponent(location.hash.slice(1))];
    if (!target) return;
    history.replaceState(history.state, '', `#${target}`);
    document.getElementById(target)?.scrollIntoView();
});
</script>

# Ferramentas online

Teste as bibliotecas sem instalar nada. Estas ferramentas rodam o próprio código-fonte dos
pacotes Capibr no seu navegador, na mesma versão que está no site, então o resultado é
exatamente o que o pacote devolveria. **Nada do que você digita sai da página.**

| Grupo               | Ferramentas                                                                                                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cadastro e empresas | [CPF](#validador-de-cpf), [CNPJ](#validador-de-cnpj), [chave Pix](#validador-de-chave-pix) e [IE](#validador-de-ie)                                                                |
| Documentos pessoais | [Título de eleitor](#titulo-eleitor), [certidão](#certidao) e [RG](#rg)                                                                                                            |
| Veículos            | [CNH](#cnh), [RENAVAM](#renavam) e [placa](#license-plate)                                                                                                                         |
| Saúde e trabalho    | [PIS](#pis) e [CNS](#cns)                                                                                                                                                          |
| Pagamentos          | [Cartão](#payment-card), [boleto](#boleto), [Pix copia e cola](#pix-copia-e-cola), com o [montador](#montar-pix-copia-e-cola), [agência e conta](#bank-account) e [bancos](#banks) |
| Fiscal              | [Chave de NF-e](#chave-nfe), [NCM](#ncm) e [CFOP](#cfop)                                                                                                                           |
| Endereço e telefone | [CEP](#cep), [telefone](#phone), [DDD](#ddd) e [estados e municípios](#ibge)                                                                                                       |
| Datas               | [Feriados](#holidays) e [dias úteis](#business-days)                                                                                                                               |
| Utilidades          | [Por extenso](#number-to-words) e [gerador de dados de teste](#fake-data)                                                                                                          |

::: warning Só para testes
Os números, as placas, as chaves, os boletos, as contas, os códigos e os registros gerados nesta
página são aleatórios e válidos, então podem coincidir com os de uma pessoa, empresa ou veículo real.
Use-os em testes e dados de exemplo, nunca para se passar por alguém.
:::

## Validador de CPF

Digite ou cole um CPF, com ou sem máscara. O resultado aparece enquanto você digita.

<ClientOnly>
    <CpfValidator />
</ClientOnly>

O mesmo resultado em código:

::: code-group

```ts [TypeScript]
import { validate } from '@capibr/cpf';

validate('529.982.247-25');
```

```php [PHP]
use Capibr\Cpf\Cpf;

Cpf::validateValue('529.982.247-25');
```

```python [Python]
from capibr import cpf

cpf.validate("529.982.247-25")
```

```java [Java]
import io.github.capibr.cpf.Cpf;

Cpf.validate("529.982.247-25");
```

:::

## Gerador de CPF

Gere CPFs válidos para testes, com ou sem máscara, um ou vários de uma vez (até 100).

<ClientOnly>
    <CpfGenerator />
</ClientOnly>

## Validador de CNPJ

Digite ou cole um CNPJ, numérico ou [alfanumérico](/bibliotecas/cnpj#o-cnpj-alfanumerico), com
ou sem máscara e em qualquer caixa. O resultado diz também se é a matriz e se tem letras.

<ClientOnly>
    <CnpjValidator />
</ClientOnly>

O mesmo resultado em código:

::: code-group

```ts [TypeScript]
import { validate } from '@capibr/cnpj';

validate('12.ABC.345/01DE-35');
```

```php [PHP]
use Capibr\Cnpj\Cnpj;

Cnpj::validateValue('12.ABC.345/01DE-35');
```

```python [Python]
from capibr import cnpj

cnpj.validate("12.ABC.345/01DE-35")
```

```java [Java]
import io.github.capibr.cnpj.Cnpj;

Cnpj.validate("12.ABC.345/01DE-35");
```

:::

## Gerador de CNPJ

Gere CNPJs válidos para testes, com ou sem máscara, numéricos ou alfanuméricos (com pelo menos
uma letra nas 12 primeiras posições), até 100 de uma vez.

<ClientOnly>
    <CnpjGenerator />
</ClientOnly>

## Validador de chave Pix

Digite ou cole uma chave Pix: CPF ou CNPJ só com dígitos, e-mail, telefone com `+` ou chave
aleatória. O resultado mostra o tipo detectado (`meta.keyType`). A ferramenta confere a forma da
chave, não se ela está cadastrada no DICT.

<ClientOnly>
    <PixValidator />
</ClientOnly>

O mesmo resultado em código:

::: code-group

```ts [TypeScript]
import { validate } from '@capibr/pix';

validate('+5511987654321').meta?.keyType; // 'phone'
```

```php [PHP]
use Capibr\Pix\Pix;

Pix::validateValue('+5511987654321')->meta?->keyType; // 'phone'
```

```python [Python]
from capibr import pix

pix.validate("+5511987654321").meta.key_type  # 'phone'
```

```java [Java]
import io.github.capibr.pix.Pix;

Pix.validate("+5511987654321").meta().keyType(); // "phone"
```

:::

## Validador de IE

Escolha o estado e digite a Inscrição Estadual, com ou sem máscara. Cada estado tem a sua
[regra](/bibliotecas/ie#os-27-estados), que aparece ao lado da lista.

<ClientOnly>
    <IeValidator />
</ClientOnly>

O mesmo resultado em código:

::: code-group

```ts [TypeScript]
import { validate } from '@capibr/ie';

validate('343.173.196.450', 'SP');
```

```php [PHP]
use Capibr\Ie\Ie;

Ie::validateValue('343.173.196.450', 'SP');
```

```python [Python]
from capibr import ie

ie.validate("343.173.196.450", "SP")
```

```java [Java]
import io.github.capibr.ie.Ie;

Ie.validate("343.173.196.450", "SP");
```

:::

## Gerador de IE

Gere Inscrições Estaduais válidas de qualquer um dos 27 estados, sem máscara, até 100 de uma vez.

<ClientOnly>
    <IeGenerator />
</ClientOnly>

## Documentos pessoais

Cada cartão valida enquanto você digita e gera valores para teste, com o código do pacote do
documento. O resultado mostra o que `validate()` e `format()` devolvem.

### Título de eleitor {#titulo-eleitor}

Os 12 dígitos do título, com ou sem espaços. O resultado mostra o estado de emissão pelo código
dos dígitos 9 e 10. Documentação: [titulo-eleitor](/bibliotecas/titulo-eleitor).

<ClientOnly>
    <DocTool doc="titulo-eleitor" />
</ClientOnly>

### Certidão {#certidao}

A matrícula de 32 dígitos das certidões de nascimento, casamento e óbito, com ou sem os espaços
entre os campos. O resultado mostra o tipo de certidão e o ano do registro. Documentação:
[certidao](/bibliotecas/certidao).

<ClientOnly>
    <DocTool doc="certidao" />
</ClientOnly>

### RG {#rg}

O RG, com ou sem pontos e hífen, ou a Carteira de Identidade Nacional (CIN), cujo número é o CPF.
O RG é conferido só pelo formato (de 5 a 14 caracteres, com um `X` opcional no fim), porque
nenhum estado publica o dígito verificador; marque a CIN para conferir os dígitos do CPF. O
estado emissor é opcional. Documentação: [rg](/bibliotecas/rg).

<ClientOnly>
    <DocTool doc="rg" />
</ClientOnly>

## Veículos

### CNH {#cnh}

O número de registro da CNH, de 11 dígitos. Documentação: [cnh](/bibliotecas/cnh).

<ClientOnly>
    <DocTool doc="cnh" />
</ClientOnly>

### RENAVAM {#renavam}

O RENAVAM de 11 dígitos. O antigo, de 9, entra com dois zeros na frente. Documentação:
[renavam](/bibliotecas/renavam).

<ClientOnly>
    <DocTool doc="renavam" />
</ClientOnly>

### Placa {#license-plate}

Placa Mercosul (`BRA1A23`) ou antiga (`ABC-1234`), em qualquer caixa. O resultado mostra o padrão
(`meta.pattern`). Documentação: [license-plate](/bibliotecas/license-plate).

<ClientOnly>
    <DocTool doc="license-plate" />
</ClientOnly>

## Saúde e trabalho

### PIS {#pis}

PIS, PASEP, NIS ou NIT, com ou sem máscara: os quatro usam o mesmo número. Documentação:
[pis](/bibliotecas/pis).

<ClientOnly>
    <DocTool doc="pis" />
</ClientOnly>

### CNS {#cns}

O Cartão Nacional de Saúde, de 15 dígitos. O resultado mostra se o cartão é definitivo ou
provisório (`meta.type`). Documentação: [cns](/bibliotecas/cns).

<ClientOnly>
    <DocTool doc="cns" />
</ClientOnly>

## Pagamentos

### Cartão {#payment-card}

O número de um cartão de pagamento, de 8 a 19 dígitos, conferido pelo algoritmo de Luhn. O
resultado mostra a bandeira (`meta.brand`). Documentação: [payment-card](/bibliotecas/payment-card).

::: danger Não digite o seu cartão
Nada sai da página, mas não há motivo para digitar um cartão de verdade aqui: use os exemplos ou
os números gerados. Os números gerados servem só para testar formulários e validações. Eles não
são cartões reais e não pagam nada.
:::

<ClientOnly>
    <DocTool doc="payment-card" />
</ClientOnly>

### Boleto {#boleto}

A linha digitável (47 dígitos no bancário, 48 na arrecadação) ou o código de barras de 44
dígitos, com ou sem a máscara. O resultado mostra o tipo, o banco, o vencimento, o valor ou o
segmento, o código de barras e a linha digitável. O nome do banco vem de uma lista curta desta
página; o pacote devolve só o código, e a [consulta de bancos](#banks) tem a lista completa.
Documentação: [boleto](/bibliotecas/boleto).

<ClientOnly>
    <DocTool doc="boleto" />
</ClientOnly>

### Pix copia e cola {#pix-copia-e-cola}

Cole o código do Pix copia e cola (o texto do QR Code). O resultado mostra se ele é estático ou
dinâmico, a chave, o recebedor, a cidade, o valor e o txid, depois de conferir a estrutura, a
chave e o CRC. A ferramenta não consulta o DICT nem busca o payload de um código dinâmico.
Documentação: [pix-copia-e-cola](/bibliotecas/pix-copia-e-cola).

<ClientOnly>
    <DocTool doc="pix-copia-e-cola" />
</ClientOnly>

#### Montar um Pix copia e cola {#montar-pix-copia-e-cola}

Monte um código estático com a chave, o nome e a cidade do recebedor e, se quiser, o valor, o
txid e uma mensagem, com o `build()` do pacote. Confira o código num aplicativo de banco antes de
divulgar.

<ClientOnly>
    <PixCodeBuilder />
</ClientOnly>

O mesmo resultado em código:

::: code-group

```ts [TypeScript]
import { build } from '@capibr/pix-copia-e-cola';

build({
    key: 'pix@bcb.gov.br',
    merchantName: 'Fulano de Tal',
    merchantCity: 'BRASILIA',
    amountInCents: 10050,
});
```

```php [PHP]
use Capibr\PixCopiaECola\PixCopiaECola;

PixCopiaECola::build(key: 'pix@bcb.gov.br', merchantName: 'Fulano de Tal', merchantCity: 'BRASILIA', amountInCents: 10050);
```

```python [Python]
from capibr import pix_copia_e_cola

pix_copia_e_cola.build("pix@bcb.gov.br", "Fulano de Tal", "BRASILIA", amount_in_cents=10050)
```

```java [Java]
import io.github.capibr.pixcopiaecola.PixCopiaECola;
import io.github.capibr.pixcopiaecola.PixCopiaEColaOptions;

PixCopiaECola.build(
        PixCopiaEColaOptions.of("pix@bcb.gov.br", "Fulano de Tal", "BRASILIA")
                .withAmountInCents(10050L));
```

:::

### Agência e conta {#bank-account}

Escolha o banco e digite a agência e a conta, com o dígito verificador, com ou sem hífen. O pacote
confere o Banco do Brasil (001), o Santander (033), o Bradesco (237) e o Itaú (341), pelas regras
que os próprios bancos publicam; em "Outro banco", qualquer código responde `unsupported_bank`. O
resultado mostra o que `validate()` e `format()` devolvem. A ferramenta confere os dígitos, não se a
conta existe. Documentação: [bank-account](/bibliotecas/bank-account).

<ClientOnly>
    <BankAccountTool />
</ClientOnly>

O mesmo resultado em código:

::: code-group

```ts [TypeScript]
import { validate } from '@capibr/bank-account';

validate('001', '1234-3', '12345678-9');
```

```php [PHP]
use Capibr\BankAccount\BankAccount;

BankAccount::validate('001', '1234-3', '12345678-9');
```

```python [Python]
from capibr import bank_account

bank_account.validate("001", "1234-3", "12345678-9")
```

```java [Java]
import io.github.capibr.bankaccount.BankAccount;

BankAccount.validate("001", "1234-3", "12345678-9");
```

:::

### Bancos {#banks}

Procure um banco ou outro participante do STR pelo código de três dígitos (o código COMPE dos
boletos e das transferências) ou pelo ISPB, com ou sem zeros à esquerda. O resultado mostra o nome
reduzido e o extenso, se ele está na Compe, o acesso ao STR e o início da operação, pela lista do
Banco Central de 24/12/2026. A lista só é baixada quando o cartão aparece. Documentação:
[banks](/bibliotecas/banks).

<ClientOnly>
    <BanksTool />
</ClientOnly>

O mesmo resultado em código:

::: code-group

```ts [TypeScript]
import { findByCode } from '@capibr/banks';

findByCode('001');
```

```php [PHP]
use Capibr\Banks\Banks;

Banks::findByCode('001');
```

```python [Python]
from capibr import banks

banks.find_by_code("001")
```

```java [Java]
import io.github.capibr.banks.Banks;

Banks.findByCode("001");
```

:::

## Fiscal

### Chave de NF-e {#chave-nfe}

A chave de acesso de 44 posições de NF-e, NFC-e, CT-e, MDF-e e dos outros documentos fiscais
eletrônicos, com ou sem espaços, inclusive com o CNPJ alfanumérico. O resultado separa a chave:
documento, UF, mês de emissão, emitente, série, número e dígito verificador. Documentação:
[chave-nfe](/bibliotecas/chave-nfe).

<ClientOnly>
    <DocTool doc="chave-nfe" />
</ClientOnly>

### NCM {#ncm}

Digite um código NCM, com ou sem os pontos, para ver a descrição, o início da vigência e os itens
acima dele, do capítulo ao item; ou digite palavras para buscar nas descrições, sem diferença de
acento e caixa. Para um código de oito dígitos, confira também se ele estava em vigor numa data,
desde 01/04/2022. A tabela é a vigente em 24/12/2026 (Resolução Gecex nº 948/2026), com cerca de
800 kB, e só é baixada quando o cartão aparece. Documentação: [ncm](/bibliotecas/ncm).

<ClientOnly>
    <NcmTool />
</ClientOnly>

O mesmo resultado em código:

::: code-group

```ts [TypeScript]
import { find, search } from '@capibr/ncm';

find('0101.21.00');
search('café torrado');
```

```php [PHP]
use Capibr\Ncm\Ncm;

Ncm::find('0101.21.00');
Ncm::search('café torrado');
```

```python [Python]
from capibr import ncm

ncm.find("0101.21.00")
ncm.search("café torrado")
```

```java [Java]
import io.github.capibr.ncm.Ncm;

Ncm.find("0101.21.00");
Ncm.search("café torrado");
```

:::

### CFOP {#cfop}

Digite um CFOP, com ou sem o ponto, para ver o título, a nota explicativa, a vigência e os
indicadores da tabela, e se ele está em vigor na data escolhida; ou digite palavras para buscar no
título e na descrição, sem diferença de acento e caixa. A tabela é a do Informe Técnico 2023.002,
versão 2.10, e só é baixada quando o cartão aparece. Documentação: [cfop](/bibliotecas/cfop).

<ClientOnly>
    <CfopTool />
</ClientOnly>

O mesmo resultado em código:

::: code-group

```ts [TypeScript]
import { find, isValid } from '@capibr/cfop';

find('5102');
isValid('5.102', '2026-12-24');
```

```php [PHP]
use Capibr\Cfop\Cfop;

Cfop::find('5102');
Cfop::isValid('5.102', '2026-12-24');
```

```python [Python]
from capibr import cfop

cfop.find("5102")
cfop.is_valid("5.102", "2026-12-24")
```

```java [Java]
import io.github.capibr.cfop.Cfop;

Cfop.find("5102");
Cfop.isValid("5.102", "2026-12-24");
```

:::

## Endereço e telefone

### CEP {#cep}

O CEP, com ou sem máscara. A ferramenta confere só o formato (8 dígitos), sem consultar os
Correios. Documentação: [cep](/bibliotecas/cep).

<ClientOnly>
    <DocTool doc="cep" />
</ClientOnly>

### Telefone {#phone}

Fixo, celular, 0800 e afins ou um código curto como 190, com ou sem `+55`, DDD entre parênteses e
hífen. O resultado mostra o tipo, o DDD, o estado e o formato internacional (E.164), pelas regras
de numeração da Anatel. Documentação: [phone](/bibliotecas/phone).

<ClientOnly>
    <DocTool doc="phone" />
</ClientOnly>

### DDD {#ddd}

Digite um DDD para ver o estado, os estados que ele atende e alguns municípios, ou escolha um na
lista dos 67 códigos em vigor. Documentação: [ddd](/bibliotecas/ddd).

<ClientOnly>
    <DddTool />
</ClientOnly>

### Estados e municípios {#ibge}

Busque um município pelo nome, sem diferença de acento e caixa, em todo o Brasil ou num estado, e
confira um código IBGE de município de sete dígitos: o resultado diz se o dígito verificador
confere, qual seria o certo e se o município está na tabela. Nove municípios oficiais têm o dígito
fora da regra, e o pacote os aceita como estão. A tabela é a DTB 2025 do IBGE (data base
31/12/2025), com os 5.571 municípios, e só é baixada quando o cartão aparece. Documentação:
[ibge](/bibliotecas/ibge).

<ClientOnly>
    <IbgeTool />
</ClientOnly>

O mesmo resultado em código:

::: code-group

```ts [TypeScript]
import { isValidMunicipalityCode, searchMunicipalities } from '@capibr/ibge';

searchMunicipalities('sao paulo');
isValidMunicipalityCode('5103403');
```

```php [PHP]
use Capibr\Ibge\Ibge;

Ibge::searchMunicipalities('sao paulo');
Ibge::isValidMunicipalityCode('5103403');
```

```python [Python]
from capibr import ibge

ibge.search_municipalities("sao paulo")
ibge.is_valid_municipality_code("5103403")
```

```java [Java]
import io.github.capibr.ibge.Ibge;

Ibge.searchMunicipalities("sao paulo");
Ibge.isValidMunicipalityCode("5103403");
```

:::

## Datas

### Feriados {#holidays}

Os feriados nacionais de um ano, de 1950 a 9999, e os do estado escolhido, com os pontos
facultativos federais (Carnaval e Corpus Christi) se você quiser. A base legal aparece abaixo de cada
nome. Abaixo da lista, confira uma data. Feriados municipais não entram. Documentação:
[holidays](/bibliotecas/holidays).

<ClientOnly>
    <HolidaysTool />
</ClientOnly>

### Dias úteis {#business-days}

Some dias úteis a uma data ou conte os dias úteis entre duas datas, com os feriados nacionais, os
do estado e, se você quiser, os pontos facultativos. Não serve para prazos processuais nem
bancários, que têm calendários próprios. Documentação: [business-days](/bibliotecas/business-days).

<ClientOnly>
    <BusinessDaysTool />
</ClientOnly>

## Utilidades

### Por extenso {#number-to-words}

Escreva um número, um valor em reais ou um ordinal por extenso, como num cheque ou num contrato.
Documentação: [number-to-words](/bibliotecas/number-to-words).

<ClientOnly>
    <NumberToWordsTool />
</ClientOnly>

### Gerador de dados de teste {#fake-data}

Gere uma pessoa, uma empresa, um veículo ou um cartão de teste, com documentos que passam na
validação dos pacotes Capibr e combinam entre si: o título de eleitor, o CEP, o DDD e a IE são da
UF escolhida. Com uma semente (e a data de referência), as mesmas opções dão sempre o mesmo
registro, igual ao do pacote nas quatro linguagens. Copie o registro como JSON para usar num
teste. Documentação: [fake-data](/bibliotecas/fake-data).

<ClientOnly>
    <FakeDataTool />
</ClientOnly>

O mesmo resultado em código:

::: code-group

```ts [TypeScript]
import { person } from '@capibr/fake-data';

person({
    seed: 42,
    uf: 'MT',
    formatted: true,
    referenceDate: '2026-12-23',
});
```

```php [PHP]
use Capibr\FakeData\FakeData;

FakeData::person(
    uf: 'MT',
    seed: 42,
    formatted: true,
    referenceDate: '2026-12-23',
);
```

```python [Python]
from capibr import fake_data

fake_data.person(
    seed=42,
    uf="MT",
    formatted=True,
    reference_date="2026-12-23",
)
```

```java [Java]
import io.github.capibr.fakedata.FakeData;
import io.github.capibr.fakedata.PersonOptions;

FakeData.person(PersonOptions.defaults()
        .withSeed(42).withUf("MT").withFormatted(true).withReferenceDate("2026-12-23"));
```

:::
