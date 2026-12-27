---
description: Catálogo das bibliotecas Capibr em TypeScript, PHP, Python e Java, com o que já está pronto e o que vem por aí.
---

# Catálogo de bibliotecas

Uma biblioteca por assunto, com o mesmo nome em todas as linguagens: `@capibr/<nome>` no npm,
`capibr/<nome>` no Packagist, `capibr-<nome>` no PyPI e `io.github.capibr:capibr-<nome>` no Maven
Central. Todas seguem as mesmas regras: zero dependências além da base, a mesma API em
TypeScript, PHP, Python e Java, 100% de cobertura e os casos do [spec](/spec). Veja
[as linguagens](#linguagens).

**Legenda:** <Badge type="tip" text="Publicada" /> já está no registro e pode ser
instalada hoje. <Badge type="info" text="Em breve" /> planejada, o nome do pacote é o previsto.

## Base

| Biblioteca                | Status                                | O que faz                                                                                      |
| ------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [core](/bibliotecas/core) | <Badge type="tip" text="Publicada" /> | Base comum: códigos de motivo, formato do resultado, classe base dos validadores e aleatórios. |

## Documentos

| Biblioteca                                    | Status                                | O que faz                                                                                                  |
| --------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [cpf](/bibliotecas/cpf)                       | <Badge type="tip" text="Publicada" /> | Valida, formata e gera CPF, e informa a região fiscal.                                                     |
| [cnpj](/bibliotecas/cnpj)                     | <Badge type="tip" text="Publicada" /> | CNPJ numérico e alfanumérico (julho de 2026), com matriz ou filial.                                        |
| [ie](/bibliotecas/ie)                         | <Badge type="tip" text="Publicada" /> | Inscrição Estadual dos 27 estados, com a regra de cada UF.                                                 |
| [cnh](/bibliotecas/cnh)                       | <Badge type="tip" text="Publicada" /> | Número de registro da Carteira Nacional de Habilitação.                                                    |
| [renavam](/bibliotecas/renavam)               | <Badge type="tip" text="Publicada" /> | Registro Nacional de Veículos Automotores.                                                                 |
| [license-plate](/bibliotecas/license-plate)   | <Badge type="tip" text="Publicada" /> | Placa de veículo no padrão Mercosul e no antigo, com o padrão detectado.                                   |
| [titulo-eleitor](/bibliotecas/titulo-eleitor) | <Badge type="tip" text="Publicada" /> | Título de eleitor, com o código do estado de emissão (01 a 28).                                            |
| [rg](/bibliotecas/rg)                         | <Badge type="tip" text="Publicada" /> | RG pelo formato (nenhum estado publica o dígito verificador) e a Carteira de Identidade Nacional pelo CPF. |
| [pis](/bibliotecas/pis)                       | <Badge type="tip" text="Publicada" /> | PIS, PASEP, NIS e NIT.                                                                                     |
| [cns](/bibliotecas/cns)                       | <Badge type="tip" text="Publicada" /> | Cartão Nacional de Saúde, definitivo ou provisório.                                                        |
| [certidao](/bibliotecas/certidao)             | <Badge type="tip" text="Publicada" /> | Matrícula das certidões de nascimento, casamento e óbito, com o tipo de certidão.                          |

## Pagamentos

| Biblioteca                                        | Status                                | O que faz                                                                                                                            |
| ------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| [pix](/bibliotecas/pix)                           | <Badge type="tip" text="Publicada" /> | Chaves Pix (CPF, CNPJ, e-mail, telefone e aleatória), com o tipo da chave.                                                           |
| [pix-copia-e-cola](/bibliotecas/pix-copia-e-cola) | <Badge type="tip" text="Publicada" /> | Pix copia e cola (BR Code): lê os campos, confere a estrutura, a chave e o CRC, e monta o código estático.                           |
| [payment-card](/bibliotecas/payment-card)         | <Badge type="tip" text="Publicada" /> | Número de cartão de pagamento (Luhn), com a bandeira: Visa, Mastercard, Amex, Elo e Hipercard.                                       |
| [boleto](/bibliotecas/boleto)                     | <Badge type="tip" text="Publicada" /> | Linha digitável e código de barras de boletos bancários e de arrecadação, com banco, vencimento e valor.                             |
| [bank-account](/bibliotecas/bank-account)         | <Badge type="tip" text="Publicada" /> | Agência e conta com dígito verificador do Banco do Brasil, Santander, Bradesco e Itaú, pelas regras dos próprios bancos.             |
| [banks](/bibliotecas/banks)                       | <Badge type="tip" text="Publicada" /> | Os 473 bancos e demais participantes do STR, pela lista do Banco Central, com busca pelo código de três dígitos (COMPE) e pelo ISPB. |

## Fiscal

| Biblioteca                          | Status                                | O que faz                                                                                                                 |
| ----------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| [chave-nfe](/bibliotecas/chave-nfe) | <Badge type="tip" text="Publicada" /> | Chave de acesso de 44 posições de NF-e, NFC-e, CT-e, MDF-e e outros oito documentos, com o CNPJ alfanumérico.             |
| [ncm](/bibliotecas/ncm)             | <Badge type="tip" text="Publicada" /> | A tabela vigente da Nomenclatura Comum do Mercosul, com descrição, hierarquia, busca por texto e as vigências desde 2022. |
| [cfop](/bibliotecas/cfop)           | <Badge type="tip" text="Publicada" /> | Os 619 Códigos Fiscais de Operações e Prestações da tabela oficial, com vigência, indicadores e busca.                    |

## Endereço, contato e datas

| Biblioteca                                  | Status                                | O que faz                                                                                                                          |
| ------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| [cep](/bibliotecas/cep)                     | <Badge type="tip" text="Publicada" /> | CEP: formato, máscara e geração, sem consultar nenhum serviço.                                                                     |
| [phone](/bibliotecas/phone)                 | <Badge type="tip" text="Publicada" /> | Telefone fixo, celular, satélite, 0800 e afins e códigos de emergência, pelas regras da Anatel.                                    |
| [ddd](/bibliotecas/ddd)                     | <Badge type="tip" text="Publicada" /> | Os 67 DDDs em vigor, com o estado e municípios de cada um, pela tabela da Anatel.                                                  |
| [ibge](/bibliotecas/ibge)                   | <Badge type="tip" text="Publicada" /> | As 27 UFs e os 5.571 municípios da Divisão Territorial Brasileira do IBGE, com o dígito verificador do código e a busca pelo nome. |
| [holidays](/bibliotecas/holidays)           | <Badge type="tip" text="Publicada" /> | Feriados nacionais (incluindo os móveis) e estaduais e pontos facultativos federais, de 1950 a 9999.                               |
| [business-days](/bibliotecas/business-days) | <Badge type="tip" text="Publicada" /> | Confere, soma e conta dias úteis, com os feriados nacionais e os do estado.                                                        |

## Utilidades

| Biblioteca                                      | Status                                | O que faz                                                                                                                                |
| ----------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| [number-to-words](/bibliotecas/number-to-words) | <Badge type="tip" text="Publicada" /> | Números, valores em reais e ordinais por extenso, como num cheque ou contrato.                                                           |
| [fake-data](/bibliotecas/fake-data)             | <Badge type="tip" text="Publicada" /> | Pessoas, empresas, veículos e cartões falsos e coerentes entre si, para testes, com o mesmo resultado por semente nas quatro linguagens. |

## Linha de comando e testes

| Biblioteca                  | Linguagens       | Status                                | O que faz                                                                                                      |
| --------------------------- | ---------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| [cli](/bibliotecas/cli)     | TypeScript       | <Badge type="tip" text="Publicada" /> | A linha de comando `capibr`: valida, formata e gera documentos, lê boletos, Pix copia e cola e chaves de NF-e. |
| [faker](/bibliotecas/faker) | TypeScript e PHP | <Badge type="tip" text="Publicada" /> | Plugin do Faker com os documentos daqui, reproduzível pela semente do próprio Faker.                           |

## Linguagens

Todo pacote de documento e de utilidade existe nas quatro linguagens, com os mesmos nomes e os
mesmos casos do spec. A CLI existe só em TypeScript, e o plugin do Faker em TypeScript e PHP.

| Linguagem               | Pacotes                       | Registro                                        | Requisito   | Status                                |
| ----------------------- | ----------------------------- | ----------------------------------------------- | ----------- | ------------------------------------- |
| JavaScript / TypeScript | Todos os desta página         | npm, `@capibr/<nome>`                           | Node.js 22  | <Badge type="tip" text="Publicada" /> |
| PHP                     | Todos, menos a CLI            | Packagist, `capibr/<nome>`                      | PHP 8.3     | <Badge type="tip" text="Publicada" /> |
| Python                  | Os de documentos e utilidades | PyPI, `capibr-<nome>`                           | Python 3.10 | <Badge type="tip" text="Publicada" /> |
| Java                    | Os de documentos e utilidades | Maven Central, `io.github.capibr:capibr-<nome>` | Java 17     | <Badge type="tip" text="Publicada" /> |

## Quer outra?

Falta alguma coisa que só existe no Brasil? Abra uma issue em
[capibr/.github](https://github.com/capibr/.github/issues) com o link da regra oficial. Os casos
de teste entram primeiro no [spec](/spec), e a biblioteca nasce a partir deles.
