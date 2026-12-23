---
description: Valide e gere CPF, CNPJ (com o alfanumérico), chave PIX, Inscrição Estadual, CNH, RENAVAM, placa, título de eleitor, certidão, PIS, CNS, cartão de teste e CEP online, no navegador, com o código das bibliotecas Capibr. Nada do que você digita sai da página.
outline: [2, 3]
---

# Ferramentas online

Teste as bibliotecas sem instalar nada. Estas ferramentas rodam o próprio código-fonte dos
pacotes Capibr no seu navegador, na mesma versão que está no site, então o resultado é
exatamente o que o pacote devolveria. **Nada do que você digita sai da página.**

| Grupo               | Ferramentas                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Cadastro e empresas | [CPF](#validador-de-cpf), [CNPJ](#validador-de-cnpj), [chave PIX](#validador-de-chave-pix) e [IE](#validador-de-ie) |
| Documentos pessoais | [Título de eleitor](#titulo-eleitor) e [certidão](#certidao)                                                        |
| Veículos            | [CNH](#cnh), [RENAVAM](#renavam) e [placa](#placa)                                                                  |
| Saúde e trabalho    | [PIS](#pis) e [CNS](#cns)                                                                                           |
| Pagamentos          | [Cartão](#cartao)                                                                                                   |
| Endereço            | [CEP](#cep)                                                                                                         |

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

::: code-group

```ts [TypeScript]
import { validate } from '@capibr/cnpj';

validate('12.ABC.345/01DE-35');
```

```php [PHP]
use Capibr\Cnpj\Cnpj;

Cnpj::validateValue('12.ABC.345/01DE-35');
```

:::

## Gerador de CNPJ

Gere CNPJs válidos para testes, com ou sem máscara, numéricos ou alfanuméricos (com pelo menos
uma letra nas 12 primeiras posições), até 100 de uma vez.

<ClientOnly>
    <CnpjGenerator />
</ClientOnly>

## Validador de chave PIX

Digite ou cole uma chave PIX: CPF ou CNPJ só com dígitos, e-mail, telefone com `+` ou chave
aleatória. O resultado mostra o tipo detectado (`meta.keyType`). A ferramenta confere a forma da
chave, não se ela está cadastrada no DICT.

<ClientOnly>
    <PixValidator />
</ClientOnly>

::: code-group

```ts [TypeScript]
import { validate } from '@capibr/pix';

validate('+5511987654321').meta?.keyType; // 'phone'
```

```php [PHP]
use Capibr\Pix\Pix;

Pix::validateValue('+5511987654321')->meta?->keyType; // 'phone'
```

:::

## Validador de IE

Escolha o estado e digite a Inscrição Estadual, com ou sem máscara. Cada estado tem a sua
[regra](/bibliotecas/ie#os-27-estados), que aparece ao lado da lista.

<ClientOnly>
    <IeValidator />
</ClientOnly>

::: code-group

```ts [TypeScript]
import { validate } from '@capibr/ie';

validate('0013000001-9', 'MT');
```

```php [PHP]
use Capibr\Ie\Ie;

Ie::validateValue('0013000001-9', 'MT');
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

### Placa {#placa}

Placa Mercosul (`BRA1A23`) ou antiga (`ABC-1234`), em qualquer caixa. O resultado mostra o padrão
(`meta.pattern`). Documentação: [placa](/bibliotecas/placa).

<ClientOnly>
    <DocTool doc="placa" />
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

### Cartão {#cartao}

O número de um cartão de pagamento, de 8 a 19 dígitos, conferido pelo algoritmo de Luhn. O
resultado mostra a bandeira (`meta.brand`). Documentação: [cartao](/bibliotecas/cartao).

::: danger Não digite o seu cartão
Nada sai da página, mas não há motivo para digitar um cartão de verdade aqui: use os exemplos ou
os números gerados. Os números gerados servem só para testar formulários e validações. Eles não
são cartões reais e não pagam nada.
:::

<ClientOnly>
    <DocTool doc="cartao" />
</ClientOnly>

## Endereço

### CEP {#cep}

O CEP, com ou sem máscara. A ferramenta confere só o formato (8 dígitos), sem consultar os
Correios. Documentação: [cep](/bibliotecas/cep).

<ClientOnly>
    <DocTool doc="cep" />
</ClientOnly>

::: warning Só para testes
Os números, as placas e as chaves gerados aqui são aleatórios e válidos, então podem coincidir
com os de uma pessoa, empresa ou veículo real. Use-os em testes e dados de exemplo, nunca para se
passar por alguém.
:::

## Em breve

Os próximos documentos ganham validador e gerador aqui assim que os pacotes saírem: boleto, chave
de NF-e e o [gerador](/bibliotecas/#utilidades) de pessoas, empresas e veículos coerentes.
